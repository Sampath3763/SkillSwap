import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertSkill } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { apiFetch } from "@/lib/api";

export function useSkills(params?: { userId?: number; type?: "OFFERED" | "WANTED"; search?: string; excludeCompletedFor?: number }) {
  return useQuery({
    queryKey: [api.skills.list.path, params],
    queryFn: async () => {
      const url = new URL(api.skills.list.path, window.location.origin);
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          if (value !== undefined) url.searchParams.append(key, String(value));
        });
      }
      
      const res = await apiFetch(url.pathname + url.search);
      if (!res.ok) throw new Error("Failed to fetch skills");
      return api.skills.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateSkill() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (skill: InsertSkill) => {
      const res = await apiFetch(api.skills.create.path, {
        method: "POST",
        body: JSON.stringify(skill),
      });

      if (!res.ok) {
        let errorMsg = "Failed to create skill";
        try {
          const errorData = await res.json();
          if (errorData?.message) errorMsg = errorData.message;
        } catch (_) {}
        throw new Error(errorMsg);
      }
      return api.skills.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.skills.list.path] });
      const actionText = data.type === "WANTED" ? "Skill Request Added" : "Skill Offered Added";
      const descText =
        data.type === "WANTED"
          ? "Your skill request has been added to your wishlist."
          : "Your offered skill has been published to the community.";
      toast({ title: actionText, description: descText });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}

export function useDeleteSkill() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.skills.delete.path, { id });
      const res = await apiFetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete skill");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.skills.list.path] });
      toast({ title: "Skill Deleted", description: "The skill has been removed." });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });
}
