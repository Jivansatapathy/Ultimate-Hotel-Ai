import { TrendingUp, AlertTriangle, Loader2 } from "lucide-react";
import { usePricingData } from "@/hooks/use-dashboard-data";

const DynamicPricing = () => {
  const { data, isLoading, error } = usePricingData();

  if (isLoading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-gold" /></div>;

  const rec = data?.data?.[0];

  return (
    <div className="rounded-lg bg-card p-6 shadow-card">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-lg bg-muted p-2.5">
          <TrendingUp className="h-5 w-5 text-foreground" />
        </div>
        <div>
          <h2 className="text-xl font-heading font-bold text-foreground">Dynamic Pricing Insights</h2>
          <p className="text-sm text-muted-foreground">AI demand forecasting</p>
        </div>
      </div>

      <div className="rounded-lg border border-warning/30 bg-warning/5 p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 text-warning" />
          <div>
            <p className="font-semibold text-foreground">Demand Surge Detected</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {rec?.reason || "High demand expected due to surrounding events."}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-lg gradient-navy p-5">
        <p className="text-sm font-medium text-primary-foreground/70">AI Recommendation</p>
        <p className="mt-1 text-2xl font-heading font-bold text-primary-foreground">
          Rate Adjustment: <span className="text-gradient-gold">₹{rec?.recommendedRate || "---"}</span>
        </p>
        <div className="mt-3 flex items-center gap-4">
          <div>
            <p className="text-xs text-primary-foreground/50">Current Base Rate</p>
            <p className="text-lg font-bold text-gold">₹{rec?.currentRate || "---"}</p>
          </div>
          <div>
            <p className="text-xs text-primary-foreground/50">Confidence Score</p>
            <p className="text-lg font-bold text-primary-foreground">94%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicPricing;
