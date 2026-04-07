import {
  IndianRupee,
  Users,
  TrendingUp,
  AlertTriangle,
  DollarSign,
} from "lucide-react";
import KPICard from "@/components/KPICard";
import UpsellEngine from "@/components/UpsellEngine";
import AncillaryRevenue from "@/components/AncillaryRevenue";
import ExperienceMarketplace from "@/components/ExperienceMarketplace";
import SpaceMonetization from "@/components/SpaceMonetization";
import DynamicPricing from "@/components/DynamicPricing";
import AIConcierge from "@/components/AIConcierge";
import MissedRevenue from "@/components/MissedRevenue";
import DashboardLayout from "@/components/DashboardLayout";

const Index = () => {
  return (
    <DashboardLayout title="Revenue Dashboard" subtitle="The Grand Palace Hotel · March 2026">
      <div className="space-y-8">
        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Extra Revenue Generated"
            value="$4,150"
            subtitle="This month"
            icon={<DollarSign className="h-5 w-5 text-foreground" />}
            trend={{ value: "+22% vs last month", positive: true }}
            highlight
          />
          <KPICard
            title="Revenue Per Guest"
            value="$62"
            subtitle="Before AI: $51"
            icon={<Users className="h-5 w-5 text-foreground" />}
            trend={{ value: "+21.4%", positive: true }}
          />
          <KPICard
            title="Upsell Conversion Rate"
            value="27%"
            subtitle="Industry avg: 12%"
            icon={<TrendingUp className="h-5 w-5 text-foreground" />}
            trend={{ value: "+8% this week", positive: true }}
          />
          <KPICard
            title="Missed Opportunity"
            value="$2,160"
            subtitle="Recoverable revenue"
            icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
            trend={{ value: "-15% from last month", positive: true }}
          />
        </div>

        {/* Upsell Engine */}
        <UpsellEngine />

        {/* Two Column Layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          <AncillaryRevenue />
          <ExperienceMarketplace />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <SpaceMonetization />
          <DynamicPricing />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <AIConcierge />
          <MissedRevenue />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Index;
