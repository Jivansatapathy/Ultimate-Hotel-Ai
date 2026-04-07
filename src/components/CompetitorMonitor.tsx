import { Eye, TrendingDown, TrendingUp, Minus, AlertTriangle } from "lucide-react";

const competitors = [
  { name: "The Grand Palace (You)", yourRate: 189, isYou: true },
  { name: "Marriott City Center", yourRate: 210 },
  { name: "Hilton Downtown", yourRate: 199 },
  { name: "Hyatt Regency", yourRate: 225 },
  { name: "ITC Royal Bengal", yourRate: 195 },
  { name: "Radisson Blu", yourRate: 175 },
];

const rateHistory = [
  { date: "Mon", you: 169, avg: 185 },
  { date: "Tue", you: 179, avg: 190 },
  { date: "Wed", you: 189, avg: 195 },
  { date: "Thu", you: 189, avg: 202 },
  { date: "Fri", you: 219, avg: 235 },
  { date: "Sat", you: 249, avg: 255 },
  { date: "Sun", you: 179, avg: 188 },
];

const insights = [
  {
    type: "warning" as const,
    message: "You're priced 11% below Marriott City Center for similar rooms. AI suggests raising weekday rates by $15.",
    impact: "+$2,100/month",
  },
  {
    type: "success" as const,
    message: "Your weekend rates are competitive. Maintain current pricing to protect 94% occupancy.",
    impact: "Optimal",
  },
  {
    type: "warning" as const,
    message: "Radisson Blu dropped rates by 8% this week. Monitor for 3 days before reacting — likely a flash sale.",
    impact: "Watch",
  },
];

const CompetitorMonitor = () => {
  const yourRate = competitors.find((c) => c.isYou)?.yourRate ?? 0;
  const avgComp = Math.round(competitors.filter((c) => !c.isYou).reduce((a, c) => a + c.yourRate, 0) / (competitors.length - 1));
  const diff = yourRate - avgComp;

  return (
    <div className="space-y-6">
      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg bg-card p-5 shadow-card">
          <p className="text-xs font-medium text-muted-foreground">Your Avg. Rate</p>
          <p className="text-2xl font-heading font-bold text-foreground">${yourRate}</p>
          <p className="text-xs text-muted-foreground">per night (standard)</p>
        </div>
        <div className="rounded-lg bg-card p-5 shadow-card">
          <p className="text-xs font-medium text-muted-foreground">Competitor Avg.</p>
          <p className="text-2xl font-heading font-bold text-foreground">${avgComp}</p>
          <p className="text-xs text-muted-foreground">5 nearby hotels</p>
        </div>
        <div className="rounded-lg bg-card p-5 shadow-card">
          <p className="text-xs font-medium text-muted-foreground">Rate Position</p>
          <p className={`text-2xl font-heading font-bold ${diff < 0 ? "text-warning" : "text-success"}`}>
            {diff > 0 ? "+" : ""}{diff === 0 ? "=" : `$${diff}`}
          </p>
          <p className="text-xs text-muted-foreground">{diff < 0 ? "Below market — room to increase" : "Above market — competitive"}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Rate Comparison */}
        <div className="rounded-lg bg-card p-6 shadow-card">
          <div className="flex items-center gap-3 mb-5">
            <Eye className="h-5 w-5 text-foreground" />
            <div>
              <h2 className="text-lg font-heading font-bold text-foreground">Rate Comparison</h2>
              <p className="text-xs text-muted-foreground">Tonight's standard room rate</p>
            </div>
          </div>
          <div className="space-y-2">
            {[...competitors].sort((a, b) => b.yourRate - a.yourRate).map((comp) => (
              <div key={comp.name} className={`flex items-center justify-between rounded-lg p-3 ${comp.isYou ? "border-2 border-gold bg-gold-light" : "border border-border"}`}>
                <div className="flex items-center gap-3">
                  {comp.isYou && <div className="h-2 w-2 rounded-full bg-gold" />}
                  <span className={`text-sm ${comp.isYou ? "font-bold text-foreground" : "text-foreground"}`}>{comp.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-foreground">${comp.yourRate}</span>
                  {!comp.isYou && (
                    comp.yourRate > yourRate
                      ? <TrendingUp className="h-3.5 w-3.5 text-destructive" />
                      : comp.yourRate < yourRate
                        ? <TrendingDown className="h-3.5 w-3.5 text-success" />
                        : <Minus className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7-Day Rate Trend */}
        <div className="rounded-lg bg-card p-6 shadow-card">
          <h2 className="text-lg font-heading font-bold text-foreground mb-1">7-Day Rate Trend</h2>
          <p className="text-xs text-muted-foreground mb-5">Your rate vs competitor average</p>
          <div className="space-y-2">
            {rateHistory.map((day) => {
              const gap = day.you - day.avg;
              return (
                <div key={day.date} className="flex items-center gap-3">
                  <span className="w-10 text-sm font-medium text-foreground">{day.date}</span>
                  <div className="flex-1 flex items-center gap-2">
                    <div className="flex-1 relative h-7 rounded-full bg-muted overflow-hidden">
                      <div className="absolute h-full rounded-full gradient-navy" style={{ width: `${(day.you / 280) * 100}%` }} />
                      <div className="absolute h-full rounded-full bg-muted-foreground/20 border-r-2 border-dashed border-muted-foreground/40" style={{ width: `${(day.avg / 280) * 100}%` }} />
                    </div>
                  </div>
                  <div className="w-20 text-right">
                    <span className="text-sm font-bold text-foreground">${day.you}</span>
                    <span className={`ml-1 text-[10px] font-semibold ${gap < 0 ? "text-warning" : "text-success"}`}>
                      ({gap > 0 ? "+" : ""}{gap})
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-4 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-1"><div className="h-2 w-4 rounded gradient-navy" /> Your rate</div>
            <div className="flex items-center gap-1"><div className="h-2 w-4 rounded bg-muted-foreground/20" /> Competitor avg</div>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="rounded-lg bg-card p-6 shadow-card">
        <h2 className="text-lg font-heading font-bold text-foreground mb-4">AI Pricing Insights</h2>
        <div className="space-y-3">
          {insights.map((insight, i) => (
            <div key={i} className={`rounded-lg border p-4 flex items-start gap-3 ${
              insight.type === "warning" ? "border-warning/30 bg-warning/5" : "border-success/30 bg-success/5"
            }`}>
              <AlertTriangle className={`h-5 w-5 mt-0.5 shrink-0 ${insight.type === "warning" ? "text-warning" : "text-success"}`} />
              <div className="flex-1">
                <p className="text-sm text-foreground">{insight.message}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                insight.type === "warning" ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
              }`}>{insight.impact}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CompetitorMonitor;
