import { useState, useRef, useEffect } from "react";
import {
  Upload,
  Link2,
  Users,
  Mail,
  Phone,
  BedDouble,
  Sparkles,
  CheckCircle2,
  FileSpreadsheet,
  Server,
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronUp,
  Send,
  Info,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Lock,
  Clock,
} from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useClearGuestsMutation } from "@/hooks/use-dashboard-data";

// ── Types ──
interface Guest {
  id: string;
  bookingId: string;
  name: string;
  email: string;
  phone: string;
  room: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  status: string;
  segment: string;
  services: string[];
  aiRecommendation?: string;
  lastNotifiedAt?: string | null;
  lastOfferSent?: string | null;
}

const pmsProviders = [
  { 
    name: "Opera PMS (Oracle)", 
    logo: "🏢",
    setupSteps: [
      "Contact your Oracle Account Manager to request API integration.",
      "Add OWS/OHIP allowed apps.",
      "Enter Property ID & credentials."
    ]
  },
  { 
    name: "Cloudbeds", 
    logo: "☁️",
    setupSteps: [
      "Go to Settings > Apps & Marketplace.",
      "Search for Revenue Booster AI.",
      "Authorize read permissions."
    ]
  },
  { 
    name: "Mews", 
    logo: "🔵",
    setupSteps: [
      "Mews Marketplace > Revenue Booster.",
      "Generate an Access Token.",
      "Paste token in Custom API field."
    ]
  },
  { 
    name: "Custom API", 
    logo: "⚙️",
    setupSteps: [
      "Provide public HTTPS endpoint.",
      "Match payload to Guest Schema.",
      "Configure Header auth."
    ]
  },
];

