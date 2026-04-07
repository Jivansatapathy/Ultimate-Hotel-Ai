import { useState } from "react";
import {
  CalendarDays, BedDouble, Users, Search, ChevronDown, ChevronUp,
  Mail, Phone, CheckCircle2, Clock, ArrowRight, Sparkles, Coffee,
  Car, Wifi, Wine, Utensils, Filter, Hotel,
} from "lucide-react";
import { useBookingsData } from "@/hooks/use-dashboard-data";

const serviceIcons: Record<string, React.ElementType> = {
  Breakfast: Coffee,
  "Airport Transfer": Car,
  "Spa Package": Sparkles,
  "Minibar Premium": Utensils,
  "Room Only": BedDouble,
  "Wifi Premium": Wifi,
  "Late Checkout": Clock,
};

const statusConfig: Record<string, { label: string; color: string; dot: string }> = {
  "checked-in": { label: "Checked In", color: "bg-success/10 text-success", dot: "bg-success" },
  "confirmed": { label: "Arriving Today", color: "bg-gold-light text-foreground", dot: "bg-gold" },
  "upcoming": { label: "Upcoming", color: "bg-primary/10 text-primary", dot: "bg-primary" },
  "checked-out": { label: "Checked Out", color: "bg-muted text-muted-foreground", dot: "bg-muted-foreground" },
};

