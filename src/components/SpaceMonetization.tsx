import { Building } from "lucide-react";

const spaces = [
  { name: "Rooftop Event Rental", revenue: "$1,440", utilization: "72%", emoji: "🌇" },
  { name: "Coworking Day Pass", revenue: "$900", utilization: "58%", emoji: "💻" },
  { name: "Photoshoot Location", revenue: "$540", utilization: "34%", emoji: "📸" },
  { name: "Meeting Room Booking", revenue: "$720", utilization: "65%", emoji: "🤝" },
];

const SpaceMonetization = () => {
  return (
    <div className="rounded-lg bg-card p-6 shadow-card">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-muted p-2.5">
          <Building className="h-5 w-5 text-foreground" />
        </div>
        <div>
          <h2 className="text-xl font-heading font-bold text-foreground">Space Monetization</h2>
          <p className="text-sm text-muted-foreground">Maximize revenue from hotel spaces</p>
        </div>
      </div>
      <div className="space-y-3">
        {spaces.map((space, i) => (
          <div key={i} className="flex items-center justify-between rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <span className="text-xl">{space.emoji}</span>
              <div>
                <p className="font-semibold text-foreground">{space.name}</p>
                <div className="mt-1 h-1.5 w-24 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full gradient-gold"
                    style={{ width: space.utilization }}
                  />
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-success">{space.revenue}</p>
              <p className="text-xs text-muted-foreground">{space.utilization} utilized</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SpaceMonetization;
