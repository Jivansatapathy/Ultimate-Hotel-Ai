import { UtensilsCrossed } from "lucide-react";

const ancillaryItems = [
  { name: "Premium Breakfast Upgrade", acceptance: "32%", revenue: "$780", emoji: "🍳" },
  { name: "Grab-and-Go Dinner Package", acceptance: "24%", revenue: "$505", emoji: "🥡" },
  { name: "Minibar Premium Snack Bundle", acceptance: "18%", revenue: "$335", emoji: "🍫" },
];

const AncillaryRevenue = () => {
  return (
    <div className="rounded-lg bg-card p-6 shadow-card">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-muted p-2.5">
          <UtensilsCrossed className="h-5 w-5 text-foreground" />
        </div>
        <div>
          <h2 className="text-xl font-heading font-bold text-foreground">Ancillary Revenue</h2>
          <p className="text-sm text-muted-foreground">AI-powered F&B recommendations</p>
        </div>
      </div>
      <div className="space-y-3">
        {ancillaryItems.map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-lg border border-border p-4 transition-all hover:shadow-card-hover"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{item.emoji}</span>
              <div>
                <p className="font-semibold text-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">Predicted acceptance: {item.acceptance}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-success">{item.revenue}</p>
              <p className="text-xs text-muted-foreground">projected/month</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AncillaryRevenue;
