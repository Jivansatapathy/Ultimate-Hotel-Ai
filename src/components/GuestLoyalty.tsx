import { useState } from "react";
import { Heart, Star, Gift, TrendingUp, Crown, Send, CheckCircle2 } from "lucide-react";

interface LoyalGuest {
  id: string;
  name: string;
  visits: number;
  totalSpent: string;
  avgPerStay: string;
  lastVisit: string;
  tier: "Gold" | "Silver" | "Platinum";
  preferences: string[];
  aiOffer: string;
}

const loyaltyGuests: LoyalGuest[] = [
  {
    id: "l1", name: "David Thompson", visits: 12, totalSpent: "$8,400",
    avgPerStay: "$700", lastVisit: "2026-02-18", tier: "Platinum",
    preferences: ["Suite", "Late checkout", "Spa"],
    aiOffer: "Welcome back package: Suite upgrade + complimentary spa session ($120 value). 94% rebooking likelihood.",
  },
  {
    id: "l2", name: "Ananya Sharma", visits: 8, totalSpent: "$4,200",
    avgPerStay: "$525", lastVisit: "2026-01-22", tier: "Gold",
    preferences: ["Breakfast", "City-view room", "Airport transfer"],
    aiOffer: "Loyalty reward: Free breakfast for entire stay if booked within 7 days. Predicted to spend $180 more per visit.",
  },
  {
    id: "l3", name: "Robert Keller", visits: 5, totalSpent: "$2,800",
    avgPerStay: "$560", lastVisit: "2026-02-05", tier: "Silver",
    preferences: ["Quiet floor", "Coworking", "Wine"],
    aiOffer: "Upgrade to Gold tier with a 3-night stay. Offer exclusive coworking + wine tasting bundle for $89.",
  },
  {
    id: "l4", name: "Lisa Nakamura", visits: 15, totalSpent: "$12,600",
    avgPerStay: "$840", lastVisit: "2026-03-01", tier: "Platinum",
    preferences: ["Penthouse", "Rooftop dinner", "Chauffeur"],
    aiOffer: "VIP anniversary package: Complimentary rooftop dinner + late checkout. Lifetime value potential: $25,000+",
  },
  {
    id: "l5", name: "Carlos Mendez", visits: 3, totalSpent: "$1,350",
    avgPerStay: "$450", lastVisit: "2025-12-15", tier: "Silver",
    preferences: ["Gym", "Healthy breakfast", "Early check-in"],
    aiOffer: "Win-back offer: 15% off next booking + free gym access. At risk of churning — last visit 3 months ago.",
  },
];

const tierColors: Record<string, string> = {
  Platinum: "gradient-navy text-primary-foreground",
  Gold: "gradient-gold text-accent-foreground",
  Silver: "bg-muted text-foreground",
};

const tierIcons: Record<string, React.ElementType> = {
  Platinum: Crown,
  Gold: Star,
  Silver: Heart,
};

const GuestLoyalty = () => {
  const [sentOffers, setSentOffers] = useState<Set<string>>(new Set());

  return (
    <div className="space-y-6">
      {/* Loyalty Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Repeat Guest Rate", value: "34%", sub: "+6% with AI re-engagement", icon: Heart },
          { label: "Avg. Lifetime Value", value: "$3,240", sub: "Top 10%: $12,600+", icon: TrendingUp },
          { label: "Active Loyalty Members", value: "187", sub: "42 Platinum, 68 Gold", icon: Crown },
          { label: "Re-booking Rate", value: "52%", sub: "Industry avg: 31%", icon: Gift },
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

      {/* Guest List */}
      <div className="rounded-lg bg-card p-6 shadow-card">
        <h2 className="text-lg font-heading font-bold text-foreground mb-1">Top Returning Guests</h2>
        <p className="text-sm text-muted-foreground mb-5">AI-powered retention offers based on guest history</p>

        <div className="space-y-3">
          {loyaltyGuests.map((guest) => {
            const TierIcon = tierIcons[guest.tier];
            const isSent = sentOffers.has(guest.id);
            return (
              <div key={guest.id} className="rounded-lg border border-border p-4 transition-all hover:shadow-card-hover">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-4">
                    <div className="h-11 w-11 rounded-full gradient-navy flex items-center justify-center text-sm font-bold text-primary-foreground">
                      {guest.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground">{guest.name}</p>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${tierColors[guest.tier]}`}>
                          <TierIcon className="h-3 w-3" />
                          {guest.tier}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{guest.visits} visits · Last: {guest.lastVisit}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Lifetime Value</p>
                      <p className="font-bold text-foreground">{guest.totalSpent}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Avg/Stay</p>
                      <p className="font-bold text-success">{guest.avgPerStay}</p>
                    </div>
                  </div>
                </div>

                {/* Preferences */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {guest.preferences.map((p) => (
                    <span key={p} className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-medium text-foreground">{p}</span>
                  ))}
                </div>

                {/* AI Offer */}
                <div className="mt-3 rounded-lg border border-gold/30 bg-gold-light p-3 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <Gift className="h-4 w-4 text-gold mt-0.5 shrink-0" />
                    <p className="text-sm text-foreground">{guest.aiOffer}</p>
                  </div>
                  {!isSent ? (
                    <button
                      onClick={() => setSentOffers((p) => new Set([...p, guest.id]))}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg gradient-gold px-3 py-1.5 text-xs font-semibold text-accent-foreground shadow-gold hover:opacity-90"
                    >
                      <Send className="h-3 w-3" /> Send
                    </button>
                  ) : (
                    <span className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Sent
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GuestLoyalty;
