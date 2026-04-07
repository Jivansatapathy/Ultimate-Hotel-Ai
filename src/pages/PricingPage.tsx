import DashboardLayout from "@/components/DashboardLayout";
import DynamicPricing from "@/components/DynamicPricing";

const PricingPage = () => (
  <DashboardLayout title="Dynamic Pricing Insights" subtitle="AI demand forecasting & rate optimization">
    <DynamicPricing />
  </DashboardLayout>
);

export default PricingPage;
