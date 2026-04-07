import DashboardLayout from "@/components/DashboardLayout";
import GuestData from "@/components/GuestData";

const GuestsPage = () => (
  <DashboardLayout title="Guest Data" subtitle="Import guest profiles and let AI personalize offers automatically">
    <GuestData />
  </DashboardLayout>
);

export default GuestsPage;
