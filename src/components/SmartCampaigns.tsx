import { useState } from "react";
import {
  Megaphone, Mail, MessageSquare, Smartphone, Users, Send, CheckCircle2,
  Plus, Target, Clock, Sparkles, X, ChevronDown, ChevronUp, BedDouble,
} from "lucide-react";

import { getAllCurrentGuests, getAIMatchesForCampaign, type GuestProfile, type AIMatch } from "@/data/bookings";

interface Campaign {
  id: string;
  name: string;
  channel: "Email" | "SMS" | "WhatsApp" | "Push";
  audience: string;
  audienceSize: number;
  status: "draft" | "active" | "completed";
  sent: number;
  opened: number;
  converted: number;
  revenue: string;
  message: string;
  selectedGuestIds?: string[];
}

const initialCampaigns: Campaign[] = [
  {
    id: "c1", name: "Weekend Getaway Offer", channel: "Email", audience: "Past guests (last 90 days)",
    audienceSize: 342, status: "completed", sent: 342, opened: 148, converted: 23,
    revenue: "$4,830", message: "Escape this weekend! Book 2 nights, get 20% off + complimentary breakfast. Use code WEEKEND20.",
  },
  {
    id: "c2", name: "Early Bird Summer Rates", channel: "WhatsApp", audience: "Loyalty members",
    audienceSize: 187, status: "active", sent: 187, opened: 134, converted: 18,
    revenue: "$6,120", message: "☀️ Summer is coming! Book now at pre-season rates from $99/night. Limited availability.",
  },
  {
    id: "c3", name: "Business Traveler Package", channel: "Email", audience: "Corporate segment",
    audienceSize: 156, status: "active", sent: 156, opened: 89, converted: 12,
    revenue: "$3,240", message: "Introducing our new Business Plus package: room + coworking + breakfast from $149/night.",
  },
  {
    id: "c4", name: "Win-back Inactive Guests", channel: "SMS", audience: "No visit in 6+ months",
    audienceSize: 98, status: "draft", sent: 0, opened: 0, converted: 0,
    revenue: "$0", message: "We miss you! Come back and enjoy 25% off your next stay. Offer expires in 7 days.",
  },
  {
    id: "c5", name: "Anniversary Special", channel: "WhatsApp", audience: "Guests with upcoming anniversaries",
    audienceSize: 34, status: "draft", sent: 0, opened: 0, converted: 0,
    revenue: "$0", message: "🥂 Celebrate your anniversary with us! Romantic dinner + suite upgrade for $199.",
  },
];

const channelIcons: Record<string, React.ElementType> = {
  Email: Mail,
  SMS: MessageSquare,
  WhatsApp: Smartphone,
  Push: Smartphone,
};

const channelColors: Record<string, string> = {
  Email: "bg-primary/10 text-primary",
  SMS: "bg-success/10 text-success",
  WhatsApp: "bg-success/10 text-success",
  Push: "bg-warning/10 text-warning",
};

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  active: "bg-success/10 text-success",
  completed: "bg-primary/10 text-primary",
};

const allChannels: Campaign["channel"][] = ["Email", "SMS", "WhatsApp", "Push"];

