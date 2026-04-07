import { ReactNode } from "react";

interface KPICardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  trend?: { value: string; positive: boolean };
  highlight?: boolean;
}

const KPICard = ({ title, value, subtitle, icon, trend, highlight }: KPICardProps) => {
  return (
    <div
      className={`relative overflow-hidden rounded-lg p-6 shadow-card transition-all duration-300 hover:shadow-card-hover ${
        highlight ? "gradient-gold shadow-gold" : "bg-card"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className={`text-sm font-medium ${highlight ? "text-accent-foreground/70" : "text-muted-foreground"}`}>
            {title}
          </p>
          <p className={`text-3xl font-bold font-heading ${highlight ? "text-accent-foreground" : "text-foreground"}`}>
            {value}
          </p>
          {subtitle && (
            <p className={`text-sm ${highlight ? "text-accent-foreground/60" : "text-muted-foreground"}`}>
              {subtitle}
            </p>
          )}
          {trend && (
            <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
              trend.positive
                ? "bg-success/10 text-success"
                : "bg-destructive/10 text-destructive"
            }`}>
              {trend.positive ? "↑" : "↓"} {trend.value}
            </div>
          )}
        </div>
        <div className={`rounded-lg p-3 ${highlight ? "bg-accent-foreground/10" : "bg-muted"}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default KPICard;