const BookingsPanel = () => {
  const { data: liveBookings, isLoading } = useBookingsData();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Map backend logic to UI logic
  const allBookings = (liveBookings || []).map(b => ({
    ...b,
    name: b.guestName,
    email: b.guestEmail,
    phone: b.guestPhone || "N/A",
    room: b.roomNumber,
    roomType: b.roomType,
    checkIn: b.displayCheckIn,
    checkOut: b.displayCheckOut,
    totalSpend: `$${b.totalPrice}`,
    segment: b.segment || "Business Traveler",
    status: (b.status || "confirmed").toLowerCase(),
    services: Array.isArray(b.services) ? b.services : ["Room Only"],
    nights: Math.ceil((new Date(b.checkOut).getTime() - new Date(b.checkIn).getTime()) / (1000 * 60 * 60 * 24)) || 1,
    source: b.source || "Excel Import"
  }));

  const statuses = ["all", "checked-in", "confirmed", "upcoming", "checked-out"];

  const filtered = allBookings.filter((b) => {
    const matchSearch = !search || 
      b.name.toLowerCase().includes(search.toLowerCase()) || 
      b.room.includes(search) || 
      b.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const checkedIn = allBookings.filter(b => b.status === "checked-in").length;
  const arrivingToday = allBookings.filter(b => b.status === "confirmed").length;
  const upcoming = allBookings.filter(b => b.status === "upcoming").length;
  const totalRevenue = allBookings.reduce((a, b) => a + parseFloat(String(b.totalSpend).replace(/[^0-9.]/g, "")), 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full border-4 border-gold border-t-transparent h-12 w-12" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Checked In", value: checkedIn, sub: "Currently in-house", icon: Hotel, accent: "text-success" },
          { label: "Arriving Today", value: arrivingToday, sub: "Confirmed arrivals", icon: ArrowRight, accent: "text-gold" },
          { label: "Upcoming Bookings", value: upcoming, sub: "Next 7 days", icon: CalendarDays, accent: "text-primary" },
          { label: "Total Revenue", value: `$${totalRevenue.toLocaleString()}`, sub: "All bookings", icon: Sparkles, accent: "text-success" },
        ].map((s, i) => (
          <div key={i} className="rounded-lg bg-card p-5 shadow-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
              <s.icon className={`h-4 w-4 ${s.accent}`} />
            </div>
            <p className="text-2xl font-heading font-bold text-foreground">{s.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* AI Insight */}
      <div className="rounded-lg gradient-navy p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-5 w-5 text-gold" />
          <h3 className="text-sm font-semibold text-primary-foreground">AI Booking Insights</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { title: `${allBookings.filter(b => b.services.length === 1 && b.services[0] === "Room Only" && b.status !== "checked-out").length} guests with "Room Only"`, desc: "High upsell potential — AI can send breakfast, spa, or upgrade offers automatically" },
            { title: `${allBookings.filter(b => b.loyaltyTier && b.status !== "checked-out").length} loyalty members in-house or upcoming`, desc: "Consider VIP welcome amenities and personalized experiences" },
            { title: `${arrivingToday} arrivals today`, desc: "Send pre-arrival offers now for early check-in, room upgrades, and transfers" },
          ].map((sug, i) => (
            <div key={i} className="rounded-lg bg-sidebar-accent p-4">
              <p className="text-sm font-semibold text-primary-foreground">{sug.title}</p>
              <p className="mt-1 text-xs text-primary-foreground/60">{sug.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Filter */}
      <div className="rounded-lg bg-card p-6 shadow-card">
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div>
            <h2 className="text-lg font-heading font-bold text-foreground">All Bookings</h2>
            <p className="text-sm text-muted-foreground">{allBookings.length} total bookings · Upsell Engine & Campaigns fetch from here</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, room, email..."
                className="pl-9 pr-3 py-2 rounded-lg border border-border bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-ring w-56"
              />
            </div>
          </div>
        </div>

        {/* Status tabs */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {statuses.map((s) => {
            const count = s === "all" ? allBookings.length : allBookings.filter(b => b.status === s).length;
            return (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === s ? "border-gold bg-gold-light text-foreground" : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                {s === "all" ? "All" : statusConfig[s]?.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Booking List */}
        <div className="space-y-2">
          {filtered.map((booking) => {
            const isExpanded = expandedId === booking.id;
            const sc = statusConfig[booking.status];
            return (
              <div key={booking.id} className={`rounded-lg border transition-all ${isExpanded ? "border-gold/40 shadow-card-hover" : "border-border"}`}>
                <button
                  onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                  className="flex w-full items-center justify-between p-3.5 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full gradient-navy flex items-center justify-center text-xs font-bold text-primary-foreground">
                      {booking.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-foreground">{booking.name}</p>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${sc.color}`}>
                          <div className={`h-1.5 w-1.5 rounded-full ${sc.dot}`} />
                          {sc.label}
                        </span>
                        {booking.loyaltyTier && (
                          <span className="rounded-full bg-gold-light px-2 py-0.5 text-[10px] font-bold text-foreground">{booking.loyaltyTier}</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Room {booking.room} · {booking.roomType} · {booking.checkIn} → {booking.checkOut} · {booking.nights}N
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden sm:flex gap-1">
                      {booking.services.slice(0, 3).map(s => {
                        const Icon = serviceIcons[s] || BedDouble;
                        return <span key={s} className="rounded-full bg-muted p-1" title={s}><Icon className="h-3 w-3 text-muted-foreground" /></span>;
                      })}
                      {booking.services.length > 3 && <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">+{booking.services.length - 3}</span>}
                    </div>
                    <span className="text-sm font-semibold text-foreground">{booking.totalSpend}</span>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-border px-4 pb-4 pt-3 animate-fade-in">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">{booking.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">{booking.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">{booking.segment}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">Source: {booking.source}</span>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 mb-4">
                      <div className="rounded-lg bg-muted/50 p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Stay Details</p>
                        <p className="text-sm font-semibold text-foreground">{booking.checkIn} → {booking.checkOut}</p>
                        <p className="text-xs text-muted-foreground">{booking.nights} night{booking.nights > 1 ? "s" : ""} · Room {booking.room}</p>
                      </div>
                      <div className="rounded-lg bg-muted/50 p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Services</p>
                        <div className="flex flex-wrap gap-1">
                          {booking.services.map(s => (
                            <span key={s} className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-foreground">{s}</span>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-lg bg-muted/50 p-3">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Revenue</p>
                        <p className="text-lg font-bold text-success">{booking.totalSpend}</p>
                        {booking.loyaltyTier && <p className="text-xs text-muted-foreground">{booking.loyaltyTier} member</p>}
                      </div>
                    </div>

                    {/* Upsell opportunities */}
                    {booking.status !== "checked-out" && (
                      <div className="rounded-lg border border-gold/30 bg-gold-light p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="h-4 w-4 text-gold" />
                          <span className="text-xs font-semibold text-foreground">AI Upsell Opportunities</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {!booking.services.includes("Breakfast") && (
                            <span className="rounded-full border border-gold/30 bg-card px-2.5 py-1 text-xs font-medium text-foreground">☕ Breakfast — 88% match</span>
                          )}
                          {!booking.services.includes("Spa Package") && booking.segment === "Leisure / Luxury" && (
                            <span className="rounded-full border border-gold/30 bg-card px-2.5 py-1 text-xs font-medium text-foreground">✨ Spa Package — 78% match</span>
                          )}
                          {(booking.roomType === "Standard King" || booking.roomType === "Standard Double" || booking.roomType === "Twin Room") && (
                            <span className="rounded-full border border-gold/30 bg-card px-2.5 py-1 text-xs font-medium text-foreground">⬆️ Room Upgrade — 82% match</span>
                          )}
                          {!booking.services.includes("Airport Transfer") && (booking.segment === "Business Traveler" || booking.segment === "Corporate") && (
                            <span className="rounded-full border border-gold/30 bg-card px-2.5 py-1 text-xs font-medium text-foreground">🚗 Airport Transfer — 74% match</span>
                          )}
                          {booking.services.length === 1 && booking.services[0] === "Room Only" && (
                            <span className="rounded-full border border-success/30 bg-success/5 px-2.5 py-1 text-xs font-semibold text-success">🎯 High potential — no add-ons yet</span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-8">
            <Search className="mx-auto h-8 w-8 text-muted-foreground/40 mb-2" />
            <p className="text-sm text-muted-foreground">No bookings match your search</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingsPanel;
