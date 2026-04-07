import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const usePricingData = () => {
    return useQuery({
        queryKey: ["pricing-recommendations"],
        queryFn: api.getPricingRecommendations,
    });
};

export const useCompetitorData = () => {
    return useQuery({
        queryKey: ["competitor-analysis"],
        queryFn: api.getCompetitorAnalysis,
    });
};

export const useGuestsData = () => {
    return useQuery({
        queryKey: ["guests"],
        queryFn: api.getGuests,
    });
};

export const useBookingsData = () => {
    return useQuery({
        queryKey: ["bookings"],
        queryFn: api.getBookings,
    });
};

export const useMissedRevenueData = () => {
    return useQuery({
        queryKey: ["missed-revenue"],
        queryFn: api.getMissedRevenue,
    });
};

export const useClearGuestsMutation = () => {
    return useMutation({
        mutationFn: api.clearAllGuests,
    });
};

export const useManagerChatMutation = () => {
    return useMutation({
        mutationFn: (query: string) => api.managerChat(query),
    });
};

export const useConciergeMutation = () => {
    return useMutation({
        mutationFn: ({ guestId, query }: { guestId: string; query: string }) => 
            api.getConciergeResonse(guestId, query),
    });
};

export const useUpsellMutation = () => {
    return useMutation({
        mutationFn: (bookingId: string) => api.getUpsellOffer(bookingId),
    });
};
