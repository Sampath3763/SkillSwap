import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { LayoutShell } from "@/components/layout-shell";
import { Loader2 } from "lucide-react";

import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import Explore from "@/pages/explore";
import CommunityPage from "@/pages/community";
import MySkills from "@/pages/my-skills";
import SkillRequestsPage from "@/pages/requests";
import Swaps from "@/pages/swaps";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

import { OnboardingModal } from "@/components/onboarding-modal";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading, isSignedIn, needsOnboarding } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground font-medium">Loading your SkillSwap profile...</p>
        </div>
      </div>
    );
  }

  if (!user && !isSignedIn) return <Redirect to="/auth" />;

  // Render onboarding in a dedicated, clean, non-glitching view if profile is incomplete
  if (needsOnboarding) {
    return <OnboardingModal />;
  }

  return (
    <LayoutShell>
      <Component />
    </LayoutShell>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />

      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/explore">
        <ProtectedRoute component={Explore} />
      </Route>
      <Route path="/community">
        <ProtectedRoute component={CommunityPage} />
      </Route>
      <Route path="/my-skills">
        <ProtectedRoute component={MySkills} />
      </Route>
      <Route path="/requests">
        <ProtectedRoute component={SkillRequestsPage} />
      </Route>
      <Route path="/swaps">
        <ProtectedRoute component={Swaps} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={Profile} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
