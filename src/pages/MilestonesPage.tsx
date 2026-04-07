import DashboardLayout from "@/components/DashboardLayout";
import Timeline from "@/components/Timeline";
import { Info, TrendingUp, Calendar } from "lucide-react";

const MilestonesPage = () => {
    return (
        <DashboardLayout
            title="AI Integration Roadmap"
            subtitle="Vision & Growth Timeline · Strategy 2026"
        >
            <div className="space-y-8 max-w-5xl mx-auto pb-12">
                {/* Header Progress Card */}
                <div className="glass-card p-8 border-gold/20 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <TrendingUp size={120} className="text-gold" />
                    </div>

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-gold">
                                <Calendar className="h-5 w-5" />
                                <span className="text-sm font-bold uppercase tracking-widest">Global Timeline</span>
                            </div>
                            <h2 className="text-3xl font-heading font-bold text-foreground">Next 9 Weeks</h2>
                            <p className="text-muted-foreground max-w-lg">
                                We are building a production-grade AI platform that aggregates data from PMS, OTA, and local events to boost your hotel's revenue by up to 30%.
                            </p>
                        </div>

                        <div className="flex flex-col items-center justify-center p-6 bg-gold/5 rounded-2xl border border-gold/10 min-w-[200px]">
                            <span className="text-4xl font-bold text-gold">44</span>
                            <span className="text-xs font-bold uppercase tracking-widest text-gold/60 mt-1">Total Dev Days</span>
                        </div>
                    </div>

                    <div className="mt-8 flex items-start gap-3 p-4 bg-primary/5 rounded-lg border border-primary/10">
                        <Info className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                        <p className="text-xs leading-relaxed text-muted-foreground italic">
                            "This timeline accounts for building custom ML logic (like the Upsell propensity score and Dynamic Pricing forecasting) and building multiple robust 3rd-party API connections simultaneously."
                        </p>
                    </div>
                </div>

                {/* Timeline Section */}
                <div className="py-8">
                    <Timeline />
                </div>

                {/* Call to Action or Next Steps */}
                <div className="flex justify-center">
                    <div className="glass-card px-8 py-4 border-gold/20 flex items-center gap-4">
                        <div className="h-2 w-2 rounded-full bg-success animate-ping" />
                        <span className="text-sm font-medium text-foreground">Mission Accomplished: All 4 Phases are officially COMPLETED. The AI Revenue Booster is live.</span>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default MilestonesPage;
