import { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import UpsellPage from "./pages/UpsellPage";
import AncillaryPage from "./pages/AncillaryPage";
import ExperiencesPage from "./pages/ExperiencesPage";
import SpacesPage from "./pages/SpacesPage";
import PricingPage from "./pages/PricingPage";
import ConciergePage from "./pages/ConciergePage";
import MissedRevenuePage from "./pages/MissedRevenuePage";
import GuestsPage from "./pages/GuestsPage";
import BookingsPage from "./pages/BookingsPage";
import ForecastPage from "./pages/ForecastPage";
import LoyaltyPage from "./pages/LoyaltyPage";
import CompetitorsPage from "./pages/CompetitorsPage";
import ReviewsPage from "./pages/ReviewsPage";
import CampaignsPage from "./pages/CampaignsPage";
import LoginPage from "./pages/LoginPage";
import PropertyPage from "./pages/PropertyPage";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <div className="min-h-screen pb-12"> {/* Added padding for the sticky footer */}
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
                <Route path="/guests" element={<ProtectedRoute><GuestsPage /></ProtectedRoute>} />
                <Route path="/bookings" element={<ProtectedRoute><BookingsPage /></ProtectedRoute>} />
                <Route path="/forecast" element={<ProtectedRoute><ForecastPage /></ProtectedRoute>} />
                <Route path="/upsell" element={<ProtectedRoute><UpsellPage /></ProtectedRoute>} />
                <Route path="/ancillary" element={<ProtectedRoute><AncillaryPage /></ProtectedRoute>} />
                <Route path="/experiences" element={<ProtectedRoute><ExperiencesPage /></ProtectedRoute>} />
                <Route path="/spaces" element={<ProtectedRoute><SpacesPage /></ProtectedRoute>} />
                <Route path="/pricing" element={<ProtectedRoute><PricingPage /></ProtectedRoute>} />
                <Route path="/competitors" element={<ProtectedRoute><CompetitorsPage /></ProtectedRoute>} />
                <Route path="/reviews" element={<ProtectedRoute><ReviewsPage /></ProtectedRoute>} />
                <Route path="/loyalty" element={<ProtectedRoute><LoyaltyPage /></ProtectedRoute>} />
                <Route path="/campaigns" element={<ProtectedRoute><CampaignsPage /></ProtectedRoute>} />
                <Route path="/concierge" element={<ProtectedRoute><ConciergePage /></ProtectedRoute>} />
                <Route path="/missed-revenue" element={<ProtectedRoute><MissedRevenuePage /></ProtectedRoute>} />
                <Route path="/property" element={<ProtectedRoute><PropertyPage /></ProtectedRoute>} />
                <Route path="*" element={<NotFound />} />
              </Routes>

              {/* ── Global Persistent Bottom Operating Strip ── */}
              <div className="fixed bottom-0 left-0 right-0 z-50 overflow-hidden">
                <div className="absolute inset-0 bg-navy/90 backdrop-blur-md border-t border-gold/30 shadow-[0_-4px_20px_rgba(0,0,0,0.4)]" />
                <div className="relative flex items-center justify-between px-6 py-2 content-center mx-auto max-w-[1600px]">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                       <Sparkles className="h-4 w-4 text-gold" />
                       <span className="text-[11px] font-black text-white/90 uppercase tracking-[0.15em]">Hotel Revenue AI</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest leading-none mb-0.5">Operating Date</span>
                      <span className="text-[11px] font-bold text-white leading-none">
                        {currentTime.toLocaleString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    <div className="h-8 w-[1px] bg-white/10" />
                    <div className="flex flex-col items-end">
                      <span className="text-[9px] font-bold text-gold uppercase tracking-[0.2em] leading-none mb-0.5">Live Master Time</span>
                      <span className="text-xl font-mono font-black text-white leading-none tracking-tighter">
                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
