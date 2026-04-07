import DashboardLayout from "@/components/DashboardLayout";
import PropertySettings from "@/components/PropertySettings";

const PropertyPage = () => {
  return (
    <DashboardLayout 
      title="Property Management" 
      subtitle="Configure your room inventory and ancillary service menu"
    >
      <PropertySettings />
    </DashboardLayout>
  );
};

export default PropertyPage;
