// ── Central Booking & Guest Data Store ──
// All components (Upsell Engine, Campaigns, Guest Data, Bookings) pull from here.

export interface GuestProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  room: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  services: string[];
  segment: string;
  status: "checked-in" | "upcoming" | "checked-out" | "confirmed";
  nights: number;
  totalSpend: string;
  loyaltyTier?: "Platinum" | "Gold" | "Silver" | "Bronze" | null;
  source: "PMS" | "CSV Upload" | "Direct Booking" | "OTA";
  notes?: string;
}

export const allBookings: GuestProfile[] = [
  // ── Currently Checked In ──
  {
    id: "g1", name: "Sarah Mitchell", email: "sarah.m@email.com", phone: "+1 555-0142",
    room: "412", roomType: "Standard King", checkIn: "2026-03-06", checkOut: "2026-03-09",
    services: ["Room Only"], segment: "Business Traveler", status: "checked-in",
    nights: 3, totalSpend: "$420", loyaltyTier: null, source: "PMS",
  },
  {
    id: "g3", name: "Emily Chen", email: "emily.chen@gmail.com", phone: "+1 555-0267",
    room: "615", roomType: "Deluxe Suite", checkIn: "2026-03-05", checkOut: "2026-03-10",
    services: ["Breakfast", "Spa Package", "Minibar Premium"], segment: "Leisure / Luxury", status: "checked-in",
    nights: 5, totalSpend: "$2,340", loyaltyTier: "Platinum", source: "Direct Booking",
  },
  {
    id: "g5", name: "Lisa Thompson", email: "lisa.t@email.com", phone: "+1 555-0401",
    room: "502", roomType: "Standard King", checkIn: "2026-03-06", checkOut: "2026-03-08",
    services: ["Room Only"], segment: "Leisure / Luxury", status: "checked-in",
    nights: 2, totalSpend: "$280", loyaltyTier: null, source: "OTA",
  },
  {
    id: "g6", name: "David Kim", email: "d.kim@techcorp.com", phone: "+1 555-0455",
    room: "718", roomType: "Executive Suite", checkIn: "2026-03-05", checkOut: "2026-03-08",
    services: ["Breakfast", "Wifi Premium", "Airport Transfer"], segment: "Corporate", status: "checked-in",
    nights: 3, totalSpend: "$1,680", loyaltyTier: "Gold", source: "PMS",
  },

  // ── Arriving Today ──
  {
    id: "g2", name: "James Rodriguez", email: "j.rodriguez@corp.com", phone: "+1 555-0198",
    room: "208", roomType: "Twin Room", checkIn: "2026-03-07", checkOut: "2026-03-08",
    services: ["Breakfast", "Airport Transfer"], segment: "Corporate", status: "confirmed",
    nights: 1, totalSpend: "$195", loyaltyTier: "Silver", source: "PMS",
  },
  {
    id: "g4", name: "Michael Park", email: "m.park@startup.io", phone: "+1 555-0334",
    room: "301", roomType: "Standard Double", checkIn: "2026-03-07", checkOut: "2026-03-08",
    services: ["Room Only"], segment: "Business Traveler", status: "confirmed",
    nights: 1, totalSpend: "$140", loyaltyTier: null, source: "CSV Upload",
  },

  // ── Future Bookings ──
  {
    id: "g7", name: "Anna Petrov", email: "anna.p@gmail.com", phone: "+1 555-0512",
    room: "104", roomType: "Twin Room", checkIn: "2026-03-09", checkOut: "2026-03-12",
    services: ["Breakfast"], segment: "Leisure / Luxury", status: "upcoming",
    nights: 3, totalSpend: "$510", loyaltyTier: null, source: "OTA",
  },
  {
    id: "g8", name: "Robert Chang", email: "r.chang@biz.com", phone: "+1 555-0589",
    room: "320", roomType: "Standard Double", checkIn: "2026-03-10", checkOut: "2026-03-12",
    services: ["Room Only"], segment: "Business Traveler", status: "upcoming",
    nights: 2, totalSpend: "$280", loyaltyTier: "Bronze", source: "PMS",
  },
  {
    id: "g9", name: "Maria Gonzalez", email: "maria.g@outlook.com", phone: "+1 555-0643",
    room: "510", roomType: "Deluxe Suite", checkIn: "2026-03-11", checkOut: "2026-03-15",
    services: ["Breakfast", "Spa Package"], segment: "Leisure / Luxury", status: "upcoming",
    nights: 4, totalSpend: "$1,920", loyaltyTier: "Gold", source: "Direct Booking",
  },
  {
    id: "g10", name: "Thomas Weber", email: "t.weber@corp.de", phone: "+49 170-5550123",
    room: "405", roomType: "Standard King", checkIn: "2026-03-12", checkOut: "2026-03-14",
    services: ["Airport Transfer"], segment: "Corporate", status: "upcoming",
    nights: 2, totalSpend: "$350", loyaltyTier: null, source: "PMS",
  },
  {
    id: "g11", name: "Priya Sharma", email: "priya.s@gmail.com", phone: "+91 98765-43210",
    room: "620", roomType: "Executive Suite", checkIn: "2026-03-13", checkOut: "2026-03-17",
    services: ["Breakfast", "Minibar Premium", "Airport Transfer"], segment: "Leisure / Luxury", status: "upcoming",
    nights: 4, totalSpend: "$2,100", loyaltyTier: "Platinum", source: "Direct Booking",
  },
  {
    id: "g12", name: "John Carter", email: "j.carter@finance.com", phone: "+1 555-0701",
    room: "215", roomType: "Standard Double", checkIn: "2026-03-14", checkOut: "2026-03-15",
    services: ["Room Only"], segment: "Business Traveler", status: "upcoming",
    nights: 1, totalSpend: "$140", loyaltyTier: null, source: "OTA",
  },

  // ── Past (Checked Out) ──
  {
    id: "g13", name: "Sophie Laurent", email: "sophie.l@email.fr", phone: "+33 6-1234-5678",
    room: "312", roomType: "Deluxe Suite", checkIn: "2026-03-01", checkOut: "2026-03-05",
    services: ["Breakfast", "Spa Package", "Late Checkout"], segment: "Leisure / Luxury", status: "checked-out",
    nights: 4, totalSpend: "$1,860", loyaltyTier: "Platinum", source: "Direct Booking",
  },
  {
    id: "g14", name: "Kevin Wu", email: "k.wu@tech.cn", phone: "+86 138-0000-1234",
    room: "401", roomType: "Standard King", checkIn: "2026-03-03", checkOut: "2026-03-06",
    services: ["Breakfast", "Wifi Premium"], segment: "Corporate", status: "checked-out",
    nights: 3, totalSpend: "$510", loyaltyTier: "Silver", source: "PMS",
  },
];

