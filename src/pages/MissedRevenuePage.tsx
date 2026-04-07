import DashboardLayout from "@/components/DashboardLayout";
import MissedRevenue from "@/components/MissedRevenue";

const MissedRevenuePage = () => (
  <DashboardLayout title="Missed Revenue Report" subtitle="Opportunities you're leaving on the table">
    <MissedRevenue />
  </DashboardLayout>
);

export default MissedRevenuePage;
