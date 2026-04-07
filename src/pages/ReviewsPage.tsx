import DashboardLayout from "@/components/DashboardLayout";
import ReviewSentiment from "@/components/ReviewSentiment";

const ReviewsPage = () => (
  <DashboardLayout title="Review Intelligence" subtitle="AI analyzes guest reviews to find revenue opportunities">
    <ReviewSentiment />
  </DashboardLayout>
);

export default ReviewsPage;
