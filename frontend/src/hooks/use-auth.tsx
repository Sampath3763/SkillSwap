import React, { createContext, useContext, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser, useClerk } from "@clerk/react";
import { api, type LoginRequest, type RegisterRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { setClerkUserId, apiFetch } from "@/lib/api";

export interface User {
  id: number;
  clerkId?: string;
  email?: string;
  username: string;
  name: string;
  location: string;
  availability: string;
  bio: string | null;
  credits: number;
  rating: number;
  createdAt: Date | string | null;
}

export interface OnboardingData {
  name: string;
  location: string;
  availability: "online" | "offline" | "both";
  bio?: string;
}

export interface OnboardingProfile {
  name?: string;
  username?: string;
  email?: string;
}

/**
 * Intelligently extracts a friendly full name from an email address
 * e.g. "alex.rivera99@gmail.com" -> "Alex Rivera"
 * e.g. "sampath_kumar@yahoo.com" -> "Sampath Kumar"
 */
export function extractNameFromEmail(email?: string | null): string {
  if (!email) return "";
  const localPart = email.split("@")[0] || "";
  // Strip numbers and replace separators with space
  const words = localPart
    .replace(/[._\-+0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    const fallback = localPart.replace(/[^a-zA-Z]/g, " ").trim();
    return fallback ? fallback.charAt(0).toUpperCase() + fallback.slice(1) : localPart;
  }

  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

interface AuthContextType {
  user: User | null | undefined;
  clerkUser: any;
  isSignedIn: boolean | undefined;
  isLoading: boolean;
  needsOnboarding: boolean;
  onboardingProfile: OnboardingProfile | null;
  completeOnboarding: (details: OnboardingData) => void;
  isOnboarding: boolean;
  login: (credentials: LoginRequest) => void;
  register: (data: RegisterRequest) => void;
  logout: () => void;
  isLoggingIn: boolean;
  isRegistering: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user: clerkUser, isLoaded: isClerkLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();

  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [onboardingProfile, setOnboardingProfile] = useState<OnboardingProfile | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Sync Clerk User with MongoDB Backend (Single instance in AuthProvider)
  useEffect(() => {
    if (!isClerkLoaded) return;

    if (isSignedIn && clerkUser) {
      setClerkUserId(clerkUser.id);
      setIsSyncing(true);

      const email = clerkUser.primaryEmailAddress?.emailAddress;
      const extractedName = extractNameFromEmail(email);

      // Name resolution priority: Clerk full name -> first/last name -> email extracted name -> username
      const name =
        clerkUser.fullName ||
        (clerkUser.firstName ? `${clerkUser.firstName} ${clerkUser.lastName || ""}`.trim() : "") ||
        extractedName ||
        clerkUser.username ||
        "SkillSwapper";

      const username = clerkUser.username || email?.split("@")[0] || "user";

      apiFetch("/api/user/sync", {
        method: "POST",
        body: JSON.stringify({
          clerkId: clerkUser.id,
          email,
          name,
          username,
          imageUrl: clerkUser.imageUrl,
        }),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error("Sync failed");
          return res.json();
        })
        .then((data) => {
          if (data.needsOnboarding) {
            setNeedsOnboarding(true);
            setOnboardingProfile({
              name,
              username,
              email,
            });
            if (data.user) {
              queryClient.setQueryData([api.auth.me.path], data.user);
            }
          } else if (data.user) {
            setNeedsOnboarding(false);
            queryClient.setQueryData([api.auth.me.path], data.user);
          }
        })
        .catch((err) => {
          console.error("Clerk user sync error:", err);
        })
        .finally(() => {
          setIsSyncing(false);
        });
    } else {
      setClerkUserId(null);
      setNeedsOnboarding(false);
      setOnboardingProfile(null);
      setIsSyncing(false);
    }
  }, [isClerkLoaded, isSignedIn, clerkUser?.id]);

  // Main User Query using apiFetch with authentication headers
  const userQuery = useQuery({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const res = await apiFetch(api.auth.me.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch user");
      return (await res.json()) as User;
    },
    retry: false,
  });

  // Onboarding Mutation for new users
  const onboardingMutation = useMutation({
    mutationFn: async (details: OnboardingData) => {
      if (!clerkUser) throw new Error("Clerk user not found");

      const email = clerkUser.primaryEmailAddress?.emailAddress;
      const res = await apiFetch("/api/user/onboarding", {
        method: "POST",
        body: JSON.stringify({
          clerkId: clerkUser.id,
          name: details.name,
          location: details.location,
          availability: details.availability,
          bio: details.bio,
          email,
          username: clerkUser.username || email?.split("@")[0],
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to complete profile");
      }

      const data = await res.json();
      return data.user as User;
    },
    onSuccess: (savedUser) => {
      setNeedsOnboarding(false);
      queryClient.setQueryData([api.auth.me.path], savedUser);
      toast({
        title: "Welcome to SkillSwap! 🎉",
        description: "Your profile is set up and you've been awarded 5 Skill Credits!",
      });
    },
    onError: (err: Error) => {
      toast({
        title: "Setup Failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  // Direct login (e.g. for demo users)
  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const res = await apiFetch(api.auth.login.path, {
        method: "POST",
        body: JSON.stringify(credentials),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid username or password");
        throw new Error("Login failed");
      }
      return (await res.json()) as User;
    },
    onSuccess: (user) => {
      queryClient.setQueryData([api.auth.me.path], user);
      toast({ title: "Welcome back!", description: `Logged in as ${user.username}` });
    },
    onError: (error) => {
      toast({ title: "Login Failed", description: error.message, variant: "destructive" });
    },
  });

  // Direct register
  const registerMutation = useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const res = await apiFetch(api.auth.register.path, {
        method: "POST",
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Registration failed");
      }
      return (await res.json()) as User;
    },
    onSuccess: (user) => {
      queryClient.setQueryData([api.auth.me.path], user);
      toast({ title: "Account Created", description: "Welcome to SkillSwap!" });
    },
    onError: (error) => {
      toast({ title: "Registration Failed", description: error.message, variant: "destructive" });
    },
  });

  // Logout
  const logoutMutation = useMutation({
    mutationFn: async () => {
      setClerkUserId(null);
      if (isSignedIn) {
        await signOut();
      }
      await apiFetch(api.auth.logout.path, { method: "POST", credentials: "include" });
    },
    onSuccess: () => {
      queryClient.setQueryData([api.auth.me.path], null);
      queryClient.clear();
      setNeedsOnboarding(false);
      setOnboardingProfile(null);
      toast({ title: "Logged out", description: "See you soon!" });
    },
  });

  const value: AuthContextType = {
    user: userQuery.data,
    clerkUser,
    isSignedIn,
    isLoading: userQuery.isLoading || (!isClerkLoaded && !userQuery.data) || isSyncing,
    needsOnboarding,
    onboardingProfile,
    completeOnboarding: onboardingMutation.mutate,
    isOnboarding: onboardingMutation.isPending,
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout: logoutMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

