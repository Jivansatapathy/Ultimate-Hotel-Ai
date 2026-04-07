import { ReactNode } from "react";
import {
  Hotel,
  Bell,
  Search,
  LayoutDashboard,
  Sparkles,
  ShoppingBag,
  MapPin,
  Building,
  BarChart3,
  MessageCircle,
  FileWarning,
  Users,
  TrendingUp,
  Heart,
  Eye,
  Star,
  Megaphone,
  CalendarDays,
  Settings,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut } from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/", group: "Overview" },
  { icon: CalendarDays, label: "Bookings", path: "/bookings", group: "Overview" },
  { icon: Users, label: "Guest Import", path: "/guests", group: "Overview" },
  { icon: TrendingUp, label: "Revenue Forecast", path: "/forecast", group: "Overview" },
  { icon: Sparkles, label: "Upsell Engine", path: "/upsell", group: "Revenue" },
  { icon: ShoppingBag, label: "Ancillary", path: "/ancillary", group: "Revenue" },
  { icon: MapPin, label: "Experiences", path: "/experiences", group: "Revenue" },
  { icon: Building, label: "Spaces", path: "/spaces", group: "Revenue" },
  { icon: BarChart3, label: "Pricing", path: "/pricing", group: "Intelligence" },
  { icon: Eye, label: "Competitors", path: "/competitors", group: "Intelligence" },
  { icon: Star, label: "Reviews AI", path: "/reviews", group: "Intelligence" },
  { icon: Heart, label: "Guest Loyalty", path: "/loyalty", group: "Engagement" },
  { icon: Megaphone, label: "Campaigns", path: "/campaigns", group: "Engagement" },
  { icon: MessageCircle, label: "Concierge", path: "/concierge", group: "Engagement" },
  { icon: FileWarning, label: "Missed Revenue", path: "/missed-revenue", group: "Engagement" },
  { icon: Settings, label: "Property Config", path: "/property", group: "Management" },
];

const groups = ["Overview", "Revenue", "Intelligence", "Engagement", "Management"];

interface DashboardLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

const DashboardLayout = ({ children, title, subtitle }: DashboardLayoutProps) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="sticky top-0 flex h-screen w-64 flex-col gradient-navy shrink-0">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-border">
          <div className="rounded-lg gradient-gold p-2">
            <Hotel className="h-5 w-5 text-accent-foreground" />
          </div>
          <div>
            <h1 className="text-base font-heading font-bold text-primary-foreground">Hotel Revenue</h1>
            <p className="text-xs text-sidebar-foreground/60">AI Platform</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-4 overflow-y-auto">
          {groups.map((group) => (
            <div key={group}>
              <p className="px-3 mb-1 text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/40">{group}</p>
              <div className="space-y-0.5">
                {navItems.filter((item) => item.group === group).map((item) => {
                  const active = location.pathname === item.path;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                        }`}
                      activeClassName=""
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                      {active && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-gold" />}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mx-3 mb-4 rounded-lg bg-sidebar-accent p-4">
          <p className="text-xs font-semibold text-sidebar-accent-foreground">AI Status</p>
          <div className="mt-1 flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs text-sidebar-foreground/70">Active & Learning</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background/80 backdrop-blur-md px-8 py-4">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">{title}</h1>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="Search..."
                className="rounded-lg border border-border bg-card pl-9 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring w-48"
              />
            </div>
            <button className="relative rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="h-5 w-5" />
              <div className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-destructive border-2 border-background" />
            </button>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 ring-offset-background transition-colors hover:bg-muted/50">
              <div className="h-7 w-7 rounded-full gradient-gold flex items-center justify-center text-xs font-bold text-accent-foreground">
                {user?.name?.[0] || user?.email?.[0] || 'U'}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-foreground leading-tight">{user?.name || 'User'}</span>
                <span className="text-[10px] text-muted-foreground leading-tight">{user?.role}</span>
              </div>
            </div>
            <button 
              onClick={logout}
              className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-destructive transition-colors group"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
