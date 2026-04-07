import { AlertCircle, Loader2 } from "lucide-react";
import { useMissedRevenueData } from "@/hooks/use-dashboard-data";

const MissedRevenue = () => {
  const { data, isLoading } = useMissedRevenueData();

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-gold" /></div>;

  const insight = data?.data;

  return (
    <div className="rounded-lg bg-card p-6 shadow-card">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-destructive/10 p-2.5">
          <AlertCircle className="h-5 w-5 text-destructive" />
        </div>
        <div>
          <h2 className="text-xl font-heading font-bold text-foreground">Missed Revenue Report</h2>
          <p className="text-sm text-muted-foreground">Opportunities you're leaving on the table</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
          <p className="text-sm text-foreground">
            <strong>{insight?.category || "Ancillary Services"}</strong>
          </p>
          <p className="mt-2 text-2xl font-heading font-bold text-destructive">{insight?.potentialGain || "$1,200/wk"}</p>
          <p className="text-xs text-muted-foreground">Estimated potential gain through AI</p>
        </div>

        <div className="rounded-lg border border-warning/20 bg-warning/5 p-4">
          <p className="text-sm text-foreground">
            Current {insight?.metric || "Conversion"}: <strong>{insight?.currentValue || "15%"}</strong>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {insight?.insight || "Personalized offers could significantly boost this metric."}
          </p>
        </div>

        <div className="rounded-lg gradient-navy p-4">
          <p className="text-sm font-medium text-primary-foreground">💡 AI Action Plan</p>
          <p className="mt-1 text-sm text-primary-foreground/80">
            Automate personalized SMS campaigns for high-loyalty guests to capture this revenue.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MissedRevenue;
