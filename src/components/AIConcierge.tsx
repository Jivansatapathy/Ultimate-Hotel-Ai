import { useState, useEffect } from "react";
import { MessageCircle, Send, Loader2, Sparkles, Clock, Calendar, RefreshCcw } from "lucide-react";
import { useManagerChatMutation } from "@/hooks/use-dashboard-data";
import { api } from "@/lib/api";

interface Message {
  role: "manager" | "ai";
  content: string;
  isActionable?: boolean;
}

const AIConcierge = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Use "Manager" as a default guest ID for internal chat persistence
  const INTERNAL_ID = "manager_internal";
  const managerMutation = useManagerChatMutation();

  // Load History on Mount
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    
    // Fetch initial history
    const loadHistory = async () => {
        try {
            const data = await api.getChatHistory(INTERNAL_ID);
            if (data.history && data.history.length > 0) {
                setMessages(data.history.map((m: any) => ({
                    role: m.role === 'user' ? 'manager' : 'ai',
                    content: m.content
                })));
            } else {
                setMessages([{ 
                    role: "ai", 
                    content: "Greetings, Operations Manager. I have successfully analyzed the current guest database. You can ask me about check-outs today, upcoming arrivals, or request a revenue optimization summary. How can I assist your operations today?" 
                }]);
            }
        } catch (e) {
            console.error("Failed to load history", e);
        }
    };
    
    loadHistory();
    return () => clearInterval(timer);
  }, []);

  const handleNewChat = async () => {
    try {
        await api.clearChatHistory(INTERNAL_ID);
        setMessages([{ 
            role: "ai", 
            content: "Board cleared. Greetings, Operations Manager. How can I assist your operations today?" 
        }]);
    } catch (e) {
        setMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || managerMutation.isPending) return;
    
    const userMsg: Message = { role: "manager", content: input };
    setMessages((prev) => [...prev, userMsg]);
    const currentInput = input;
    setInput("");

    try {
        // Save to history (we use manager_internal context)
        // Note: The manager-chat endpoint on backend currently doesn't save to chatMessages table
        // I will update the backend to support this for high-fidelity persistence
        const result = await managerMutation.mutateAsync(currentInput);
        let aiContent = result.response;
        
        // ACTION DETECTION ENGINE
        if (aiContent.includes('[ACTION:SEND_EMAIL')) {
            const actionMatch = aiContent.match(/\[ACTION:SEND_EMAIL\|([^|]+)\|([^|]+)\|([^|]+)\|([^\]]+)\]/);
            if (actionMatch) {
                const [_, contact, subject, body, bookingId] = actionMatch;
                console.log(`🚀 [AI ACTION] Triggering Send Email to: ${contact} (Booking: ${bookingId})`);
                
                // Trigger the real notification API
                await api.sendNotification({
                    type: 'email',
                    contact: contact.trim(),
                    offerTitle: subject.trim(),
                    message: body.trim().replace(/\\n/g, '\n'),
                    guestName: contact.split('@')[0], // Fallback name
                    bookingId: bookingId.trim()
                });
                
                // Clean up the message for the user
                aiContent = aiContent.replace(/\[ACTION:SEND_EMAIL[^\]]+\]/g, '').trim();
                aiContent += "\n\n✅ **Success:** I have dispatched the email and marked the guest as **NOTIFIED** in the system.";
            }
        }
        
        setMessages((prev) => [
            ...prev,
            {
                role: "ai",
                content: aiContent,
                isActionable: true
            },
        ]);
    } catch (error) {
        setMessages((prev) => [
            ...prev,
            { role: "ai", content: "Apologies, I encountered a data-sync issue. Please ensure the guest database is connected properly." },
        ]);
    }
  };

  return (
    <div className="rounded-xl bg-card shadow-card border border-gold/10 overflow-hidden">
      {/* ── Chat Header Strip ── */}
      <div className="gradient-navy px-6 py-4 border-b border-gold/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-gold/10 p-2 border border-gold/30">
            <Sparkles className="h-5 w-5 text-gold animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-widest leading-none">Internal AI Assistant</h2>
            <p className="text-[10px] text-white/50 font-bold uppercase mt-1">Operational Command Center</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={handleNewChat}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-all text-[10px] font-bold uppercase tracking-wider"
          >
            <RefreshCcw className="h-3 w-3" />
            New Chat
          </button>
          
          <div className="hidden sm:flex items-center gap-4 bg-black/20 px-3 py-1.5 rounded-lg border border-white/5">
            <div className="flex items-center gap-2">
              <Clock className="h-3 w-3 text-gold" />
              <span className="text-[10px] font-mono font-bold text-white/80">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex h-[450px] flex-col bg-white/40 backdrop-blur-sm">
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "manager" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm shadow-sm transition-all ${
                  msg.role === "manager"
                    ? "bg-muted text-foreground border border-border"
                    : "gradient-gold-light text-accent-foreground border border-gold/30"
                }`}
              >
                <div className="flex flex-col gap-1">
                  <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${msg.role === 'manager' ? 'text-muted-foreground' : 'text-gold'}`}>
                    {msg.role === 'manager' ? 'Main Operations' : 'Revenue AI Agent'}
                  </span>
                  <p className="leading-relaxed whitespace-pre-line">{msg.content}</p>
                </div>
              </div>
            </div>
          ))}
          {managerMutation.isPending && (
            <div className="flex justify-start">
               <div className="bg-muted px-4 py-2 rounded-full flex items-center gap-2 text-xs font-bold text-muted-foreground italic">
                 <Loader2 className="h-3 w-3 animate-spin" />
                 Revenue Agent Analyzing...
               </div>
            </div>
          )}
        </div>
        
        <div className="border-t border-border p-4 bg-muted/30">
          <div className="flex items-center gap-3 bg-card rounded-xl border border-border/50 p-2 shadow-inner focus-within:border-gold/50 transition-all">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask for an analysis, or send guest emails..."
              disabled={managerMutation.isPending}
              className="flex-1 bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none disabled:opacity-50"
            />
            <button
              onClick={sendMessage}
              disabled={managerMutation.isPending}
              className="rounded-lg gradient-gold p-2.5 text-accent-foreground shadow-gold transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          <p className="text-[10px] text-center text-muted-foreground mt-3 font-medium uppercase tracking-tighter">
            AI Operations Hub • Real-Time Database Sync Active
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIConcierge;
