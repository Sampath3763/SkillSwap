import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertSwap } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";

export function useSwaps() {
  return useQuery({
    queryKey: [api.swaps.list.path],
    queryFn: async () => {
      const res = await apiFetch(api.swaps.list.path);
      if (!res.ok) throw new Error("Failed to fetch swaps");
      return api.swaps.list.responses[200].parse(await res.json());
    },
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });
}

export function useHelpWantedRequests(status?: "active" | "completed" | "all") {
  return useQuery({
    queryKey: ['help-wanted', status],
    queryFn: async () => {
      const url = status && status !== "all" 
        ? `/api/swaps/help-wanted?status=${status}` 
        : '/api/swaps/help-wanted';
      const res = await apiFetch(url);
      if (!res.ok) throw new Error('Failed to fetch help requests');
      return res.json();
    },
    refetchInterval: 5000,
    refetchOnWindowFocus: true,
  });
}

export function useAcceptCommunityRequest() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (swapId: number) => {
      const res = await apiFetch(`/api/swaps/${swapId}/accept-community`, {
        method: "POST",
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.message || "Failed to accept request");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['help-wanted'] });
      queryClient.invalidateQueries({ queryKey: [api.swaps.list.path] });
      toast({
        title: "Mentorship Accepted! 🎉",
        description: "You have accepted this community request. Video session generated.",
      });
    },
    onError: (err: Error) => {
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
  });
}

export function useCreateSwap() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (swap: InsertSwap) => {
      const res = await apiFetch(api.swaps.create.path, {
        method: "POST",
        body: JSON.stringify(swap),
      });

      if (!res.ok) {
        let errorMsg = "Failed to request swap";
        try {
          const errorData = await res.json();
          if (errorData?.message) errorMsg = errorData.message;
        } catch (_) {}
        throw new Error(errorMsg);
      }
      return api.swaps.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.swaps.list.path] });
      toast({ title: "Request Sent", description: "Skill swap request sent successfully!" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useMarkSwapCompleted() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (swapId: number) => {
      const res = await apiFetch(`/api/swaps/${swapId}/complete`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to mark swap as completed");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.swaps.list.path] });
      
      if (data.status === "completed") {
        toast({ 
          title: "Session Completed!", 
          description: "Both users confirmed completion. Session updated." 
        });
      } else {
        toast({ 
          title: "Marked as Completed", 
          description: "Waiting for other user to confirm completion." 
        });
      }
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useUpdateSwapStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "accepted" | "rejected" | "completed" }) => {
      const url = buildUrl(api.swaps.updateStatus.path, { id });
      const res = await apiFetch(url, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      if (!res.ok) throw new Error("Failed to update swap status");
      return api.swaps.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.swaps.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] });
      
      const messages = {
        accepted: "Swap accepted! You can now join the meeting.",
        rejected: "Swap request rejected.",
        completed: "Swap completed! Credits transferred.",
      };
      
      toast({ title: "Status Updated", description: messages[variables.status] });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}