// ── Helper functions for components ──

export function getActiveBookings() {
  return allBookings.filter(b => b.status === "checked-in" || b.status === "confirmed");
}

export function getFutureBookings() {
  return allBookings.filter(b => b.status === "upcoming");
}

export function getAllCurrentGuests() {
  return allBookings.filter(b => b.status !== "checked-out");
}

export function getBookingsByStatus(status: GuestProfile["status"]) {
  return allBookings.filter(b => b.status === status);
}

// ── AI Matching (shared) ──

export interface AIMatch {
  guest: GuestProfile;
  score: number;
  reason: string;
  eligible: boolean;
}

const offerServiceMap: Record<string, { relatedService: string; excludeRoomTypes?: string[]; preferSegments?: string[]; baseScore: number }> = {
  "Room Upgrade": { relatedService: "Room Upgrade", excludeRoomTypes: ["Deluxe Suite", "Executive Suite", "Presidential Suite"], baseScore: 82 },
  "Early Check-in": { relatedService: "Early Check-in", preferSegments: ["Business Traveler", "Corporate"], baseScore: 78 },
  "Late Checkout": { relatedService: "Late Checkout", preferSegments: ["Leisure / Luxury", "Business Traveler"], baseScore: 75 },
  "Breakfast Package": { relatedService: "Breakfast", baseScore: 88 },
  "Breakfast": { relatedService: "Breakfast", baseScore: 88 },
  "Spa Package": { relatedService: "Spa Package", preferSegments: ["Leisure / Luxury"], baseScore: 72 },
  "Airport Transfer": { relatedService: "Airport Transfer", preferSegments: ["Business Traveler", "Corporate"], baseScore: 70 },
  "Minibar Premium": { relatedService: "Minibar Premium", preferSegments: ["Leisure / Luxury"], baseScore: 65 },
  "Wifi Premium": { relatedService: "Wifi Premium", preferSegments: ["Business Traveler", "Corporate"], baseScore: 74 },
};

