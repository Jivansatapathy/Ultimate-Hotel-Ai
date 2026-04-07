import { ChatOpenAI } from "@langchain/openai";
import { ChatOllama } from "@langchain/ollama";
import { ChatGroq } from "@langchain/groq";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { db } from "../db.js";
import { guests, reviews, bookings, rooms, roomTypes, propertyServices, chatMessages } from "../schema.js";
import { eq, desc, and, gt, sql } from "drizzle-orm";
import { v4 as uuidv4 } from 'uuid';


export class AIService {
    private model: any = null;
    private isMock: boolean = false;

    constructor() {
        const openAIApiKey = process.env.OPENAI_API_KEY;
        const groqApiKey = process.env.GROQ_API_KEY;
        const useOllama = process.env.USE_OLLAMA === 'true';

        console.log(`[AIService DEBUG] Groq: ${groqApiKey ? 'PRESENT' : 'MISSING'}, OpenAI: ${openAIApiKey ? 'PRESENT' : 'MISSING'}, Ollama: ${useOllama}`);

        if (groqApiKey && groqApiKey !== "your_groq_api_key_here" && !groqApiKey.startsWith("#")) {
            console.log(`[AIService] Initializing High-Speed Cloud AI via Groq (llama-3.3-70b-versatile)`);
            this.model = new ChatGroq({
                apiKey: groqApiKey,
                model: "llama-3.3-70b-versatile",
                temperature: 0.7,
            });
            this.isMock = false;
        } else if (openAIApiKey && openAIApiKey !== "your_openai_api_key_here") {
            console.log(`[AIService] Initializing Cloud AI via OpenAI (gpt-4o) - Strict Mode (Temp: 0.0)`);
            this.model = new ChatOpenAI({
                apiKey: openAIApiKey,
                model: "gpt-4o",
                temperature: 0,
            });
            this.isMock = false;
        } else if (useOllama) {
            console.log(`[AIService] Initializing Local AI via Ollama (${process.env.OLLAMA_MODEL || 'llama3'})`);
            this.model = new ChatOllama({
                baseUrl: process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434",
                model: process.env.OLLAMA_MODEL || "llama3",
                temperature: 0.7,
            });
            this.isMock = false;
        } else {
            console.warn("[AIService] No valid AI configuration found. Operating in MOCK mode.");
            this.isMock = true;
        }
    }

