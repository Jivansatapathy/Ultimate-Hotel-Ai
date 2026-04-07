import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { TrendingUp, Calendar, Target, DollarSign } from "lucide-react";

const monthlyData = [
  { month: "Oct", actual: 18200, forecast: null },
  { month: "Nov", actual: 21400, forecast: null },
  { month: "Dec", actual: 28900, forecast: null },
  { month: "Jan", actual: 24100, forecast: null },
  { month: "Feb", actual: 26800, forecast: null },
  { month: "Mar", actual: 31500, forecast: null },
  { month: "Apr", actual: null, forecast: 34200 },
  { month: "May", actual: null, forecast: 38900 },
  { month: "Jun", actual: null, forecast: 42100 },
];

const weeklyBreakdown = [
  { week: "W1 Apr", upsells: 3200, ancillary: 1800, experiences: 1400, spaces: 900 },
  { week: "W2 Apr", upsells: 3800, ancillary: 2100, experiences: 1600, spaces: 1100 },
  { week: "W3 Apr", upsells: 4100, ancillary: 2400, experiences: 1900, spaces: 1300 },
  { week: "W4 Apr", upsells: 4500, ancillary: 2600, experiences: 2200, spaces: 1500 },
];

const occupancyForecast = [
  { day: "Mon", occupancy: 62, rate: 129 },
  { day: "Tue", occupancy: 71, rate: 139 },
  { day: "Wed", occupancy: 78, rate: 149 },
  { day: "Thu", occupancy: 85, rate: 159 },
  { day: "Fri", occupancy: 94, rate: 189 },
  { day: "Sat", occupancy: 98, rate: 219 },
  { day: "Sun", occupancy: 72, rate: 139 },
];

const RevenueForecast = () => {
  return (
    <div className="space-y-6">
      {/* Forecast KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "30-Day Forecast", value: "$34,200", change: "+8.6%", icon: Calendar },
          { label: "60-Day Forecast", value: "$73,100", change: "+14.2%", icon: TrendingUp },
          { label: "90-Day Forecast", value: "$115,200", change: "+18.7%", icon: Target },
          { label: "Avg. Daily Revenue", value: "$1,140", change: "+$190 vs last Q", icon: DollarSign },
        ].map((kpi, i) => (
          <div key={i} className="rounded-lg bg-card p-5 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">{kpi.label}</span>
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-2xl font-heading font-bold text-foreground">{kpi.value}</p>
            <p className="mt-1 text-xs font-semibold text-success">{kpi.change}</p>
          </div>
        ))}
      </div>

      {/* Revenue Trend + Forecast */}
      <div className="rounded-lg bg-card p-6 shadow-card">
        <h2 className="text-lg font-heading font-bold text-foreground mb-1">Revenue Trend & Forecast</h2>
        <p className="text-sm text-muted-foreground mb-5">Actual vs AI-predicted revenue (next 3 months)</p>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} />
            <YAxis tick={{ fontSize: 12, fill: "hsl(220 10% 46%)" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, ""]} />
            <Legend />
            <Area type="monotone" dataKey="actual" stroke="hsl(222 60% 18%)" fill="hsl(222 60% 18% / 0.15)" strokeWidth={2} name="Actual Revenue" />
            <Area type="monotone" dataKey="forecast" stroke="hsl(42 100% 50%)" fill="hsl(42 100% 50% / 0.15)" strokeWidth={2} strokeDasharray="6 3" name="AI Forecast" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue by Category */}
        <div className="rounded-lg bg-card p-6 shadow-card">
          <h2 className="text-lg font-heading font-bold text-foreground mb-1">Revenue by Category</h2>
          <p className="text-sm text-muted-foreground mb-5">Weekly breakdown by revenue stream</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weeklyBreakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: "hsl(220 10% 46%)" }} />
              <YAxis tick={{ fontSize: 11, fill: "hsl(220 10% 46%)" }} tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`} />
              <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, ""]} />
              <Legend />
              <Bar dataKey="upsells" stackId="a" fill="hsl(222 60% 18%)" name="Upsells" radius={[0, 0, 0, 0]} />
              <Bar dataKey="ancillary" stackId="a" fill="hsl(42 100% 50%)" name="Ancillary" />
              <Bar dataKey="experiences" stackId="a" fill="hsl(152 60% 42%)" name="Experiences" />
              <Bar dataKey="spaces" stackId="a" fill="hsl(220 10% 72%)" name="Spaces" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Occupancy & Rate Forecast */}
        <div className="rounded-lg bg-card p-6 shadow-card">
          <h2 className="text-lg font-heading font-bold text-foreground mb-1">Next Week Occupancy & Rate</h2>
          <p className="text-sm text-muted-foreground mb-5">AI-optimized dynamic rates per day</p>
          <div className="space-y-2">
            {occupancyForecast.map((day) => (
              <div key={day.day} className="flex items-center gap-3">
                <span className="w-10 text-sm font-medium text-foreground">{day.day}</span>
                <div className="flex-1 h-6 rounded-full bg-muted overflow-hidden relative">
                  <div
                    className={`h-full rounded-full transition-all ${day.occupancy > 90 ? "bg-destructive/80" : day.occupancy > 75 ? "gradient-gold" : "bg-primary/60"}`}
                    style={{ width: `${day.occupancy}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-foreground">
                    {day.occupancy}%
                  </span>
                </div>
                <span className="w-14 text-right text-sm font-bold text-foreground">${day.rate}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg gradient-navy p-3">
            <p className="text-xs text-primary-foreground/70">💡 AI Insight</p>
            <p className="text-sm text-primary-foreground">Friday–Saturday surge predicted. Raise rates by 22% to maximize RevPAR.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueForecast;