export function getAIMatchesForOffer(offerType: string, guests: GuestProfile[]): AIMatch[] {
  const mapping = offerServiceMap[offerType];

  return guests.map((guest) => {
    const hasService = guest.services.some(s => s.toLowerCase().includes(mapping?.relatedService?.toLowerCase() || offerType.toLowerCase()));
    const isExcludedRoom = mapping?.excludeRoomTypes?.includes(guest.roomType) ?? false;
    const isPreferredSegment = mapping?.preferSegments?.includes(guest.segment) ?? false;
    const isRoomOnly = guest.services.length === 1 && guest.services[0] === "Room Only";

    if (hasService) {
      return { guest, score: 0, reason: `Already has ${mapping?.relatedService || offerType}`, eligible: false };
    }
    if (isExcludedRoom) {
      return { guest, score: 0, reason: `Already in ${guest.roomType} — not applicable`, eligible: false };
    }

    let score = mapping?.baseScore ?? 70;
    const reasons: string[] = [];

    if (isPreferredSegment) { score += 8; reasons.push(`${guest.segment} — high-intent`); }
    if (isRoomOnly) { score += 6; reasons.push("No add-ons — high potential"); }
    if (guest.roomType === "Standard King" || guest.roomType === "Standard Double") { score += 3; reasons.push("Standard room"); }
    score = Math.min(98, score + Math.floor(Math.random() * 5));

    return { guest, score, reason: reasons.length > 0 ? reasons.join(" · ") : "Matches target profile", eligible: true };
  }).sort((a, b) => b.score - a.score);
}

const campaignKeywords: Record<string, { excludeServices: string[]; preferSegments: string[]; baseScore: number }> = {
  "weekend": { excludeServices: [], preferSegments: ["Leisure / Luxury"], baseScore: 75 },
  "summer": { excludeServices: [], preferSegments: ["Leisure / Luxury"], baseScore: 72 },
  "business": { excludeServices: [], preferSegments: ["Business Traveler", "Corporate"], baseScore: 80 },
  "breakfast": { excludeServices: ["Breakfast"], preferSegments: [], baseScore: 85 },
  "spa": { excludeServices: ["Spa Package"], preferSegments: ["Leisure / Luxury"], baseScore: 78 },
  "upgrade": { excludeServices: [], preferSegments: ["Business Traveler"], baseScore: 76 },
  "transfer": { excludeServices: ["Airport Transfer"], preferSegments: ["Business Traveler", "Corporate"], baseScore: 74 },
  "getaway": { excludeServices: [], preferSegments: ["Leisure / Luxury"], baseScore: 77 },
  "corporate": { excludeServices: [], preferSegments: ["Corporate", "Business Traveler"], baseScore: 82 },
  "anniversary": { excludeServices: [], preferSegments: ["Leisure / Luxury"], baseScore: 70 },
  "flash": { excludeServices: [], preferSegments: [], baseScore: 73 },
};

export function getAIMatchesForCampaign(campaignName: string, message: string, guests: GuestProfile[]): AIMatch[] {
  const text = `${campaignName} ${message}`.toLowerCase();
  const matchedKeywords = Object.entries(campaignKeywords).filter(([kw]) => text.includes(kw));

  const excludeServices = matchedKeywords.flatMap(([, v]) => v.excludeServices);
  const preferSegments = matchedKeywords.flatMap(([, v]) => v.preferSegments);
  const baseScore = matchedKeywords.length > 0 ? Math.max(...matchedKeywords.map(([, v]) => v.baseScore)) : 70;

  return guests.map((guest) => {
    const hasExcluded = excludeServices.some(s => guest.services.some(gs => gs.toLowerCase().includes(s.toLowerCase())));
    if (hasExcluded) {
      return { guest, score: 0, reason: `Already has ${excludeServices.find(s => guest.services.some(gs => gs.toLowerCase().includes(s.toLowerCase()))) || "service"}`, eligible: false };
    }

    let score = baseScore;
    const reasons: string[] = [];
    if (preferSegments.includes(guest.segment)) { score += 10; reasons.push(`${guest.segment} — target segment`); }
    const isRoomOnly = guest.services.length === 1 && guest.services[0] === "Room Only";
    if (isRoomOnly) { score += 5; reasons.push("No add-ons — high potential"); }
    score = Math.min(98, score + Math.floor(Math.random() * 5));

    return { guest, score, reason: reasons.length > 0 ? reasons.join(" · ") : "Matches campaign profile", eligible: true };
  }).sort((a, b) => b.score - a.score);
}
