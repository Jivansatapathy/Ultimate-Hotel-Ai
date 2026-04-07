import DashboardLayout from "@/components/DashboardLayout";
import CompetitorMonitor from "@/components/CompetitorMonitor";

const CompetitorsPage = () => (
  <DashboardLayout title="Competitor Monitor" subtitle="Track nearby hotel rates and find pricing opportunities">
    <CompetitorMonitor />
  </DashboardLayout>
);

export default CompetitorsPage;
