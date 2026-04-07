import { useState } from "react";
import { MessageSquare, Star, ThumbsUp, ThumbsDown, Lightbulb, TrendingUp, AlertCircle } from "lucide-react";

interface Review {
  id: string;
  guest: string;
  rating: number;
  date: string;
  text: string;
  sentiment: "positive" | "negative" | "neutral";
  source: string;
  aiInsight: string;
  revenueOpportunity?: string;
}

const reviews: Review[] = [
  {
    id: "r1", guest: "Jennifer L.", rating: 5, date: "2026-03-04", source: "Google",
    text: "Amazing hotel! The room was spotless and the view was incredible. Only wish there was a spa on-site.",
    sentiment: "positive",
    aiInsight: "Guest mentions desire for spa services. 73% of 5-star reviewers who mention spa would pay $80+ for on-site treatments.",
    revenueOpportunity: "Add spa partnership → est. $4,200/month",
  },
  {
    id: "r2", guest: "Mark R.", rating: 3, date: "2026-03-03", source: "Booking.com",
    text: "Room was good but check-in took forever. 30 minutes waiting. Also, no options for late checkout.",
    sentiment: "negative",
    aiInsight: "Check-in complaints correlate with 18% lower rebooking rates. Late checkout demand = missed revenue. Enable automated early/late offers.",
    revenueOpportunity: "Auto late checkout → $1,400/month",
  },
  {
    id: "r3", guest: "Sarah K.", rating: 4, date: "2026-03-02", source: "TripAdvisor",
    text: "Lovely stay! The breakfast buffet was excellent. Would love if you offered a grab-and-go option for early flights.",
    sentiment: "positive",
    aiInsight: "14% of guests have early departures. Grab-and-go breakfast package ($12/person) could capture this segment.",
    revenueOpportunity: "Grab-and-go package → $1,800/month",
  },
  {
    id: "r4", guest: "Alex P.", rating: 2, date: "2026-03-01", source: "Google",
    text: "Room was fine but way overpriced for what you get. The hotel down the street offers similar rooms for $30 less.",
    sentiment: "negative",
    aiInsight: "Price sensitivity detected. Guest compares with competitors. Consider value-add bundles (breakfast + parking) instead of rate drops to preserve ADR.",
    revenueOpportunity: "Value bundles → protect $6,400 ADR/month",
  },
  {
    id: "r5", guest: "Nina T.", rating: 5, date: "2026-02-28", source: "Booking.com",
    text: "Perfect for our anniversary! The rooftop view was magical. We'd love a romantic dinner package next time.",
    sentiment: "positive",
    aiInsight: "Anniversary/celebration guests spend 2.3x more. Create romantic dinner package ($150/couple) and target occasion travelers.",
    revenueOpportunity: "Romance package → $3,600/month",
  },
];

const ReviewSentiment = () => {
  const [filter, setFilter] = useState<"all" | "positive" | "negative">("all");
  const filtered = filter === "all" ? reviews : reviews.filter((r) => r.sentiment === filter);

  const positiveCount = reviews.filter((r) => r.sentiment === "positive").length;
  const negativeCount = reviews.filter((r) => r.sentiment === "negative").length;
  const avgRating = (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1);
  const totalOpportunity = "$17,400";

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Avg. Rating", value: avgRating, sub: "Across all platforms", icon: Star },
          { label: "Positive Reviews", value: `${positiveCount}/${reviews.length}`, sub: `${Math.round((positiveCount / reviews.length) * 100)}% positive`, icon: ThumbsUp },
          { label: "Issues Detected", value: String(negativeCount), sub: "AI flagged for action", icon: AlertCircle },
          { label: "Revenue Opportunities", value: totalOpportunity, sub: "From review analysis", icon: TrendingUp },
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

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {(["all", "positive", "negative"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              filter === f ? "gradient-gold text-accent-foreground shadow-gold" : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {f === "all" ? "All Reviews" : f === "positive" ? "🟢 Positive" : "🔴 Negative"}
          </button>
        ))}
      </div>

      {/* Reviews */}
      <div className="space-y-4">
        {filtered.map((review) => (
          <div key={review.id} className="rounded-lg bg-card shadow-card overflow-hidden">
            <div className="p-5">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-foreground">
                    {review.guest[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{review.guest}</p>
                    <p className="text-xs text-muted-foreground">{review.source} · {review.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < review.rating ? "text-warning fill-warning" : "text-muted"}`} />
                  ))}
                </div>
              </div>

              {/* Review Text */}
              <div className="flex items-start gap-2 mb-4">
                <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-sm text-foreground leading-relaxed">"{review.text}"</p>
              </div>

              {/* AI Insight */}
              <div className={`rounded-lg p-4 ${review.sentiment === "negative" ? "border border-destructive/20 bg-destructive/5" : "border border-gold/30 bg-gold-light"}`}>
                <div className="flex items-start gap-2 mb-2">
                  <Lightbulb className={`h-4 w-4 mt-0.5 shrink-0 ${review.sentiment === "negative" ? "text-destructive" : "text-gold"}`} />
                  <p className="text-sm text-foreground">{review.aiInsight}</p>
                </div>
                {review.revenueOpportunity && (
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">
                    <TrendingUp className="h-3 w-3" />
                    {review.revenueOpportunity}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewSentiment;
