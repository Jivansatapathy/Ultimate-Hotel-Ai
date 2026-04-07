import DashboardLayout from "@/components/DashboardLayout";
import GuestLoyalty from "@/components/GuestLoyalty";

const LoyaltyPage = () => (
  <DashboardLayout title="Guest Loyalty" subtitle="Recognize repeat guests and maximize lifetime value">
    <GuestLoyalty />
  </DashboardLayout>
);

export default LoyaltyPage;
