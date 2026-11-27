import { useState, useEffect } from "react";
import { useAuth, type OnboardingData } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, MapPin, Globe, User as UserIcon, CheckCircle2 } from "lucide-react";

export function OnboardingModal() {
  const { onboardingProfile, completeOnboarding, isOnboarding } = useAuth();

  const [formData, setFormData] = useState<OnboardingData>({
    name: onboardingProfile?.name || "",
    location: "",
    availability: "both",
    bio: "",
  });

  // Automatically sync extracted name and details as soon as email/Clerk profile is loaded
  useEffect(() => {
    if (onboardingProfile?.name && !formData.name) {
      setFormData((prev) => ({
        ...prev,
        name: onboardingProfile.name || prev.name,
      }));
    }
  }, [onboardingProfile?.name]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.location.trim()) return;
    completeOnboarding(formData);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background/95 backdrop-blur-md p-4 sm:p-6 transition-all duration-300">
      <div className="w-full max-w-lg">
        {/* Brand header */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <img src="/logo.png" alt="SkillSwap" className="h-9 w-9 object-contain" />
          <span className="text-2xl font-display font-bold text-foreground tracking-tight">
            SkillSwap
          </span>
        </div>

        <Card className="w-full shadow-2xl border-primary/20 bg-card text-card-foreground">
          <CardHeader className="text-center pb-3">
            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2 shadow-sm">
              <Sparkles className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl font-display font-bold">
              Complete Your Persona Profile
            </CardTitle>
            <CardDescription className="text-sm">
              Tell the community a little about yourself to start swapping skills. You'll receive{" "}
              <span className="font-semibold text-primary">5 Skill Credits</span> on completion!
            </CardDescription>

            {onboardingProfile?.email && (
              <div className="mt-3 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-full bg-primary/5 border border-primary/15 text-xs text-primary font-medium">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                <span>Extracted details from: <strong className="font-semibold">{onboardingProfile.email}</strong></span>
              </div>
            )}
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="flex items-center gap-1.5 text-sm font-medium">
                  <UserIcon className="h-4 w-4 text-muted-foreground" />
                  Full Name
                </Label>
                <Input
                  id="name"
                  placeholder="e.g. Alex Rivera"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="bg-background"
                />
                <p className="text-[11px] text-muted-foreground">
                  Auto-formatted from your email account. You can adjust it here anytime.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="location" className="flex items-center gap-1.5 text-sm font-medium">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  City / Location
                </Label>
                <Input
                  id="location"
                  placeholder="e.g. San Francisco, CA or London, UK"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="availability" className="flex items-center gap-1.5 text-sm font-medium">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  Preferred Swap Mode
                </Label>
                <Select
                  value={formData.availability}
                  onValueChange={(val: "online" | "offline" | "both") =>
                    setFormData({ ...formData, availability: val })
                  }
                >
                  <SelectTrigger id="availability" className="bg-background">
                    <SelectValue placeholder="Select availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online only (Video sessions)</SelectItem>
                    <SelectItem value="offline">In-person / Offline</SelectItem>
                    <SelectItem value="both">Both (Online and In-person)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bio" className="text-sm font-medium">
                  Bio & Background (Optional)
                </Label>
                <Textarea
                  id="bio"
                  placeholder="Share what skills you want to trade or learn (e.g. 'Software engineer looking to learn acoustic guitar')..."
                  rows={3}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="bg-background resize-none"
                />
              </div>

              <Button
                type="submit"
                className="w-full mt-4 text-base font-semibold py-5 transition-all shadow-md"
                disabled={isOnboarding || !formData.name.trim() || !formData.location.trim()}
              >
                {isOnboarding ? "Creating your persona..." : "Start Swapping (+5 Credits)"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