    /**
     * AI Concierge: Generate a response for a guest query based on their profile.
     */
    async getConciergeResponse(guestId: string, query: string): Promise<string> {
        // 1. DATA-SAFE CLEANUP: Remove messages older than 24 hours
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        await db.delete(chatMessages).where(and(eq(chatMessages.guestId, guestId), sql`${chatMessages.createdAt} < ${oneDayAgo}`));

        // 2. FETCH CONVERSATION HISTORY (Last 10 messages)
        const history = await db.select().from(chatMessages)
            .where(eq(chatMessages.guestId, guestId))
            .orderBy(desc(chatMessages.createdAt))
            .limit(10);
        
        const historyContext = history.reverse().map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');

        if (this.isMock) {
            return `[MOCK] Hello! As your AI concierge, I have processed your previous ${history.length} messages and recommend visiting the local museum for your query: "${query}".`;
        }

        // 3. FETCH FULL GUEST INTEL & PROPERTY DATA
        const [guest] = await db.select().from(guests).where(eq(guests.id, guestId));
        if (!guest) throw new Error("Guest record not found in system.");

        const guestBookings = await db.select().from(bookings).where(eq(bookings.guestId, guestId)).limit(1);
        const allServices = await db.select().from(propertyServices).where(eq(propertyServices.isActive, 1));

        // 4. SAVE USER QUERY TO MEMORY BANK
        await db.insert(chatMessages).values({
            id: uuidv4(),
            guestId,
            role: 'user',
            content: query
        });

        const prompt = PromptTemplate.fromTemplate(`
            YOU ARE: A high-precision luxury hotel AI concierge.
            
            GUEST DATA (INTERNAL - ONLY SHARE IF ASKED):
            - Full Name: {name}
            - Email: {email}
            - Phone: {phone}
            - Loyalty Level: {loyalty}
            - Stay Info: {stayInfo}
            
            OUR SERVICES: {serviceMenu}
            
            CHAT HISTORY (PAST 24H):
            {history}
            
            GUEST QUESTION: "{query}"
            
            INSTRUCTIONS:
            1. Be professional, direct, and concise.
            2. USE the chat history to maintain conversation context.
            3. ONLY provide details (like email or number) if the guest explicitly asks for them.
            4. If they ask about services, use our real menu prices.
        `);

        const chain = prompt.pipe(this.model!).pipe(new StringOutputParser());
        
        const response = await chain.invoke({
            name: `${guest.firstName} ${guest.lastName}`,
            email: guest.email,
            phone: guest.phone || "N/A",
            loyalty: guest.loyaltyLevel || "Standard",
            stayInfo: guestBookings[0] ? `Reserved from ${guestBookings[0].checkIn} to ${guestBookings[0].checkOut}` : "No active booking found",
            serviceMenu: allServices.map(s => `${s.name}: $${s.price}`).join(', '),
            history: historyContext || "No previous history for today.",
            query: query
        });

        // 5. SAVE AI RESPONSE TO MEMORY BANK
        await db.insert(chatMessages).values({
            id: uuidv4(),
            guestId,
            role: 'ai',
            content: response
        });
        
        return response;
    }

    /**
     * Sentiment Analysis: Analyze a review and return sentiment score/label.
     */
    async analyzeReviewSentiment(reviewId: string): Promise<{ sentiment: string, summary: string }> {
        const [review] = await db.select().from(reviews).where(eq(reviews.id, reviewId));
        if (!review) throw new Error("Review not found");

        if (this.isMock) {
            return { 
                sentiment: review.rating >= 4 ? "Positive" : "Neutral", 
                summary: "[MOCK] The guest seems generally satisfied with the service." 
            };
        }

        const prompt = PromptTemplate.fromTemplate(`
            Analyze the following hotel review:
            Rating: {rating}/5
            Comment: {comment}
            
            Return a JSON object with:
            - sentiment: "Positive", "Negative", or "Neutral"
            - summary: A one-sentence summary of the feedback.
            - score: A number from 0 to 1.
        `);

        const chain = prompt.pipe(this.model!).pipe(new StringOutputParser());
        const response = await chain.invoke({
            rating: review.rating,
            comment: review.comment
        });

        try {
            return JSON.parse(response);
        } catch {
            return { sentiment: "Neutral", summary: response };
        }
    }

