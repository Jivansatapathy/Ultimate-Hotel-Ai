import DashboardLayout from "@/components/DashboardLayout";
import RevenueForecast from "@/components/RevenueForecast";

const ForecastPage = () => (
  <DashboardLayout title="Revenue Forecast" subtitle="AI-powered 30/60/90 day revenue predictions">
    <RevenueForecast />
  </DashboardLayout>
);

export default ForecastPage;