const SmartCampaigns = () => {
  const currentGuests = getAllCurrentGuests();
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [launchedDrafts, setLaunchedDrafts] = useState<Set<string>>(new Set());
  const [showNewForm, setShowNewForm] = useState(false);
  const [expandedCampaign, setExpandedCampaign] = useState<string | null>(null);

  // New campaign form state
  const [newName, setNewName] = useState("");
  const [newChannel, setNewChannel] = useState<Campaign["channel"]>("Email");
  const [newMessage, setNewMessage] = useState("");
  const [newAudience, setNewAudience] = useState("");
  const [aiAnalyzed, setAiAnalyzed] = useState(false);
  const [aiMatches, setAiMatches] = useState<AIMatch[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [notifiedGuests, setNotifiedGuests] = useState<Set<string>>(new Set());

  const resetForm = () => {
    setNewName("");
    setNewChannel("Email");
    setNewMessage("");
    setNewAudience("");
    setAiAnalyzed(false);
    setAiMatches([]);
    setNotifiedGuests(new Set());
    setShowNewForm(false);
  };

  const createCampaign = () => {
    if (!newName.trim() || !newMessage.trim()) return;
    const eligibleIds = aiMatches.filter(m => m.eligible).map(m => m.guest.id);
    const camp: Campaign = {
      id: crypto.randomUUID(),
      name: newName,
      channel: newChannel,
      audience: newAudience || `${eligibleIds.length} AI-matched guests`,
      audienceSize: eligibleIds.length,
      status: "draft",
      sent: 0,
      opened: 0,
      converted: 0,
      revenue: "$0",
      message: newMessage,
      selectedGuestIds: eligibleIds,
    };
    setCampaigns((prev) => [camp, ...prev]);
    resetForm();
  };

  const launchCampaign = (id: string) => {
    setLaunchedDrafts((p) => new Set([...p, id]));
    setCampaigns((prev) =>
      prev.map((c) => c.id === id ? { ...c, status: "active" as const, sent: c.audienceSize } : c)
    );
  };

  const deleteCampaign = (id: string) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
    if (expandedCampaign === id) setExpandedCampaign(null);
  };

  const totalRevenue = campaigns.reduce((a, c) => {
    const num = parseFloat(c.revenue.replace(/[^0-9.]/g, ""));
    return a + num;
  }, 0);
  const totalConverted = campaigns.reduce((a, c) => a + c.converted, 0);
  const totalSent = campaigns.reduce((a, c) => a + c.sent, 0);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Campaign Revenue", value: `$${totalRevenue.toLocaleString()}`, sub: "From all campaigns", icon: Megaphone },
          { label: "Messages Sent", value: totalSent.toLocaleString(), sub: "Across all channels", icon: Send },
          { label: "Conversions", value: String(totalConverted), sub: `${totalSent > 0 ? ((totalConverted / totalSent) * 100).toFixed(1) : 0}% conversion rate`, icon: Target },
          { label: "Active Campaigns", value: String(campaigns.filter((c) => c.status === "active").length), sub: `${campaigns.filter((c) => c.status === "draft").length} drafts ready`, icon: Clock },
        ].map((s, i) => (
          <div key={i} className="rounded-lg bg-card p-5 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-heading font-bold text-foreground">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* AI Suggested Campaigns */}
      <div className="rounded-lg gradient-navy p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-5 w-5 text-gold" />
          <h3 className="text-sm font-semibold text-primary-foreground">AI Campaign Suggestions</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { title: "Festival Weekend Promo", desc: "Music fest next weekend — target leisure travelers in 50km radius", audience: "~2,400 potential guests" },
            { title: "Monsoon Season Package", desc: "Bundle rain-day activities: spa + indoor dining + movie night", audience: "Past monsoon visitors" },
            { title: "Corporate Q2 Outreach", desc: "New quarter — re-engage corporate accounts with updated rates", audience: "156 corporate contacts" },
          ].map((sug, i) => (
            <button
              key={i}
              onClick={() => {
                setShowNewForm(true);
                setNewName(sug.title);
                setNewMessage("");
                setNewAudience(sug.audience);
              }}
              className="rounded-lg bg-sidebar-accent p-4 text-left transition-all hover:bg-sidebar-accent/80"
            >
              <p className="text-sm font-semibold text-primary-foreground">{sug.title}</p>
              <p className="mt-1 text-xs text-primary-foreground/60">{sug.desc}</p>
              <p className="mt-2 text-[10px] font-medium text-gold">{sug.audience}</p>
            </button>
          ))}
        </div>
      </div>

      {/* ── NEW CAMPAIGN FORM ── */}
      {showNewForm && (
        <div className="animate-fade-in rounded-lg bg-card shadow-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-success/5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-success/10 p-2.5"><Plus className="h-5 w-5 text-success" /></div>
              <div>
                <h3 className="text-lg font-heading font-bold text-foreground">Create New Campaign</h3>
                <p className="text-xs text-muted-foreground">Set up your campaign details and select recipients</p>
              </div>
            </div>
            <button onClick={resetForm} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition-colors"><X className="h-5 w-5" /></button>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Left — Details */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Campaign Name *</label>
                  <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Summer Flash Sale" className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring" />
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Channel *</label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {allChannels.map((ch) => {
                      const Icon = channelIcons[ch];
                      return (
                        <button key={ch} onClick={() => setNewChannel(ch)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${newChannel === ch ? "border-gold bg-gold-light text-foreground" : "border-border text-muted-foreground hover:bg-muted"}`}>
                          <Icon className="h-3 w-3" /> {ch}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Audience Label</label>
                  <input value={newAudience} onChange={(e) => setNewAudience(e.target.value)} placeholder="e.g. Loyalty members, Past guests" className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring" />
                </div>

                <div>
                  <label className="text-xs font-medium text-muted-foreground">Message *</label>
                  <textarea value={newMessage} onChange={(e) => setNewMessage(e.target.value)} rows={4} placeholder="Write your campaign message here... Use {guest_name} for personalization." className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring resize-none" />
                </div>

                {/* Preview */}
                {newMessage && (
                  <div className="rounded-lg border border-gold/30 bg-gold-light/50 p-4">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">Preview</p>
                    <div className="flex items-start gap-2">
                      {(() => { const Icon = channelIcons[newChannel]; return <Icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />; })()}
                      <p className="text-sm text-foreground leading-relaxed">{newMessage.replace("{guest_name}", "Sarah")}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right — AI Smart Targeting */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-gold" />
                  <span className="text-sm font-semibold text-foreground">AI Smart Targeting</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{currentGuests.length} guests from Bookings</span>
                </div>

                {!aiAnalyzed ? (
                  <div className="text-center py-6">
                    <div className="rounded-lg border border-gold/30 bg-gold-light/50 p-5 mb-4">
                      <Sparkles className="mx-auto h-8 w-8 text-gold mb-3" />
                      <p className="text-sm font-semibold text-foreground mb-1">Let AI find the right audience</p>
                      <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                        AI will analyze all {currentGuests.length} guest profiles, their services, segments, and room types to find the best-matched recipients for this campaign.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setAnalyzing(true);
                        setTimeout(() => {
                          setAiMatches(getAIMatchesForCampaign(newName, newMessage, currentGuests));
                          setAiAnalyzed(true);
                          setAnalyzing(false);
                        }, 1800);
                      }}
                      disabled={analyzing || (!newName.trim() && !newMessage.trim())}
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
                          Analyze & Find Recipients
                        </>
                      )}
                    </button>
                    {!newName.trim() && !newMessage.trim() && (
                      <p className="mt-2 text-xs text-muted-foreground">Enter a campaign name or message first</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-lg bg-success/5 border border-success/20 p-3 text-center">
                        <p className="text-lg font-bold text-success">{aiMatches.filter(m => m.eligible).length}</p>
                        <p className="text-[10px] font-medium text-muted-foreground">Eligible</p>
                      </div>
                      <div className="rounded-lg bg-muted/50 border border-border p-3 text-center">
                        <p className="text-lg font-bold text-muted-foreground">{aiMatches.filter(m => !m.eligible).length}</p>
                        <p className="text-[10px] font-medium text-muted-foreground">Excluded</p>
                      </div>
                      <div className="rounded-lg bg-gold-light/50 border border-gold/20 p-3 text-center">
                        <p className="text-lg font-bold text-foreground">{Math.round(aiMatches.filter(m => m.eligible).reduce((a, m) => a + m.score, 0) / Math.max(aiMatches.filter(m => m.eligible).length, 1))}%</p>
                        <p className="text-[10px] font-medium text-muted-foreground">Avg Match</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-success mb-2 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Will receive campaign</p>
                      <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                        {aiMatches.filter(m => m.eligible).map(({ guest, score, reason }) => {
                          const isNotified = notifiedGuests.has(guest.id);
                          return (
                            <div key={guest.id} className={`flex items-center justify-between rounded-lg border p-2.5 ${isNotified ? "border-success/30 bg-success/5" : "border-border"}`}>
                              <div className="flex items-center gap-2.5">
                                <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-foreground">{guest.name.split(" ").map(n => n[0]).join("")}</div>
                                <div>
                                  <p className="text-xs font-medium text-foreground">{guest.name}</p>
                                  <p className="text-[10px] text-muted-foreground">Room {guest.room} · {guest.segment}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-muted-foreground hidden sm:inline max-w-32 truncate" title={reason}>{reason}</span>
                                <div className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${score >= 85 ? "bg-success/10 text-success" : score >= 70 ? "bg-gold-light text-foreground" : "bg-muted text-muted-foreground"}`}>{score}%</div>
                                {isNotified && <span className="text-[10px] font-semibold text-success flex items-center gap-0.5"><CheckCircle2 className="h-3 w-3" /> Sent</span>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {aiMatches.some(m => !m.eligible) && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1"><X className="h-3 w-3" /> Excluded</p>
                        <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                          {aiMatches.filter(m => !m.eligible).map(({ guest, reason }) => (
                            <div key={guest.id} className="flex items-center justify-between rounded-lg border border-border bg-muted/20 p-2 opacity-60">
                              <div className="flex items-center gap-2">
                                <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground">{guest.name.split(" ").map(n => n[0]).join("")}</div>
                                <span className="text-xs text-muted-foreground">{guest.name}</span>
                              </div>
                              <span className="text-[10px] text-muted-foreground">{reason}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {aiMatches.some(m => m.eligible && !notifiedGuests.has(m.guest.id)) && (
                      <div className="flex items-center justify-between rounded-lg bg-gold-light/50 border border-gold/20 p-3">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{aiMatches.filter(m => m.eligible && !notifiedGuests.has(m.guest.id)).length} recipients ready</p>
                          <p className="text-xs text-muted-foreground">AI filtered out ineligible guests</p>
                        </div>
                        <button onClick={() => setNotifiedGuests(new Set(aiMatches.filter(m => m.eligible).map(m => m.guest.id)))} className="inline-flex items-center gap-1.5 rounded-lg gradient-gold px-4 py-2 text-xs font-semibold text-accent-foreground shadow-gold hover:opacity-90">
                          <Send className="h-3.5 w-3.5" /> Send to All Eligible
                        </button>
                      </div>
                    )}

                    <button onClick={() => { setAiAnalyzed(false); setAiMatches([]); setNotifiedGuests(new Set()); }} className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">↻ Re-analyze</button>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2 border-t border-border">
              <button onClick={resetForm} className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
              <button
                onClick={createCampaign}
                disabled={!newName.trim() || !newMessage.trim() || !aiMatches.some(m => m.eligible)}
                className="inline-flex items-center gap-2 rounded-lg gradient-gold px-5 py-2.5 text-sm font-semibold text-accent-foreground shadow-gold transition-all hover:opacity-90 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" /> Create Campaign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Campaign List */}
      <div className="rounded-lg bg-card p-6 shadow-card">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-heading font-bold text-foreground">All Campaigns</h2>
            <p className="text-sm text-muted-foreground">Manage and launch targeted campaigns</p>
          </div>
          <button
            onClick={() => setShowNewForm(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
          >
            <Plus className="h-4 w-4" /> New Campaign
          </button>
        </div>

        <div className="space-y-3">
          {campaigns.map((camp) => {
            const ChIcon = channelIcons[camp.channel];
            const isLaunched = launchedDrafts.has(camp.id);
            const effectiveStatus = isLaunched ? "active" : camp.status;
            const isExpanded = expandedCampaign === camp.id;
            return (
              <div key={camp.id} className="rounded-lg border border-border transition-all hover:shadow-card-hover">
                <button
                  onClick={() => setExpandedCampaign(isExpanded ? null : camp.id)}
                  className="flex w-full items-start justify-between gap-4 p-4 text-left flex-wrap"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="font-semibold text-foreground">{camp.name}</h3>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${channelColors[camp.channel]}`}>
                        <ChIcon className="h-3 w-3" /> {camp.channel}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${statusColors[effectiveStatus]}`}>
                        {effectiveStatus}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="h-3 w-3" />
                      {camp.audience} · {camp.audienceSize} recipients
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {effectiveStatus !== "draft" && (
                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div><p className="text-xs text-muted-foreground">Sent</p><p className="text-sm font-bold text-foreground">{camp.sent}</p></div>
                        <div><p className="text-xs text-muted-foreground">Opened</p><p className="text-sm font-bold text-foreground">{camp.opened}</p></div>
                        <div><p className="text-xs text-muted-foreground">Revenue</p><p className="text-sm font-bold text-success">{camp.revenue}</p></div>
                      </div>
                    )}
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </button>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="border-t border-border px-4 pb-4 pt-3 animate-fade-in space-y-3">
                    <div className="rounded-lg bg-muted/50 px-3 py-2">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Message</p>
                      <p className="text-sm text-foreground">"{camp.message}"</p>
                    </div>

                    {/* Show selected guests if available */}
                    {camp.selectedGuestIds && camp.selectedGuestIds.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2">Recipients</p>
                        <div className="flex flex-wrap gap-2">
                          {camp.selectedGuestIds.map((gid) => {
                            const g = currentGuests.find((x) => x.id === gid);
                            if (!g) return null;
                            return (
                              <div key={gid} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5">
                                <div className="h-5 w-5 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-foreground">
                                  {g.name.split(" ").map(n => n[0]).join("")}
                                </div>
                                <span className="text-xs font-medium text-foreground">{g.name}</span>
                                <span className="text-[10px] text-muted-foreground">Room {g.room}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      {camp.status === "draft" && !isLaunched && (
                        <button
                          onClick={(e) => { e.stopPropagation(); launchCampaign(camp.id); }}
                          className="inline-flex items-center gap-1.5 rounded-lg gradient-gold px-4 py-2 text-xs font-semibold text-accent-foreground shadow-gold hover:opacity-90"
                        >
                          <Send className="h-3.5 w-3.5" /> Launch Campaign
                        </button>
                      )}
                      {isLaunched && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-success">
                          <CheckCircle2 className="h-4 w-4" /> Launched
                        </span>
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteCampaign(camp.id); }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/5 transition-colors ml-auto"
                      >
                        <X className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SmartCampaigns;
