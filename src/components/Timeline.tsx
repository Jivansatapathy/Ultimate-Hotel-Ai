import { CheckCircle2, Clock, Calendar, ArrowRight } from "lucide-react";

interface MilestoneItem {
    phase: string;
    title: string;
    weeks: string;
    status: "done" | "in-progress" | "upcoming";
    tasks: string[];
}

const milestones: MilestoneItem[] = [
    {
        phase: "Phase 1",
        title: "Foundation & Data Pipelines",
        weeks: "Weeks 1-2",
        status: "done",
        tasks: ["Server & DB Setup", "PMS Integration", "Review Aggregator", "Competitor Scraper", "Event Data API"],
    },
    {
        phase: "Phase 2",
        title: "Core AI Agent & LLM Features",
        weeks: "Weeks 3-4",
        status: "done",
        tasks: ["LLM Framework", "AI Concierge", "Upsell Engine", "Sentiment Analysis"],
    },
    {
        phase: "Phase 3",
        title: "Advanced Analytics & Rules Engines",
        weeks: "Weeks 5-6",
        status: "done",
        tasks: ["Dynamic Pricing", "Competitor Monitor", "Missed Revenue Engine"],
    },
    {
        phase: "Phase 4",
        title: "Frontend UI Polish & Deployment",
        weeks: "Weeks 7-8",
        status: "done",
        tasks: ["React Query Integration", "UI Refinement", "QA Testing", "Production Deployment"],
    },
];

const Timeline = () => {
    return (
        <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-gold/20 before:via-gold/50 before:to-gold/20">
            {milestones.map((milestone, index) => (
                <div
                    key={index}
                    className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-both`}
                    style={{ animationDelay: `${index * 150}ms` }}
                >
                    {/* Dot */}
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full border border-gold/30 bg-background shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 ${milestone.status === "in-progress" ? "ring-4 ring-gold/20 animate-pulse bg-gold/10" : ""
                        }`}>
                        {milestone.status === "done" ? (
                            <CheckCircle2 className="w-5 h-5 text-success" />
                        ) : milestone.status === "in-progress" ? (
                            <Clock className="w-5 h-5 text-gold" />
                        ) : (
                            <Calendar className="w-5 h-5 text-muted-foreground" />
                        )}
                    </div>

                    {/* Card */}
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass-card p-6 border border-gold/10 hover:border-gold/30 transition-all duration-300">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold uppercase tracking-widest text-gold/60">{milestone.phase}</span>
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-gold/5 text-gold/80 border border-gold/10">{milestone.weeks}</span>
                        </div>
                        <h3 className="text-lg font-bold text-foreground mb-3">{milestone.title}</h3>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                            {milestone.tasks.map((task, i) => (
                                <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <ArrowRight className="w-3 h-3 text-gold/40" />
                                    {task}
                                </li>
                            ))}
                        </ul>

                        {milestone.status === "in-progress" && (
                            <div className="mt-6">
                                <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter text-gold mb-1.5">
                                    <span>Current Progress</span>
                                    <span>15%</span>
                                </div>
                                <div className="h-1.5 w-full bg-gold/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-gold w-[15%] rounded-full shadow-[0_0_10px_rgba(212,175,55,0.5)]" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Timeline;
