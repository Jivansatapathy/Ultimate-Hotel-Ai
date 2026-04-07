import DashboardLayout from "@/components/DashboardLayout";
import BookingsPanel from "@/components/BookingsPanel";

const BookingsPage = () => (
  <DashboardLayout title="Bookings & Room Data" subtitle="Central booking hub — Upsell Engine & Campaigns fetch guest data from here">
    <BookingsPanel />
  </DashboardLayout>
);

export default BookingsPage;
