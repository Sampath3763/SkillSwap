import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useHelpWantedRequests, useAcceptCommunityRequest, useMarkSwapCompleted } from "@/hooks/use-swaps";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  ArrowLeft, 
  Mail, 
  MapPin, 
  Calendar, 
  Clock, 
  Video, 
  CheckCircle2, 
  Copy, 
  Check, 
  ExternalLink,
  Sparkles,
  User as UserIcon
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function CommunityPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Toggle condition: "active" | "completed" (matches wireframe top right selector)
  const [condition, setCondition] = useState<"active" | "completed">("active");
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const { data: allRequests, isLoading } = useHelpWantedRequests(condition);
  const acceptRequest = useAcceptCommunityRequest();
  const markCompleted = useMarkSwapCompleted();

  const requests = allRequests || [];
  const selectedRequest = requests.find((r: any) => r.id === selectedRequestId);

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    toast({ title: "Email copied", description: `${email} copied to clipboard.` });
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  // If a user clicks View Request / View Details, render the full Detail View with Back navigation
  if (selectedRequest) {
    const isCompleted = selectedRequest.status === "completed";
    const isActive = selectedRequest.status === "accepted";

    const initiator = selectedRequest.initiator;
    const receiver = selectedRequest.receiver;
    const wantSkill = selectedRequest.wantSkill;

    const initiatorEmail = initiator?.email || `${initiator?.username || "learner"}@skillswap.com`;
    const receiverEmail = receiver?.email || (receiver ? `${receiver?.username || "mentor"}@skillswap.com` : null);

    const isParticipant = user?.id === initiator?.id || user?.id === receiver?.id;
    const isInitiator = user?.id === initiator?.id;
    const currentUserCompleted = isInitiator 
      ? selectedRequest.completedByInitiator 
      : selectedRequest.completedByReceiver;

    return (
      <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-300">
        {/* Back navigation option */}
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <Button 
            variant="ghost" 
            className="gap-2 text-muted-foreground hover:text-foreground font-medium pl-0"
            onClick={() => setSelectedRequestId(null)}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Community Requests
          </Button>

          <Badge variant={isCompleted ? "outline" : "default"} className={
            isCompleted 
              ? "bg-emerald-500/10 text-emerald-600 border-emerald-300 dark:border-emerald-700" 
              : isActive 
                ? "bg-blue-600 text-white" 
                : "bg-amber-500 text-white"
          }>
            {isCompleted ? "✓ Completed Session" : isActive ? "Active 1-on-1 Session" : "Open Community Request"}
          </Badge>
        </div>

        {/* Request Overview Header */}
        <Card className="border-border shadow-sm">
          <CardHeader className="p-6 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase font-bold tracking-wider text-primary">Community Mentorship Request #{selectedRequest.id}</p>
                <h2 className="text-2xl font-bold font-display text-foreground mt-1">
                  {wantSkill?.name || selectedRequest.title || "Skill Mentorship"}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs capitalize">
                  {wantSkill?.level || "Beginner"} Level
                </Badge>
                <Badge variant="secondary" className="text-xs capitalize">
                  {wantSkill?.mode || "Online"} Mode
                </Badge>
              </div>
            </div>
            <CardDescription className="text-sm mt-2 text-foreground/80">
              {selectedRequest.description || selectedRequest.details || `1-on-1 skill mentorship session focused on learning and exchanging practical experience in ${wantSkill?.name || "the topic"}.`}
            </CardDescription>
          </CardHeader>
        </Card>

        {/* 2-Column Participant Profile Cards: Who Raised & Who Accepted */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Who Raised the Request */}
          <Card className="border-border shadow-sm flex flex-col justify-between">
            <div>
              <CardHeader className="bg-primary/5 pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                    <UserIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Raised By (Learner)</span>
                    <CardTitle className="text-base font-bold text-foreground">
                      {initiator?.name || initiator?.username || "Community Member"}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-5 space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Mail ID</label>
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50 border border-border mt-1">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground truncate">
                      <Mail className="w-4 h-4 text-primary shrink-0" />
                      <a href={`mailto:${initiatorEmail}`} className="hover:underline truncate">
                        {initiatorEmail}
                      </a>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground"
                      onClick={() => handleCopyEmail(initiatorEmail)}
                      title="Copy email"
                    >
                      {copiedEmail === initiatorEmail ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border">
                    <span className="text-muted-foreground block mb-0.5">Username</span>
                    <span className="font-semibold text-foreground">@{initiator?.username || "learner"}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-muted/30 border border-border">
                    <span className="text-muted-foreground block mb-0.5">Location</span>
                    <span className="font-semibold text-foreground flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                      {initiator?.location || "Remote / Online"}
                    </span>
                  </div>
                </div>

                {initiator?.bio && (
                  <div className="text-xs text-muted-foreground pt-1">
                    <span className="font-medium text-foreground block mb-0.5">Learner Bio:</span>
                    <p className="line-clamp-2 italic">"{initiator.bio}"</p>
                  </div>
                )}
              </CardContent>
            </div>
          </Card>

          {/* Card 2: Who Accepted the Request (Mentor / Partner) */}
          <Card className="border-border shadow-sm flex flex-col justify-between">
            <div>
              <CardHeader className="bg-secondary/5 pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-secondary/10 text-secondary">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-secondary">Accepted By (Mentor)</span>
                    <CardTitle className="text-base font-bold text-foreground">
                      {receiver ? (receiver.name || receiver.username) : "Awaiting Mentor"}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-5 space-y-3.5">
                {receiver ? (
                  <>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Mail ID</label>
                      <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/50 border border-border mt-1">
                        <div className="flex items-center gap-2 text-sm font-medium text-foreground truncate">
                          <Mail className="w-4 h-4 text-secondary shrink-0" />
                          <a href={`mailto:${receiverEmail}`} className="hover:underline truncate">
                            {receiverEmail}
                          </a>
                        </div>
                        {receiverEmail && (
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground"
                            onClick={() => handleCopyEmail(receiverEmail)}
                            title="Copy email"
                          >
                            {copiedEmail === receiverEmail ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-muted/30 border border-border">
                        <span className="text-muted-foreground block mb-0.5">Username</span>
                        <span className="font-semibold text-foreground">@{receiver.username || "mentor"}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-muted/30 border border-border">
                        <span className="text-muted-foreground block mb-0.5">Location</span>
                        <span className="font-semibold text-foreground flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                          {receiver.location || "Remote / Online"}
                        </span>
                      </div>
                    </div>

                    {receiver.bio && (
                      <div className="text-xs text-muted-foreground pt-1">
                        <span className="font-medium text-foreground block mb-0.5">Mentor Bio:</span>
                        <p className="line-clamp-2 italic">"{receiver.bio}"</p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-6 text-center space-y-3">
                    <p className="text-sm text-muted-foreground">
                      This request is active on the community board. No mentor has accepted yet.
                    </p>
                    {user?.id !== initiator?.id && (
                      <Button 
                        className="bg-secondary hover:bg-secondary/90 text-white text-xs"
                        onClick={() => acceptRequest.mutate(selectedRequest.id)}
                        disabled={acceptRequest.isPending}
                      >
                        <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                        {acceptRequest.isPending ? "Connecting..." : "Accept Request & Become Mentor"}
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </div>
          </Card>
        </div>

        {/* Session Timeline, Duration & Finished Status Card */}
        <Card className="border-border shadow-sm">
          <CardHeader className="pb-3 border-b border-border bg-muted/10">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              1-on-1 Session Details & Timing
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-muted/30 border border-border">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                  Request Raised
                </span>
                <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-primary" />
                  {selectedRequest.createdAt ? format(new Date(selectedRequest.createdAt), "MMM d, yyyy") : "N/A"}
                </span>
                <span className="text-xs text-muted-foreground mt-0.5 block">
                  {selectedRequest.createdAt ? format(new Date(selectedRequest.createdAt), "h:mm a") : ""}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-muted/30 border border-border">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                  Session Finished At
                </span>
                <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 className={`w-4 h-4 ${isCompleted ? "text-emerald-500" : "text-amber-500"}`} />
                  {isCompleted && selectedRequest.completedAt 
                    ? format(new Date(selectedRequest.completedAt), "MMM d, yyyy") 
                    : isCompleted 
                      ? "Completed"
                      : "In Progress / Pending"}
                </span>
                <span className="text-xs text-muted-foreground mt-0.5 block">
                  {isCompleted && selectedRequest.completedAt 
                    ? format(new Date(selectedRequest.completedAt), "h:mm a") 
                    : isCompleted 
                      ? "Session finished"
                      : "Awaiting completion"}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-muted/30 border border-border">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1">
                  Meet Duration
                </span>
                <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-secondary" />
                  {(() => {
                    if (selectedRequest.completedAt && selectedRequest.acceptedAt) {
                      const mins = Math.round(
                        (new Date(selectedRequest.completedAt).getTime() - new Date(selectedRequest.acceptedAt).getTime()) / 60000
                      );
                      return mins > 0 ? `${mins} Minutes` : "Duration not recorded";
                    }
                    return selectedRequest.durationMinutes ? `${selectedRequest.durationMinutes} Minutes` : "Duration not recorded";
                  })()}
                </span>
                <span className="text-xs text-muted-foreground mt-0.5 block">
                  1-on-1 scheduled meet
                </span>
              </div>
            </div>

            {/* Video Meeting Actions if active */}
            {isActive && selectedRequest.meetingUrl && (
              <div className="mt-6 p-4 rounded-xl border border-blue-500/20 bg-blue-500/5 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-blue-600" />
                    Live 1-on-1 Meeting Room
                  </h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Click to join the video session with your partner.
                  </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-9 flex-1 sm:flex-initial"
                    onClick={() => window.open(selectedRequest.meetingUrl, "_blank")}
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                    Join 1-on-1 Meet
                  </Button>
                  {isParticipant && !currentUserCompleted && (
                    <Button 
                      variant="outline" 
                      className="border-blue-600/30 text-blue-700 dark:text-blue-300 hover:bg-blue-500/10 text-xs h-9"
                      onClick={() => markCompleted.mutate(selectedRequest.id)}
                      disabled={markCompleted.isPending}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      Mark Complete
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Back Button Footer */}
        <div className="pt-2 flex justify-start">
          <Button 
            variant="outline"
            className="gap-2"
            onClick={() => setSelectedRequestId(null)}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Community Requests
          </Button>
        </div>
      </div>
    );
  }

  // List View (Matches the UI layout in Media 1 & Media 2)
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Title Header with Top-Right Selector [ Active v / Completed v ] */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground tracking-tight">
            Community Requests
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Browse public skill mentorship requests across the community.
          </p>
        </div>

        {/* Top-Right Toggle Selector matching wireframes Media 1 & Media 2 */}
        <div className="flex items-center gap-3">
          <Select 
            value={condition} 
            onValueChange={(val: "active" | "completed") => setCondition(val)}
          >
            <SelectTrigger className="w-[160px] h-10 font-bold bg-card border-2 border-border shadow-sm text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active" className="font-medium">
                Active
              </SelectItem>
              <SelectItem value="completed" className="font-medium">
                Completed
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* List of Full-Width Rectangular Cards matching the wireframe */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-card border border-border animate-pulse p-6" />
          ))}
        </div>
      ) : requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map((item: any) => {
            const isCompleted = item.status === "completed";
            const wantSkillName = item.wantSkill?.name || "Skill Mentorship";
            const initiatorName = item.initiator?.name || item.initiator?.username || "Community Learner";
            const mentorName = item.receiver?.name || item.receiver?.username;

            // Description text on left: "Details regarding the request"
            const durationStr = (() => {
              if (item.completedAt && item.acceptedAt) {
                const mins = Math.round((new Date(item.completedAt).getTime() - new Date(item.acceptedAt).getTime()) / 60000);
                return mins > 0 ? `${mins} mins` : item.durationMinutes ? `${item.durationMinutes} mins` : "";
              }
              return item.durationMinutes ? `${item.durationMinutes} mins` : "";
            })();
            const detailsText = isCompleted
              ? `1-on-1 session completed with Mentor ${mentorName || "Community Member"}${durationStr ? ` • ${durationStr}` : ""} • Finished on ${item.completedAt ? format(new Date(item.completedAt), "MMM d, yyyy") : "Recently"}`
              : `Raised by ${initiatorName} • ${item.wantSkill?.mode || "Online"} Session • ${mentorName ? `Accepted by Mentor ${mentorName}` : "Open for community mentorship"}`;

            return (
              <Card 
                key={item.id} 
                className="border-2 border-border hover:border-primary/40 bg-card transition-all shadow-sm rounded-xl overflow-hidden"
              >
                <CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  {/* Left Side: Requested for Details & Details regarding the request */}
                  <div className="space-y-1.5 flex-1 pr-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-lg text-foreground tracking-tight">
                        Requested for Details: <span className="text-primary">{wantSkillName}</span>
                      </span>
                      {isCompleted ? (
                        <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-300">
                          ✓ Completed
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-600 border-blue-300">
                          {item.status === "accepted" ? "In Progress" : "Open Request"}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {detailsText}
                    </p>
                  </div>

                  {/* Right Side: View Request (Active) / View Details (Completed) */}
                  <div className="shrink-0 w-full sm:w-auto">
                    <Button
                      variant="outline"
                      className="w-full sm:w-auto font-bold border-2 border-border hover:border-primary hover:bg-primary/5 transition-all text-sm h-11 px-6 shadow-sm"
                      onClick={() => setSelectedRequestId(item.id)}
                    >
                      {condition === "completed" ? "View Details" : "View Request"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="py-16 text-center border-2 border-dashed border-border rounded-xl bg-muted/10 p-8 space-y-3">
          <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-foreground">
            No {condition === "completed" ? "Completed" : "Active"} Community Requests
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {condition === "completed" 
              ? "Completed 1-on-1 community mentorship sessions will appear here with full participants and meeting duration details."
              : "Active and open community requests will be listed here. You can toggle to view completed requests above."}
          </p>
        </div>
      )}
    </div>
  );
}