    /**
     * Upsell Generator: Generate a personalized upsell offer.
     */
    async generateUpsellOffer(bookingId: string, guestNameOverride?: string): Promise<any> {
        let guestData: any;
        let roomData: any;

        const [foundBooking] = await db.select().from(bookings).where(eq(bookings.id, bookingId));
        if (!foundBooking) {
            console.error(`[AIService] ❌ Booking ${bookingId} not found in DB!`);
            throw new Error(`Booking ${bookingId} not found`);
        }

        const [guestRecord] = await db.select().from(guests).where(eq(guests.id, foundBooking.guestId));
        const [roomRecord] = await db.select().from(rooms).where(eq(rooms.id, foundBooking.roomId));
        
        // Fetch LIVE Property Data for AI Intelligence
        const allRoomTypes = await db.select().from(roomTypes);
        const allServices = await db.select().from(propertyServices).where(eq(propertyServices.isActive, 1));

        guestData = guestRecord;
        roomData = roomRecord;

        const displayName = guestNameOverride || `${guestData.firstName} ${guestData.lastName}`;
        console.log(`[AIService] ✅ Target Guest for AI: "${displayName}" (Booking: ${bookingId})`);

        if (!guestData) {
            console.error(`[AIService] ❌ CRITICAL: No guest record found for booking ${bookingId}`);
            throw new Error("Guest data missing. Please re-sync your PMS data.");
        }

        const availableInventory = {
            roomUpgrades: allRoomTypes.map(t => `${t.name}: $${t.basePrice}`),
            ancillaryServices: allServices.map(s => `${s.name} (${s.category}): $${s.price}`)
        };

        let purchasedServices = [];
        try {
            purchasedServices = JSON.parse(foundBooking?.services || '[]');
        } catch (e) {
            purchasedServices = [];
        }

        // Calculate Guest Lifecycle Status with Real-Time Clock
        const now = new Date();
        const currentTimeString = now.toLocaleString([], { dateStyle: 'full', timeStyle: 'short' });
        const checkIn = new Date(foundBooking.checkIn);
        const checkOut = new Date(foundBooking.checkOut);
        
        let lifecycleStatus = "IN_HOUSE";
        if (now < checkIn) lifecycleStatus = "PRE_ARRIVAL";
        else if (now > checkOut) lifecycleStatus = "POST_STAY";

        const prompt = PromptTemplate.fromTemplate(`
            TODAY IS: {currentTime}
            
            You are a hyper-aware luxury hotel concierge. You MUST use today's date and time to craft a perfectly timed message.
            
            GUEST NAME: {name}
            STAY STATUS: {status}
            CHECK-IN: {ciDate}
            CHECK-OUT: {coDate}
            
            GUIDELINES:
            1. Respond based on what TIME it is right now ({currentTime}).
            2. If PRE_ARRIVAL, mention how many days until their {ciDate} arrival.
            3. If IN_HOUSE, mention their ongoing stay until {coDate}.
            4. If POST_STAY, reference their recent departure on {coDate} and ask for a review.

            Context Details:
            - Guest: {name} ({loyalty} member)
            - Room: {roomType}
            - Purchased: {purchased}
            - Available Ops: {available}
            
            Return ONLY a JSON object:
            {{
                "guestName": "{name}",
                "targetOffer": "Time-sensitive service",
                "upsellMessage": "Personalized message reflecting today's date ({currentTime})",
                "smsPreview": "Short SMS (160 char)"
            }}
        `);

        console.log(`[AIService] 🧘 Status: ${lifecycleStatus} | ⏰ Clock: ${currentTimeString}`);

        const chain = prompt.pipe(this.model!).pipe(new StringOutputParser());
        const response = await chain.invoke({
            currentTime: currentTimeString,
            name: displayName,
            status: lifecycleStatus,
            ciDate: checkIn.toLocaleDateString(),
            coDate: checkOut.toLocaleDateString(),
            roomType: roomData?.type || 'Standard Room',
            loyalty: guestData.loyaltyLevel || 'Standard',
            purchased: purchasedServices.join(', ') || 'None',
            available: JSON.stringify(availableInventory)
        });

        try {
            const jsonStart = response.indexOf('{');
            const jsonEnd = response.lastIndexOf('}');
            const cleaned = (jsonStart !== -1 && jsonEnd !== -1) ? response.substring(jsonStart, jsonEnd + 1) : response;
            const parsed = JSON.parse(cleaned);

            if (typeof parsed.upsellMessage === 'string') {
                parsed.upsellMessage = parsed.upsellMessage.replace(/```json/g, '').replace(/```/g, '').trim();
            }
            if (typeof parsed.smsPreview === 'string') {
                parsed.smsPreview = parsed.smsPreview.replace(/```json/g, '').replace(/```/g, '').trim();
            }
            
            let cleanMessage = parsed.upsellMessage || "We have a special offer for your upcoming stay!";
            if (cleanMessage.includes('{') || cleanMessage.includes('guestName')) {
                cleanMessage = cleanMessage.replace(/\{[\s\S]*\}|```json|```/g, '').replace(/"guestName":.*,"upsellMessage":/g, '').replace(/"/g, '').trim();
            }

            return {
                guestName: parsed.guestName || guestData.firstName,
                targetOffer: parsed.targetOffer || "Personalized Offer",
                upsellMessage: cleanMessage,
                smsPreview: parsed.smsPreview || "We have a special offer for you! Check your email."
            };
        } catch (e: any) {
            console.error(`[AIService Parse Error] ${e.message}`);
            const fallbackMessage = response.replace(/\{[\s\S]*\}|```json|```/g, '').trim();
            return {
                guestName: guestData.firstName,
                targetOffer: "Exclusive Invitation",
                upsellMessage: fallbackMessage || "We have a special offer tailored for your comfort.",
                smsPreview: "Check your email for a special hospitality offer!"
            };
        }
    }

    /**
     * AI Manager Assistant: Answer operational questions based on the full guest database.
     */
    async getManagerResponse(query: string): Promise<string> {
        if (this.isMock) {
            return `[MOCK] Manager, I see you have 5 check-outs today. I recommend sending a departure gift. Query: "${query}"`;
        }

        const allGuests = await db.select().from(guests);
        const allBookings = await db.select().from(bookings);
        const allRooms = await db.select().from(rooms);
        const allRoomTypes = await db.select().from(roomTypes);
        const allServices = await db.select().from(propertyServices).where(eq(propertyServices.isActive, 1));

        const now = new Date();
        const todayStr = now.toLocaleDateString();

        const guestSummary = allBookings.map(b => {
            const guest = allGuests.find(g => g.id === b.guestId);
            const room = allRooms.find(r => r.id === b.roomId);
            return {
                bookingId: b.id,
                name: guest ? `${guest.firstName} ${guest.lastName}` : "Unknown",
                email: guest?.email || "N/A",
                phone: guest?.phone || "N/A",
                room: room?.number || "N/A",
                roomType: room?.type || "Standard",
                checkIn: b.checkIn,
                checkOut: b.checkOut,
                status: (new Date(b.checkIn) <= now && new Date(b.checkOut) >= now) ? "IN-HOUSE" : 
                        (new Date(b.checkIn) > now) ? "UPCOMING" : "POST-STAY"
            };
        });

        const prompt = PromptTemplate.fromTemplate(`
            TODAY'S DATE: {today}
            YOU ARE: The Hotel Revenue & Operations AI Manager Assistant.
            
            OBJECTIVE: Assist the Hotel Manager with data analysis and operational tasks.
            
            INTERNAL GUEST DATA:
            {dataSummary}
            
            MANAGER'S QUESTION: "{query}"
            
            GUIDELINES:
            1. BE PROFESSIONAL: Act as a high-level Revenue Ops Assistant. Be helpful and expert.
            2. ACTION DETECTION: If the manager asks to "send an email", "send a message", or "notify" a guest, you MUST detect this intent.
            3. NO REPETITION: If you already suggested something in this specific conversation history, do not repeat it as a boilerplate.
            4. FORMATTING: Use clear, bold headings for data.
            
            RETURN FORMAT:
            You must return a response that can include a "triggerAction" if needed.
            Example Response Format:
            "Certainly! I have drafted the email.
            [ACTION:SEND_EMAIL|RECIPIENT_EMAIL|SUBJECT|BODY_CONTENT|BOOKING_ID]"
            
            If it's just a question, answer normally.
        `);

        const chain = prompt.pipe(this.model!).pipe(new StringOutputParser());
        return await chain.invoke({
            today: todayStr,
            dataSummary: JSON.stringify({
                guests: guestSummary.slice(0, 30),
                roomInventory: allRoomTypes.map(t => `${t.name}: $${t.basePrice}`),
                serviceMenu: allServices.map(s => `${s.name}: $${s.price}`)
            }),
            query: query
        });
    }
}
