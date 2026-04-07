import { MapPin, Star } from "lucide-react";

const experiences = [
  { name: "City Heritage Tour", price: "$45", commission: "$9", popularity: 4.8, emoji: "🏛️" },
  { name: "Sunset Boat Ride", price: "$65", commission: "$13", popularity: 4.9, emoji: "🚤" },
  { name: "Luxury Spa Package", price: "$85", commission: "$17", popularity: 4.7, emoji: "💆" },
  { name: "Airport Transfer", price: "$30", commission: "$6", popularity: 4.5, emoji: "🚗" },
];

const ExperienceMarketplace = () => {
  return (
    <div className="rounded-lg bg-card p-6 shadow-card">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-muted p-2.5">
          <MapPin className="h-5 w-5 text-foreground" />
        </div>
        <div>
          <h2 className="text-xl font-heading font-bold text-foreground">Experience Marketplace</h2>
          <p className="text-sm text-muted-foreground">AI-curated guest experiences</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {experiences.map((exp, i) => (
          <div
            key={i}
            className="rounded-lg border border-border p-4 transition-all hover:shadow-card-hover hover:border-gold/40"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-2xl">{exp.emoji}</span>
              <div className="flex items-center gap-1 text-xs text-warning">
                <Star className="h-3 w-3 fill-current" />
                {exp.popularity}
              </div>
            </div>
            <p className="font-semibold text-foreground">{exp.name}</p>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Guest: {exp.price}</span>
              <span className="font-semibold text-success">+{exp.commission}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExperienceMarketplace;