const GuestData = () => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "done">("idle");
  const [pmsConnected, setPmsConnected] = useState(false);
  const [pmsConnecting, setPmsConnecting] = useState(false);
  const [selectedPms, setSelectedPms] = useState<string | null>(null);
  const [expandedGuest, setExpandedGuest] = useState<string | null>(null);
  const [showPmsPanel, setShowPmsPanel] = useState(false);
  const [showSetupFor, setShowSetupFor] = useState<string | null>(null);
  const [notifiedGuests, setNotifiedGuests] = useState<Set<string>>(new Set());
  const [guestOffers, setGuestOffers] = useState<Record<string, any>>({});
  const [generatingOffer, setGeneratingOffer] = useState<string | null>(null);
  const [sendingOffer, setSendingOffer] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const fileRef = useRef<HTMLInputElement>(null);
  const clearGuestsMutation = useClearGuestsMutation();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleClearAll = async () => {
    if (!window.confirm("Are you sure you want to clear all guest and booking data? This action cannot be undone.")) return;
    
    try {
      await clearGuestsMutation.mutateAsync();
      setGuests([]);
      setUploadStatus("idle");
      toast.success("Database cleared successfully");
    } catch (error) {
      toast.error("Failed to clear database");
    }
  };

  const fetchGuests = async () => {
    try {
      const data = await api.getGuests();
      setGuests(data);
      const hydratedOffers: Record<string, any> = {};
      const notifiedSet = new Set<string>();
      
      data.forEach((guest: Guest) => {
        if (guest.lastNotifiedAt) notifiedSet.add(guest.id);
        if (guest.lastOfferSent && guest.lastOfferSent.includes(': ')) {
          const [title, ...msgParts] = guest.lastOfferSent.split(': ');
          hydratedOffers[guest.id] = {
            targetOffer: title,
            upsellMessage: msgParts.join(': '),
            smsPreview: msgParts.join(': ').substring(0, 100) + "..."
          };
        }
      });
      setGuestOffers(hydratedOffers);
      setNotifiedGuests(notifiedSet);
    } catch (error) {
      console.error("Fetch failed", error);
    }
  };

  useEffect(() => { fetchGuests(); }, []);

  const handleAIGenerate = async (guestId: string) => {
    setGeneratingOffer(guestId);
    try {
      const guest = guests.find(g => g.id === guestId);
      const response = await api.getUpsellOffer(guest?.bookingId || "", guest?.name || "");
      if (response.success) {
        setGuestOffers(prev => ({ ...prev, [guestId]: response.offer }));
        toast.success("AI Offer Ready!");
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setGeneratingOffer(null);
    }
  };

  const handleSendOffer = async (guestId: string, type: 'email' | 'sms') => {
    const offer = guestOffers[guestId];
    const guest = guests.find(g => g.id === guestId);
    if (!offer || !guest) return;
    setSendingOffer(`${guestId}-${type}`);
    try {
      const response = await api.sendNotification({
        guestName: guest.name,
        offerTitle: offer.targetOffer,
        message: offer.upsellMessage,
        contact: type === 'email' ? guest.email : guest.phone,
        type,
        bookingId: guest.bookingId
      });
      if (response.success) {
        setNotifiedGuests(prev => new Set([...prev, guestId]));
        await fetchGuests();
        toast.success(`${type.toUpperCase()} sent!`);
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSendingOffer(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus("uploading");
    try {
      const { read, utils } = await import("xlsx");
      const reader = new FileReader();
      reader.onload = async (evt) => {
        const wb = read(evt.target?.result, { type: "binary", cellDates: true });
        const data = utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
        await api.importGuests(data);
        await fetchGuests();
        setUploadStatus("done");
        toast.success("Imported!");
      };
      reader.readAsBinaryString(file);
    } catch (error) {
      setUploadStatus("idle");
      toast.error("Import failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* CSV Upload */}
        <div className="rounded-lg bg-card p-6 shadow-card border border-border/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-muted p-2.5">
                <FileSpreadsheet className="h-5 w-5 text-foreground" />
              </div>
              <div>
                <h2 className="text-lg font-heading font-bold text-foreground">Upload Guest Data</h2>
                <p className="text-xs text-muted-foreground">Import CSV/Excel with guest details</p>
              </div>
            </div>
            {guests.length > 0 && (
              <button
                onClick={handleClearAll}
                disabled={clearGuestsMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-1.5 text-[10px] font-black text-destructive transition-all hover:bg-destructive hover:text-white uppercase tracking-widest disabled:opacity-50"
              >
                {clearGuestsMutation.isPending ? (
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <Trash2 className="h-3 w-3" />
                )}
                Clear All
              </button>
            )}
          </div>

          <div className="rounded-lg border-2 border-dashed border-border p-6 text-center transition-colors hover:border-gold/50 hover:bg-gold-light/30">
            <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm font-medium text-foreground mb-1">
              {uploadStatus === "done" ? "File uploaded successfully!" : "Drop your file here or click to browse"}
            </p>
            <p className="text-xs text-muted-foreground mb-4">Supports CSV, XLSX — Max 10MB</p>

            {uploadStatus === "done" ? (
              <div className="inline-flex items-center gap-2 rounded-full bg-success/10 px-4 py-2 text-sm font-semibold text-success">
                <CheckCircle2 className="h-4 w-4" />
                {guests.length} guests imported
              </div>
            ) : (
              <>
                <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={handleFileUpload} />
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploadStatus === "uploading"}
                  className="inline-flex items-center gap-2 rounded-lg gradient-gold px-5 py-2.5 text-sm font-semibold text-accent-foreground shadow-gold transition-all hover:opacity-90 disabled:opacity-60"
                >
                  {uploadStatus === "uploading" ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                      Parsing file...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Upload File
                    </>
                  )}
                </button>
              </>
            )}
          </div>

          <div className="mt-4 rounded-lg bg-muted/50 p-4">
            <p className="text-xs font-semibold text-muted-foreground mb-2">Expected columns:</p>
            <div className="flex flex-wrap gap-1.5">
              {["Booking ID", "Name", "Email", "Phone", "Room No.", "Check-in Date", "Check-in Time", "Check-out"].map((col) => (
                <span key={col} className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[10px] font-bold text-muted-foreground uppercase">{col}</span>
              ))}
            </div>
          </div>
        </div>

        {/* PMS Integration */}
        <div className="rounded-lg bg-card p-6 shadow-card border border-border/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-lg bg-muted p-2.5">
              <Server className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <h2 className="text-lg font-heading font-bold text-foreground">Connect Hotel PMS</h2>
              <p className="text-xs text-muted-foreground">Auto-sync bookings daily</p>
            </div>
          </div>

          <button
            onClick={() => setShowPmsPanel(!showPmsPanel)}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted w-full justify-center"
          >
            <Link2 className="h-4 w-4" />
            {pmsConnected ? `Connected to ${selectedPms}` : "Choose PMS Provider"}
            {showPmsPanel ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showPmsPanel && (
            <div className="mt-4 space-y-2 animate-fade-in">
              {pmsProviders.map((pms) => (
                <div key={pms.name} className="space-y-2">
                  <div className="flex items-center justify-between rounded-lg border p-3 text-sm transition-colors border-border">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{pms.logo}</span>
                      <span className="font-medium text-foreground">{pms.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setShowSetupFor(showSetupFor === pms.name ? null : pms.name)}
                        className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground hover:text-foreground underline underline-offset-4 px-2"
                      >
                        Setup Guide
                      </button>
                    </div>
                  </div>
                  
                  {showSetupFor === pms.name && (
                    <div className="rounded-lg bg-muted/30 border border-border p-4 animate-fade-in mb-3">
                      <div className="flex items-center gap-2 mb-3">
                        <Info className="h-4 w-4 text-gold" />
                        <h4 className="text-xs font-bold text-foreground">Setup: {pms.name}</h4>
                      </div>
                      <ul className="space-y-2">
                        {pms.setupSteps.map((step, idx) => (
                          <li key={idx} className="flex gap-3 text-xs text-muted-foreground leading-relaxed">
                            <span className="flex-shrink-0 flex items-center justify-center h-4 w-4 rounded-full bg-gold/10 text-gold font-bold text-[10px]">
                              {idx + 1}
                            </span>
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {guests.length > 0 && (
        <div className="rounded-lg bg-card p-6 shadow-card border border-gold/10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Users className="h-6 w-6 text-gold" />
              <h2 className="text-xl font-bold">Guest Revenue Dashboard</h2>
            </div>
          </div>

          <div className="space-y-4">
            {guests.map((guest) => {
              const isExpanded = expandedGuest === guest.id;
              const isNotified = notifiedGuests.has(guest.id);
              return (
                <div key={guest.id} className={`rounded-xl border transition-all ${isExpanded ? "border-gold/50 shadow-card-hover" : "border-border"}`}>
                  <button onClick={() => setExpandedGuest(isExpanded ? null : guest.id)} className="w-full flex flex-col sm:flex-row sm:items-center justify-between p-5 text-left gap-4">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full gradient-navy flex items-center justify-center font-bold text-white shadow-lg flex-shrink-0">
                        {guest.name[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="font-bold text-lg leading-none">{guest.name}</p>
                          <span className="text-[10px] bg-muted px-2 py-0.5 rounded font-black text-muted-foreground uppercase tracking-tighter">
                            {guest.bookingId}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">
                          Room {guest.room} · {guest.roomType}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-[10px] font-bold text-gold/80">
                          <span className="flex items-center gap-1 uppercase"><Phone className="h-3 w-3" /> {guest.phone}</span>
                          <span className="flex items-center gap-1 uppercase"><Mail className="h-3 w-3" /> {guest.email}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="flex flex-col items-end gap-1.5">
                        <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest shadow-sm ${
                          (guest.status || '').toLowerCase().includes('in') ? 'bg-success text-white' : 
                          (guest.status || '').toLowerCase().includes('up') ? 'bg-gold text-accent-foreground' : 
                          'bg-muted text-muted-foreground'
                        }`}>
                          {guest.status || 'Active'}
                        </span>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase opacity-60 tracking-widest bg-muted/50 px-2 py-0.5 rounded">
                          SEGMENT: {guest.segment || 'Business'}
                        </span>
                      </div>
                      {isNotified && <span className="bg-success text-white text-[10px] px-3 py-1 rounded-full font-bold uppercase shadow-sm">Notified</span>}
                      {isExpanded ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="p-6 border-t border-border bg-white/40 space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-card p-4 rounded-lg border border-border/50 shadow-sm">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock className="h-3 w-3 text-gold" />
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Planned Arrival</p>
                          </div>
                          <p className="text-sm font-bold text-foreground">
                            {guest.checkIn}
                          </p>
                        </div>
                        <div className="bg-card p-4 rounded-lg border border-border/50 shadow-sm">
                          <div className="flex items-center gap-2 mb-1">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Planned Departure</p>
                          </div>
                          <p className="text-sm font-bold text-foreground">
                            {guest.checkOut}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-gold/30 gradient-gold-light p-6 shadow-sm">
                        <div className="flex justify-between items-center mb-4 border-b border-gold/20 pb-2">
                          <div className="flex items-center gap-2">
                             <Sparkles className="h-4 w-4 text-accent-foreground" />
                             <span className="text-xs font-bold uppercase tracking-widest text-accent-foreground">AI Revenue Assistant</span>
                          </div>
                          <div className="flex items-center gap-2 bg-white/40 px-2 py-1 rounded border border-gold/10">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                            <p className="text-[10px] font-mono font-bold text-muted-foreground">
                              Analyze & Notify Guest
                            </p>
                          </div>
                        </div>

                        {!guestOffers[guest.id] ? (
                          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                            <p className="text-xs text-muted-foreground italic font-medium">"{guest.aiRecommendation || 'Determining best-fit upsell based on stay status...'}"</p>
                            <button onClick={(e) => { e.stopPropagation(); handleAIGenerate(guest.id); }} disabled={generatingOffer === guest.id} className="gradient-gold px-6 py-2 rounded-lg text-xs font-bold shadow-gold text-accent-foreground flex items-center gap-2">
                              {generatingOffer === guest.id ? <div className="h-3 w-3 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" /> : <Sparkles className="h-3 w-3" />}
                              Generate Strategy
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-4 animate-fade-in">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-bold">TARGET OFFER: <span className="text-gold uppercase tracking-wider">{guestOffers[guest.id].targetOffer}</span></p>
                            </div>
                            <textarea
                                value={guestOffers[guest.id].upsellMessage}
                                onChange={(e) => setGuestOffers({ ...guestOffers, [guest.id]: { ...guestOffers[guest.id]!, upsellMessage: e.target.value } })}
                                className="w-full text-sm p-4 rounded-lg border-none bg-white/70 shadow-inner min-h-[100px] outline-none focus:ring-2 focus:ring-gold/30 transition-all"
                                placeholder="Edit AI's personalized message..."
                            />
                            <div className="flex gap-3">
                                <button onClick={() => handleSendOffer(guest.id, 'email')} disabled={sendingOffer === `${guest.id}-email`} className="flex-1 gradient-navy text-white py-3 rounded-lg text-xs font-bold shadow-lg hover:opacity-90 flex items-center justify-center gap-2 uppercase tracking-widest">
                                  {sendingOffer === `${guest.id}-email` ? <div className="h-3 w-3 animate-spin border-2 border-white/30 border-t-white rounded-full" /> : <Mail className="h-3 w-3" />} Send Email
                                </button>
                                <button onClick={() => handleSendOffer(guest.id, 'sms')} disabled={sendingOffer === `${guest.id}-sms`} className="flex-1 border-2 border-gold text-gold py-3 rounded-lg text-xs font-bold hover:bg-gold/5 flex items-center justify-center gap-2 uppercase tracking-widest">
                                  {sendingOffer === `${guest.id}-sms` ? <div className="h-3 w-3 animate-spin border-2 border-gold/30 border-t-gold rounded-full" /> : <Send className="h-3 w-3" />} Send SMS
                                </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Empty State ── */}
      {guests.length === 0 && (
        <div className="rounded-lg bg-card p-12 shadow-card text-center">
          <Users className="mx-auto h-12 w-12 text-muted-foreground/40 mb-4" />
          <h3 className="text-lg font-heading font-bold text-foreground mb-2">No Guest Data Yet</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Upload a CSV file with guest details or connect your hotel management software to start seeing AI-powered upsell recommendations for each guest.
          </p>
        </div>
      )}
    </div>
  );
};

export default GuestData;
