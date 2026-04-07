import { useState } from "react";
import {
  Sparkles,
  Settings,
  Eye,
  ToggleLeft,
  ToggleRight,
  Clock,
  ArrowUpCircle,
  Coffee,
  DoorOpen,
  ChevronRight,
  Smartphone,
  Mail,
  MessageSquare,
  Target,
  Zap,
  X,
  Plus,
  Pencil,
  Save,
  Trash2,
  Gift,
  Car,
  Wifi,
  Wine,
  Baby,
  Dog,
  Dumbbell,
  Flower2,
  Users,
  CheckCircle2,
  Send,
  BedDouble,
  type LucideIcon,
} from "lucide-react";
import { useUpsellMutation } from "@/hooks/use-dashboard-data";

import { getAllCurrentGuests, getAIMatchesForOffer, type GuestProfile, type AIMatch } from "@/data/bookings";


interface UpsellOffer {
  id: string;
  type: string;
  iconName: string;
  enabled: boolean;
  sent: number;
  accepted: number;
  revenue: string;
  price: string;
  trigger: string;
  channel: string[];
  timing: string;
  targetSegment: string;
  conversionRate: string;
  messageTemplate: string;
  guestPreview: string;
}

const iconMap: Record<string, LucideIcon> = {
  ArrowUpCircle,
  Clock,
  DoorOpen,
  Coffee,
  Gift,
  Car,
  Wifi,
  Wine,
  Baby,
  Dog,
  Dumbbell,
  Flower2,
  Sparkles,
};

const availableIcons = Object.keys(iconMap);

const allChannels = ["Email", "SMS", "App Push", "In-room Tablet"];
const timingOptions = ["Pre-arrival", "Day of arrival", "In-stay", "Pre-departure", "Pre-stay & In-stay", "Post-stay"];

const initialOffers: UpsellOffer[] = [
  {
    id: "room-upgrade",
    type: "Room Upgrade",
    iconName: "ArrowUpCircle",
    enabled: true,
    sent: 120,
    accepted: 34,
    revenue: "$980",
    price: "$35–$75",
    trigger: "24 hours before check-in",
    channel: ["Email", "SMS", "App Push"],
    timing: "Pre-arrival",
    targetSegment: "Guests with standard rooms & loyalty members",
    conversionRate: "28.3%",
    messageTemplate: "Hi {guest_name}, upgrade to a {room_type} for just {price}. Enjoy {perks} during your stay!",
    guestPreview: "Hi Sarah, upgrade to a Deluxe Suite for just $49. Enjoy city views & a welcome drink during your stay!",
  },
  {
    id: "early-checkin",
    type: "Early Check-in",
    iconName: "Clock",
    enabled: true,
    sent: 90,
    accepted: 41,
    revenue: "$590",
    price: "$15–$25",
    trigger: "When room is available before 2 PM",
    channel: ["SMS", "App Push"],
    timing: "Day of arrival",
    targetSegment: "Guests arriving on morning flights",
    conversionRate: "45.6%",
    messageTemplate: "Good news, {guest_name}! Your room is ready early. Check in now for just {price}.",
    guestPreview: "Good news, James! Your room is ready early. Check in now for just $15.",
  },
  {
    id: "late-checkout",
    type: "Late Checkout",
    iconName: "DoorOpen",
    enabled: true,
    sent: 70,
    accepted: 28,
    revenue: "$395",
    price: "$20–$40",
    trigger: "Evening before checkout day",
    channel: ["App Push", "In-room Tablet"],
    timing: "Pre-departure",
    targetSegment: "Guests with afternoon/evening flights",
    conversionRate: "40.0%",
    messageTemplate: "Enjoy a relaxed morning, {guest_name}. Extend checkout to {time} for just {price}.",
    guestPreview: "Enjoy a relaxed morning, Maria. Extend checkout to 2 PM for just $25.",
  },
  {
    id: "breakfast",
    type: "Breakfast Package",
    iconName: "Coffee",
    enabled: true,
    sent: 110,
    accepted: 50,
    revenue: "$660",
    price: "$12–$18",
    trigger: "At booking confirmation & evening before",
    channel: ["Email", "In-room Tablet"],
    timing: "Pre-stay & In-stay",
    targetSegment: "Room-only bookings",
    conversionRate: "45.5%",
    messageTemplate: "Start your day right, {guest_name}! Add our chef's breakfast buffet for {price}/person.",
    guestPreview: "Start your day right, Alex! Add our chef's breakfast buffet for $14/person. Includes fresh juices, pastries & hot dishes.",
  },
];

const channelIcons: Record<string, LucideIcon> = {
  Email: Mail,
  SMS: MessageSquare,
  "App Push": Smartphone,
  "In-room Tablet": Smartphone,
};

const blankOffer: UpsellOffer = {
  id: "",
  type: "",
  iconName: "Gift",
  enabled: true,
  sent: 0,
  accepted: 0,
  revenue: "$0",
  price: "",
  trigger: "",
  channel: ["Email"],
  timing: "Pre-arrival",
  targetSegment: "",
  conversionRate: "0%",
  messageTemplate: "Hi {guest_name}, we have a special offer for you: {offer_details} for just {price}.",
  guestPreview: "",
};

// ── Editable field component ──
const Field = ({
  label,
  value,
  editing,
  onChange,
  icon,
  textarea,
}: {
  label: string;
  value: string;
  editing: boolean;
  onChange: (v: string) => void;
  icon?: React.ReactNode;
  textarea?: boolean;
}) => (
  <div>
    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
      {icon}
      {label}
    </span>
    {editing ? (
      textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        />
      )
    ) : (
      <p className="mt-0.5 text-sm text-foreground">{value || "—"}</p>
    )}
  </div>
);

// ════════════════════════════════════════════
const UpsellEngine = () => {
  const currentGuests = getAllCurrentGuests();
  const [offers, setOffers] = useState(initialOffers);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<UpsellOffer | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newOffer, setNewOffer] = useState<UpsellOffer>({ ...blankOffer, id: crypto.randomUUID() });
  const [aiAnalyzed, setAiAnalyzed] = useState(false);
  const [aiMatches, setAiMatches] = useState<AIMatch[]>([]);
  const [notifiedNewGuests, setNotifiedNewGuests] = useState<Set<string>>(new Set());
  const [aiOffer, setAiOffer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const selectedOffer = offers.find((o) => o.id === selectedOfferId) ?? null;
  const displayOffer = editing && draft ? draft : selectedOffer;

  const toggleOffer = (id: string) =>
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, enabled: !o.enabled } : o)));

  const startEdit = () => {
    if (!selectedOffer) return;
    setDraft({ ...selectedOffer });
    setEditing(true);
  };

  const cancelEdit = () => {
    setDraft(null);
    setEditing(false);
  };

  const saveEdit = () => {
    if (!draft) return;
    setOffers((prev) => prev.map((o) => (o.id === draft.id ? draft : o)));
    setEditing(false);
    setDraft(null);
  };

  const deleteOffer = (id: string) => {
    setOffers((prev) => prev.filter((o) => o.id !== id));
    setSelectedOfferId(null);
    setEditing(false);
    setDraft(null);
  };

  const addOffer = () => {
    if (!newOffer.type.trim()) return;
    setOffers((prev) => [...prev, { ...newOffer }]);
    setShowAddForm(false);
    setNewOffer({ ...blankOffer, id: crypto.randomUUID() });
  };

  const updateDraft = (field: keyof UpsellOffer, value: string | string[] | boolean) =>
    setDraft((d) => (d ? { ...d, [field]: value } : d));

  const updateNew = (field: keyof UpsellOffer, value: string | string[] | boolean) =>
    setNewOffer((n) => ({ ...n, [field]: value }));

  const toggleChannel = (
    channels: string[],
    ch: string,
    setter: (field: keyof UpsellOffer, v: string[]) => void
  ) => {
    setter(
      "channel",
      channels.includes(ch) ? channels.filter((c) => c !== ch) : [...channels, ch]
    );
  };

  const upsellMutation = useUpsellMutation();

  const generateOffer = async () => {
    try {
        const result = await upsellMutation.mutateAsync("booking-id-mock");
        setAiOffer(
            `**Guest Profile:** ${result.guestName}\n**Target:** ${result.targetOffer}\n\n🎯 **AI Suggested Offer:**\n"${result.upsellMessage}"`
        );
    } catch (error) {
        setAiOffer("Failed to generate AI offer. Please try again.");
    }
  };

  const getIcon = (name: string) => iconMap[name] || Gift;

  // ── Render ──
  return (
    <div className="space-y-6">
      {/* Performance Table */}
      <div className="rounded-lg bg-card p-6 shadow-card">
        <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-heading font-bold text-foreground">Upsell Performance</h2>
            <p className="text-sm text-muted-foreground">Click any offer to view or edit settings</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { setShowAddForm(true); setSelectedOfferId(null); setEditing(false); }}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Plus className="h-4 w-4" />
              Add Feature
            </button>
            <button
              onClick={generateOffer}
              disabled={upsellMutation.isPending}
              className="inline-flex items-center gap-2 rounded-lg gradient-gold px-4 py-2.5 text-sm font-semibold text-accent-foreground shadow-gold transition-all hover:opacity-90 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {upsellMutation.isPending ? "Analyzing..." : "Generate AI Offer"}
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Offer Type</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Price Range</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Sent</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Accepted</th>
                <th className="px-4 py-3 text-right font-semibold text-muted-foreground">Revenue</th>
                <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Details</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((row) => {
                const Icon = getIcon(row.iconName);
                return (
                  <tr
                    key={row.id}
                    className={`border-t border-border transition-colors cursor-pointer ${selectedOfferId === row.id ? "bg-gold-light/40" : "hover:bg-muted/30"}`}
                    onClick={() => { setSelectedOfferId(row.id); setShowAddForm(false); cancelEdit(); }}
                  >
                    <td className="px-4 py-3">
                      <button onClick={(e) => { e.stopPropagation(); toggleOffer(row.id); }} className="text-foreground">
                        {row.enabled ? <ToggleRight className="h-6 w-6 text-success" /> : <ToggleLeft className="h-6 w-6 text-muted-foreground" />}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">{row.type}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{row.price}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{row.sent}</td>
                    <td className="px-4 py-3 text-right text-foreground font-semibold">{row.accepted}</td>
                    <td className="px-4 py-3 text-right font-semibold text-success">{row.revenue}</td>
                    <td className="px-4 py-3 text-center"><ChevronRight className="mx-auto h-4 w-4 text-muted-foreground" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {aiOffer && (
          <div className="mt-4 animate-fade-in rounded-lg border border-gold/30 bg-gold-light p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-full gradient-gold p-1.5"><Sparkles className="h-4 w-4 text-accent-foreground" /></div>
              <div className="text-sm leading-relaxed text-foreground whitespace-pre-line">
                {aiOffer.split("**").map((part, i) => i % 2 === 1 ? <strong key={i}>{part}</strong> : <span key={i}>{part}</span>)}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── ADD NEW FEATURE FORM ── */}
      {showAddForm && (
        <div className="animate-fade-in rounded-lg bg-card shadow-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-success/5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-success/10 p-2.5"><Plus className="h-5 w-5 text-success" /></div>
              <div>
                <h3 className="text-lg font-heading font-bold text-foreground">Add New Upsell Feature</h3>
                <p className="text-xs text-muted-foreground">Fill in the template below to create a new offer</p>
              </div>
            </div>
            <button onClick={() => setShowAddForm(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition-colors"><X className="h-5 w-5" /></button>
          </div>

          <div className="p-6 space-y-5">
            {/* Template hint */}
            <div className="rounded-lg border border-gold/30 bg-gold-light/50 p-4 text-sm text-foreground">
              <strong>💡 Template Guide:</strong> Use placeholders like <code className="rounded bg-muted px-1 py-0.5 text-xs font-mono">{"{{guest_name}}"}</code>, <code className="rounded bg-muted px-1 py-0.5 text-xs font-mono">{"{{price}}"}</code>, <code className="rounded bg-muted px-1 py-0.5 text-xs font-mono">{"{{offer_details}}"}</code> in your message template. The AI will personalize these for each guest.
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              {/* Left */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Feature Name *</label>
                  <input value={newOffer.type} onChange={(e) => updateNew("type", e.target.value)} placeholder="e.g. Airport Pickup, Wine Package" className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring" />
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Icon</label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {availableIcons.map((name) => {
                      const Ic = iconMap[name];
                      return (
                        <button key={name} onClick={() => updateNew("iconName", name)} className={`rounded-lg border p-2 transition-colors ${newOffer.iconName === name ? "border-gold bg-gold-light" : "border-border hover:bg-muted"}`}>
                          <Ic className="h-4 w-4 text-foreground" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Price Range *</label>
                  <input value={newOffer.price} onChange={(e) => updateNew("price", e.target.value)} placeholder="e.g. $20–$50" className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring" />
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Trigger Condition</label>
                  <input value={newOffer.trigger} onChange={(e) => updateNew("trigger", e.target.value)} placeholder="e.g. 48 hours before check-in" className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring" />
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Timing</label>
                  <select value={newOffer.timing} onChange={(e) => updateNew("timing", e.target.value)} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring">
                    {timingOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {/* Right */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Target Segment</label>
                  <input value={newOffer.targetSegment} onChange={(e) => updateNew("targetSegment", e.target.value)} placeholder="e.g. Families with children" className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring" />
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Delivery Channels</label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {allChannels.map((ch) => (
                      <button key={ch} onClick={() => toggleChannel(newOffer.channel, ch, updateNew)} className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${newOffer.channel.includes(ch) ? "border-gold bg-gold-light text-foreground" : "border-border text-muted-foreground hover:bg-muted"}`}>
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Message Template</label>
                  <textarea value={newOffer.messageTemplate} onChange={(e) => updateNew("messageTemplate", e.target.value)} rows={3} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring resize-none font-mono" />
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Guest Preview Text</label>
                  <textarea value={newOffer.guestPreview} onChange={(e) => updateNew("guestPreview", e.target.value)} rows={2} placeholder="How it looks to the guest (example text)" className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring resize-none" />
                </div>
              </div>
            </div>

            {/* ── AI Smart Targeting ── */}
            <div className="rounded-lg border border-border p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-gold" />
                  <span className="text-sm font-semibold text-foreground">AI Smart Targeting</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{currentGuests.length} guests from Bookings</span>
                </div>
              </div>

              {!aiAnalyzed ? (
                <div className="text-center py-6">
                  <div className="rounded-lg border border-gold/30 bg-gold-light/50 p-5 mb-4">
                    <Sparkles className="mx-auto h-8 w-8 text-gold mb-3" />
                    <p className="text-sm font-semibold text-foreground mb-1">Let AI find the right guests</p>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                      AI will analyze all {currentGuests.length} guest profiles, check their current services, room type, and segment to find guests who don't have this feature yet and are most likely to accept.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setAnalyzing(true);
                      setTimeout(() => {
                        const offerName = newOffer.type.trim() || "Room Upgrade";
                        setAiMatches(getAIMatchesForOffer(offerName, currentGuests));
                        setAiAnalyzed(true);
                        setAnalyzing(false);
                      }, 1800);
                    }}
                    disabled={analyzing || !newOffer.type.trim()}
                    className="inline-flex items-center gap-2 rounded-lg gradient-gold px-5 py-2.5 text-sm font-semibold text-accent-foreground shadow-gold transition-all hover:opacity-90 disabled:opacity-40"
                  >
                    {analyzing ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-accent-foreground/30 border-t-accent-foreground" />
                        Analyzing {currentGuests.length} guests...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Analyze & Find Eligible Guests
                      </>
                    )}
                  </button>
                  {!newOffer.type.trim() && (
                    <p className="mt-2 text-xs text-muted-foreground">Enter a feature name first so AI can match guests</p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Summary stats */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg bg-success/5 border border-success/20 p-3 text-center">
                      <p className="text-lg font-bold text-success">{aiMatches.filter(m => m.eligible).length}</p>
                      <p className="text-[10px] font-medium text-muted-foreground">Eligible Guests</p>
                    </div>
                    <div className="rounded-lg bg-muted/50 border border-border p-3 text-center">
                      <p className="text-lg font-bold text-muted-foreground">{aiMatches.filter(m => !m.eligible).length}</p>
                      <p className="text-[10px] font-medium text-muted-foreground">Already Have It</p>
                    </div>
                    <div className="rounded-lg bg-gold-light/50 border border-gold/20 p-3 text-center">
                      <p className="text-lg font-bold text-foreground">{Math.round(aiMatches.filter(m => m.eligible).reduce((a, m) => a + m.score, 0) / Math.max(aiMatches.filter(m => m.eligible).length, 1))}%</p>
                      <p className="text-[10px] font-medium text-muted-foreground">Avg Match Score</p>
                    </div>
                  </div>

                  {/* Eligible guests */}
                  <div>
                    <p className="text-xs font-semibold text-success mb-2 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> Eligible — Will receive offer
                    </p>
                    <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                      {aiMatches.filter(m => m.eligible).map(({ guest, score, reason }) => {
                        const isNotified = notifiedNewGuests.has(guest.id);
                        return (
                          <div key={guest.id} className={`flex items-center justify-between rounded-lg border p-2.5 transition-colors ${isNotified ? "border-success/30 bg-success/5" : "border-border"}`}>
                            <div className="flex items-center gap-2.5">
                              <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-foreground">
                                {guest.name.split(" ").map(n => n[0]).join("")}
                              </div>
                              <div>
                                <p className="text-xs font-medium text-foreground">{guest.name}</p>
                                <p className="text-[10px] text-muted-foreground">Room {guest.room} · {guest.segment}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-muted-foreground hidden sm:inline max-w-32 truncate" title={reason}>{reason}</span>
                              <div className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${score >= 85 ? "bg-success/10 text-success" : score >= 70 ? "bg-gold-light text-foreground" : "bg-muted text-muted-foreground"}`}>
                                {score}% match
                              </div>
                              {isNotified && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-success"><CheckCircle2 className="h-3 w-3" /> Sent</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Excluded guests */}
                  {aiMatches.some(m => !m.eligible) && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1">
                        <X className="h-3 w-3" /> Excluded — Already have this service
                      </p>
                      <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                        {aiMatches.filter(m => !m.eligible).map(({ guest, reason }) => (
                          <div key={guest.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/20 p-2 opacity-60">
                            <div className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground">
                                {guest.name.split(" ").map(n => n[0]).join("")}
                              </div>
                              <span className="text-xs text-muted-foreground">{guest.name}</span>
                            </div>
                            <span className="text-[10px] text-muted-foreground">{reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Send all eligible */}
                  {aiMatches.some(m => m.eligible && !notifiedNewGuests.has(m.guest.id)) && (
                    <div className="flex items-center justify-between rounded-lg bg-gold-light/50 border border-gold/20 p-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {aiMatches.filter(m => m.eligible && !notifiedNewGuests.has(m.guest.id)).length} guests ready to receive offer
                        </p>
                        <p className="text-xs text-muted-foreground">AI filtered out guests who already have this service</p>
                      </div>
                      <button
                        onClick={() => {
                          const eligibleIds = aiMatches.filter(m => m.eligible).map(m => m.guest.id);
                          setNotifiedNewGuests(prev => new Set([...prev, ...eligibleIds]));
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg gradient-gold px-4 py-2 text-xs font-semibold text-accent-foreground shadow-gold transition-all hover:opacity-90"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send to All Eligible
                      </button>
                    </div>
                  )}

                  {/* Re-analyze */}
                  <button
                    onClick={() => { setAiAnalyzed(false); setAiMatches([]); setNotifiedNewGuests(new Set()); }}
                    className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    ↻ Re-analyze guests
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => { setShowAddForm(false); setAiAnalyzed(false); setAiMatches([]); setNotifiedNewGuests(new Set()); }} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
              <button onClick={() => { addOffer(); setAiAnalyzed(false); setAiMatches([]); setNotifiedNewGuests(new Set()); }} disabled={!newOffer.type.trim() || !newOffer.price.trim()} className="inline-flex items-center gap-2 rounded-lg gradient-gold px-5 py-2 text-sm font-semibold text-accent-foreground shadow-gold transition-all hover:opacity-90 disabled:opacity-40">
                <Plus className="h-4 w-4" /> Add Feature
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── OFFER DETAIL / SETTINGS PANEL ── */}
      {displayOffer && !showAddForm && (
        <div className="animate-fade-in rounded-lg bg-card shadow-card overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-muted p-2.5">
                {(() => { const Ic = getIcon(displayOffer.iconName); return <Ic className="h-5 w-5 text-foreground" />; })()}
              </div>
              <div>
                <h3 className="text-lg font-heading font-bold text-foreground">{displayOffer.type} Settings</h3>
                <p className="text-xs text-muted-foreground">
                  {editing ? "Edit the fields below and save" : "Configure how this offer is triggered and displayed"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {editing ? (
                <>
                  <button onClick={cancelEdit} className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
                  <button onClick={saveEdit} className="inline-flex items-center gap-1.5 rounded-lg gradient-gold px-3 py-1.5 text-xs font-semibold text-accent-foreground shadow-gold"><Save className="h-3.5 w-3.5" /> Save</button>
                </>
              ) : (
                <>
                  <button onClick={startEdit} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"><Pencil className="h-3.5 w-3.5" /> Edit</button>
                  <button onClick={() => deleteOffer(displayOffer.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/5 transition-colors"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                </>
              )}
              <button onClick={() => { setSelectedOfferId(null); cancelEdit(); }} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition-colors"><X className="h-5 w-5" /></button>
            </div>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-2">
            {/* Settings Column */}
            <div className="space-y-5">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider"><Settings className="h-4 w-4" /> Configuration</h4>

              <div className="space-y-4">
                <div className="rounded-lg border border-border p-4 space-y-3">
                  {/* Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">Offer Status</span>
                    <button onClick={() => editing ? updateDraft("enabled", !draft?.enabled) : toggleOffer(displayOffer.id)} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer ${displayOffer.enabled ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
                      <div className={`h-1.5 w-1.5 rounded-full ${displayOffer.enabled ? "bg-success" : "bg-muted-foreground"}`} />
                      {displayOffer.enabled ? "Active" : "Paused"}
                    </button>
                  </div>
                  <div className="h-px bg-border" />

                  {/* Icon selector in edit mode */}
                  {editing && (
                    <>
                      <div>
                        <span className="text-xs font-medium text-muted-foreground">Icon</span>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {availableIcons.map((name) => {
                            const Ic = iconMap[name];
                            return (
                              <button key={name} onClick={() => updateDraft("iconName", name)} className={`rounded-lg border p-2 transition-colors ${displayOffer.iconName === name ? "border-gold bg-gold-light" : "border-border hover:bg-muted"}`}>
                                <Ic className="h-4 w-4 text-foreground" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div className="h-px bg-border" />
                    </>
                  )}

                  <Field label="Feature Name" value={displayOffer.type} editing={editing} onChange={(v) => updateDraft("type", v)} />
                  <div className="h-px bg-border" />
                  <Field label="Price Range" value={displayOffer.price} editing={editing} onChange={(v) => updateDraft("price", v)} />
                  <div className="h-px bg-border" />
                  <Field label="Trigger Condition" value={displayOffer.trigger} editing={editing} onChange={(v) => updateDraft("trigger", v)} icon={<Zap className="h-3 w-3" />} />
                  <div className="h-px bg-border" />

                  {/* Timing */}
                  <div>
                    <span className="text-xs font-medium text-muted-foreground">Timing</span>
                    {editing ? (
                      <select value={displayOffer.timing} onChange={(e) => updateDraft("timing", e.target.value)} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring">
                        {timingOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    ) : (
                      <p className="mt-0.5 text-sm text-foreground">{displayOffer.timing}</p>
                    )}
                  </div>
                  <div className="h-px bg-border" />

                  <Field label="Target Segment" value={displayOffer.targetSegment} editing={editing} onChange={(v) => updateDraft("targetSegment", v)} icon={<Target className="h-3 w-3" />} />
                  <div className="h-px bg-border" />

                  {/* Channels */}
                  <div>
                    <span className="text-xs font-medium text-muted-foreground">Delivery Channels</span>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {(editing ? allChannels : displayOffer.channel).map((ch) => {
                        const Icon = channelIcons[ch] || Mail;
                        const active = displayOffer.channel.includes(ch);
                        return (
                          <button
                            key={ch}
                            onClick={() => editing && toggleChannel(displayOffer.channel, ch, updateDraft)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                              active
                                ? editing ? "border-gold bg-gold-light text-foreground cursor-pointer" : "border-border bg-muted/50 text-foreground"
                                : "border-border text-muted-foreground hover:bg-muted cursor-pointer"
                            }`}
                          >
                            <Icon className="h-3 w-3" />
                            {ch}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Performance Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border border-border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Sent</p>
                    <p className="text-lg font-bold text-foreground">{displayOffer.sent}</p>
                  </div>
                  <div className="rounded-lg border border-border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Accepted</p>
                    <p className="text-lg font-bold text-success">{displayOffer.accepted}</p>
                  </div>
                  <div className="rounded-lg border border-border p-3 text-center">
                    <p className="text-xs text-muted-foreground">Conversion</p>
                    <p className="text-lg font-bold text-foreground">{displayOffer.conversionRate}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview Column */}
            <div className="space-y-5">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground uppercase tracking-wider"><Eye className="h-4 w-4" /> Guest Preview</h4>

              {/* Message Template */}
              <div className="rounded-lg border border-border p-4">
                <span className="text-xs font-medium text-muted-foreground">Message Template</span>
                {editing ? (
                  <textarea value={displayOffer.messageTemplate} onChange={(e) => updateDraft("messageTemplate", e.target.value)} rows={3} className="mt-2 w-full rounded-lg bg-muted/50 p-3 text-sm text-foreground font-mono leading-relaxed outline-none border border-border focus:ring-2 focus:ring-ring resize-none" />
                ) : (
                  <p className="mt-2 rounded-lg bg-muted/50 p-3 text-sm text-foreground font-mono leading-relaxed">{displayOffer.messageTemplate}</p>
                )}
              </div>

              {/* Guest Preview Text */}
              {editing && (
                <div className="rounded-lg border border-border p-4">
                  <span className="text-xs font-medium text-muted-foreground">Guest Preview Text</span>
                  <textarea value={displayOffer.guestPreview} onChange={(e) => updateDraft("guestPreview", e.target.value)} rows={2} className="mt-2 w-full rounded-lg bg-muted/50 p-3 text-sm text-foreground leading-relaxed outline-none border border-border focus:ring-2 focus:ring-ring resize-none" />
                </div>
              )}

              {/* Phone Mockup */}
              <div className="flex justify-center">
                <div className="w-72 rounded-[2rem] border-4 border-foreground/10 bg-foreground/5 p-2">
                  <div className="rounded-[1.5rem] bg-card overflow-hidden shadow-card-hover">
                    <div className="flex items-center justify-between bg-muted/50 px-4 py-2">
                      <span className="text-[10px] font-semibold text-muted-foreground">9:41</span>
                      <div className="flex gap-1">
                        <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                        <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                        <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
                      </div>
                    </div>
                    <div className="gradient-navy px-4 py-3">
                      <p className="text-xs text-primary-foreground/60">The Grand Palace Hotel</p>
                      <p className="text-sm font-semibold text-primary-foreground">Special Offer for You ✨</p>
                    </div>
                    <div className="p-4 space-y-3">
                      <p className="text-sm text-foreground leading-relaxed">{displayOffer.guestPreview || "Preview will appear here…"}</p>
                      <div className="rounded-lg border border-gold/30 bg-gold-light p-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground">Special Price</p>
                            <p className="text-lg font-bold text-foreground">{displayOffer.price.split("–")[0] || "$—"}</p>
                          </div>
                          {(() => { const Ic = getIcon(displayOffer.iconName); return <Ic className="h-8 w-8 text-gold" />; })()}
                        </div>
                      </div>
                      <button className="w-full rounded-lg gradient-gold py-3 text-sm font-bold text-accent-foreground shadow-gold">Accept Offer</button>
                      <button className="w-full rounded-lg border border-border py-2.5 text-xs font-medium text-muted-foreground">No thanks</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UpsellEngine;
