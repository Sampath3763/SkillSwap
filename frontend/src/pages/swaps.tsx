import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useSwaps, useUpdateSwapStatus, useMarkSwapCompleted } from "@/hooks/use-swaps";
import { useCreateReview } from "@/hooks/use-reviews";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Check, 
  X, 
  Video, 
  MessageSquare, 
  Inbox, 
  Send, 
  CheckCircle2, 
  Clock, 
  Calendar,
  History,
  ArrowRight
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function Swaps() {
  const { user } = useAuth();
  const { data: swaps, isLoading } = useSwaps();
  const updateStatus = useUpdateSwapStatus();
  const markCompleted = useMarkSwapCompleted();

  if (isLoading) {
    return (
      <div className="p-8 text-center text-muted-foreground flex flex-col items-center justify-center min-h-[400px]">
        <Clock className="w-8 h-8 animate-spin text-primary mb-3" />
        <p>Loading active swaps and sessions...</p>
      </div>
    );
  }

  const incomingRequests = swaps?.filter(s => s.receiverId === user?.id && s.status === 'pending') || [];
  const myRequests = swaps?.filter(s => s.initiatorId === user?.id && s.status === 'pending') || [];
  const activeSwaps = swaps?.filter(s => s.status === 'accepted') || [];
  const completedSwaps = swaps?.filter(s => s.status === 'completed') || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header - Matching Wireframe */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground tracking-tight">
            Active Swaps & Session
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Coordinate video meets, track pending proposals, and confirm completed skill sessions.
          </p>
        </div>

        {/* Wireframe Button: [ Open skill requests ] */}
        <Link href="/requests">
          <Button variant="outline" className="gap-2 border-primary/30 text-primary hover:bg-primary/10 shadow-sm shrink-0">
            <Inbox className="w-4 h-4" />
            Open skill requests
          </Button>
        </Link>
      </div>

      {/* 2x2 Grid Matching Wireframe:
          [ Incoming Requests ] [ Sent Requests     ]
          [ Active Sessions   ] [ Session History   ]
      */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* 1. TOP-LEFT: Incoming Requests */}
        <Card className="flex flex-col border-border/80 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-3 border-b border-border/50 bg-muted/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <Inbox className="w-5 h-5" />
                </div>
                <CardTitle className="text-lg font-bold font-display">
                  Incoming Requests
                </CardTitle>
              </div>
              <Badge variant={incomingRequests.length > 0 ? "default" : "secondary"}>
                {incomingRequests.length}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Proposals from users wanting to learn or trade skills with you.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 flex-1 space-y-3">
            {incomingRequests.length > 0 ? (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {incomingRequests.map((swap) => {
                  if (!swap.initiator || !swap.wantSkill) return null;
                  const isCommunity = !(swap as any).offerSkillId || (swap as any).offerSkillId === 0;

                  return (
                    <div 
                      key={swap.id} 
                      className="p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-foreground">
                              {swap.initiator.name || swap.initiator.username}
                            </span>
                            {isCommunity && (
                              <Badge className="bg-blue-500/10 text-blue-600 border-blue-200 text-[10px]">
                                Mentorship
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Wants to learn: <strong className="text-foreground">{swap.wantSkill.name}</strong>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {isCommunity ? (
                              <span className="italic">Free guidance requested</span>
                            ) : (
                              <span>Offering in return: <strong className="text-primary">{swap.offerSkill?.name}</strong></span>
                            )}
                          </p>
                        </div>

                        {swap.createdAt && (
                          <span className="text-[11px] text-muted-foreground shrink-0">
                            {format(new Date(swap.createdAt), "MMM d")}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1 border-t border-border/50">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => updateStatus.mutate({ id: swap.id, status: 'rejected' })}
                          disabled={updateStatus.isPending}
                          className="text-destructive hover:bg-destructive/10 border-destructive/20 text-xs h-8 flex-1"
                        >
                          <X className="w-3.5 h-3.5 mr-1" />
                          Decline
                        </Button>
                        <Button 
                          size="sm" 
                          onClick={() => updateStatus.mutate({ id: swap.id, status: 'accepted' })}
                          disabled={updateStatus.isPending}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 flex-1"
                        >
                          <Check className="w-3.5 h-3.5 mr-1" />
                          Accept Swap
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-center p-6 border border-dashed border-border rounded-xl bg-muted/10">
                <Inbox className="w-8 h-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-medium text-foreground">No Incoming Requests</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  When someone sends a swap proposal, it will appear here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 2. TOP-RIGHT: Sent Requests */}
        <Card className="flex flex-col border-border/80 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-3 border-b border-border/50 bg-muted/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Send className="w-5 h-5" />
                </div>
                <CardTitle className="text-lg font-bold font-display">
                  Sent Requests
                </CardTitle>
              </div>
              <Badge variant={myRequests.length > 0 ? "default" : "secondary"}>
                {myRequests.length}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Requests you have submitted to other community members.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 flex-1 space-y-3">
            {myRequests.length > 0 ? (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {myRequests.map((swap) => {
                  if (!swap.wantSkill || !swap.receiver) return null;
                  const isCommunity = !(swap as any).offerSkillId || (swap as any).offerSkillId === 0;

                  return (
                    <div 
                      key={swap.id} 
                      className="p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-foreground">
                            Learn <span className="text-primary">{swap.wantSkill.name}</span>
                          </p>
                          <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-300">
                            Pending
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Partner: <strong className="text-foreground">{swap.receiver.name || swap.receiver.username}</strong>
                          {isCommunity ? " (Mentorship)" : ` • Offered: ${swap.offerSkill?.name || "Skill"}`}
                        </p>
                        {swap.createdAt && (
                          <p className="text-[11px] text-muted-foreground">
                            Sent {format(new Date(swap.createdAt), "MMM d, yyyy")}
                          </p>
                        )}
                      </div>

                      <Link href="/explore">
                        <Button variant="ghost" size="sm" className="text-xs h-8">
                          Explore more <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-center p-6 border border-dashed border-border rounded-xl bg-muted/10">
                <Send className="w-8 h-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-medium text-foreground">No Pending Sent Requests</p>
                <p className="text-xs text-muted-foreground mt-0.5 max-w-xs">
                  Browse community skills in Explore to propose a swap or mentorship.
                </p>
                <Link href="/explore" className="mt-3">
                  <Button size="sm" variant="outline" className="text-xs">
                    Explore Skills
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 3. BOTTOM-LEFT: Active Sessions (with Join Meeting & Mark Complete) */}
        <Card className="flex flex-col border-border/80 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-3 border-b border-border/50 bg-muted/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Video className="w-5 h-5" />
                </div>
                <CardTitle className="text-lg font-bold font-display">
                  Active Sessions
                </CardTitle>
              </div>
              <Badge className={activeSwaps.length > 0 ? "bg-emerald-600 text-white" : ""}>
                {activeSwaps.length}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Live scheduled video meets. Join call and mark completed when done.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 flex-1 space-y-3">
            {activeSwaps.length > 0 ? (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {activeSwaps.map((swap) => {
                  if (!swap.initiator || !swap.receiver || !swap.wantSkill) return null;
                  const isMeInitiator = swap.initiatorId === user?.id;
                  const otherUser = isMeInitiator ? swap.receiver : swap.initiator;
                  const isCommunity = !(swap as any).offerSkillId || (swap as any).offerSkillId === 0;

                  const currentUserCompleted = isMeInitiator
                    ? (swap as any).completedByInitiator
                    : (swap as any).completedByReceiver;
                  const otherUserCompleted = isMeInitiator
                    ? (swap as any).completedByReceiver
                    : (swap as any).completedByInitiator;

                  return (
                    <div 
                      key={swap.id}
                      className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/50 transition-colors space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <Badge className="bg-emerald-600 text-white text-[10px]">
                              ACTIVE SESSION
                            </Badge>
                            {isCommunity && (
                              <Badge className="bg-blue-500 text-white text-[10px]">
                                Mentorship
                              </Badge>
                            )}
                            {currentUserCompleted && (
                              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[10px]">
                                ✓ You confirmed
                              </Badge>
                            )}
                            {otherUserCompleted && !currentUserCompleted && (
                              <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 text-[10px] animate-pulse">
                                Waiting for your confirmation
                              </Badge>
                            )}
                          </div>

                          <h4 className="font-bold text-base text-foreground">
                            {isCommunity
                              ? `${isMeInitiator ? "Mentorship" : "Mentoring"} with ${otherUser.name || otherUser.username}`
                              : `Swap with ${otherUser.name || otherUser.username}`}
                          </h4>

                          <p className="text-xs text-muted-foreground mt-0.5">
                            {isCommunity
                              ? `Focus: ${swap.wantSkill.name}`
                              : `${swap.offerSkill?.name || "Skill"} ↔ ${swap.wantSkill.name}`}
                          </p>

                          <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-2">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {format(new Date(swap.createdAt || ""), "MMM d, yyyy")}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              1 hour call
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons: Join Meeting & Mark Complete */}
                      <div className="flex flex-col sm:flex-row items-center gap-2 pt-2 border-t border-emerald-500/20">
                        <Button 
                          className="w-full sm:flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-9 shadow-sm"
                          onClick={() => window.open(swap.meetingUrl || `https://meet.jit.si/SkillSwap-${swap.id}`, '_blank')}
                        >
                          <Video className="w-3.5 h-3.5 mr-1.5" />
                          Join Meeting
                        </Button>

                        {!currentUserCompleted ? (
                          <Button 
                            variant="outline"
                            className="w-full sm:flex-1 border-emerald-600/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 text-xs h-9"
                            onClick={() => markCompleted.mutate(swap.id)}
                            disabled={markCompleted.isPending}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                            {markCompleted.isPending ? "Confirming..." : "Mark as Complete"}
                          </Button>
                        ) : (
                          <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium px-2 py-1 bg-emerald-500/10 rounded flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Completion confirmed
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-center p-6 border border-dashed border-border rounded-xl bg-muted/10">
                <Video className="w-8 h-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-medium text-foreground">No Active Sessions</p>
                <p className="text-xs text-muted-foreground mt-0.5 max-w-xs">
                  When you accept or have a swap accepted, your video session room will appear here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 4. BOTTOM-RIGHT: Session History */}
        <Card className="flex flex-col border-border/80 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-3 border-b border-border/50 bg-muted/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                  <History className="w-5 h-5" />
                </div>
                <CardTitle className="text-lg font-bold font-display">
                  Session History
                </CardTitle>
              </div>
              <Badge variant="outline">
                {completedSwaps.length}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Completed exchanges. Leave feedback and rate your peers.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 flex-1 space-y-3">
            {completedSwaps.length > 0 ? (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {completedSwaps.map((swap) => {
                  if (!swap.initiator || !swap.receiver || !swap.wantSkill) return null;
                  const isMeInitiator = swap.initiatorId === user?.id;
                  const otherUser = isMeInitiator ? swap.receiver : swap.initiator;
                  const isCommunity = !(swap as any).offerSkillId || (swap as any).offerSkillId === 0;

                  return (
                    <div 
                      key={swap.id}
                      className="p-4 rounded-xl border border-border bg-card hover:border-purple-500/30 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[10px]">
                            ✓ COMPLETED
                          </Badge>
                          {isCommunity && (
                            <Badge variant="outline" className="text-[10px]">
                              Mentorship
                            </Badge>
                          )}
                          <span className="text-[11px] text-muted-foreground">
                            {format(new Date(swap.createdAt || ""), "MMM d, yyyy")}
                          </span>
                        </div>

                        <h4 className="font-semibold text-sm text-foreground">
                          {isCommunity
                            ? `${isMeInitiator ? "Mentored by" : "Mentored"} ${otherUser.name || otherUser.username}`
                            : `Exchanged with ${otherUser.name || otherUser.username}`}
                        </h4>

                        <p className="text-xs text-muted-foreground">
                          {isCommunity
                            ? `Learned ${swap.wantSkill.name}`
                            : `${swap.offerSkill?.name || "Skill"} ↔ ${swap.wantSkill.name}`}
                        </p>
                      </div>

                      <div className="shrink-0 self-end sm:self-center">
                        <ReviewDialog 
                          swapId={swap.id} 
                          otherUserId={otherUser.id} 
                          otherUserName={otherUser.name || otherUser.username} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="h-48 flex flex-col items-center justify-center text-center p-6 border border-dashed border-border rounded-xl bg-muted/10">
                <History className="w-8 h-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm font-medium text-foreground">No Completed Sessions</p>
                <p className="text-xs text-muted-foreground mt-0.5 max-w-xs">
                  After both participants mark an active session complete, it will be catalogued here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

function ReviewDialog({ swapId, otherUserId, otherUserName }: { swapId: number; otherUserId: number; otherUserName: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [open, setOpen] = useState(false);
  const createReview = useCreateReview();
  const { user } = useAuth();

  const handleSubmit = () => {
    if (!user) return;
    createReview.mutate({
      swapId,
      revieweeId: otherUserId,
      rating,
      comment,
    }, {
      onSuccess: () => {
        setOpen(false);
        setRating(5);
        setComment("");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-xs h-8 gap-1.5">
          <MessageSquare className="w-3.5 h-3.5" />
          Leave Review
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Review {otherUserName}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-3">
          <div>
            <Label className="text-xs font-semibold uppercase text-muted-foreground">Rating</Label>
            <div className="flex gap-2 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Button 
                  key={star} 
                  variant="outline" 
                  size="icon" 
                  className={`h-9 w-9 text-base ${rating >= star ? "text-yellow-500 bg-yellow-50 dark:bg-yellow-950/30 border-yellow-300" : ""}`}
                  onClick={() => setRating(star)}
                >
                  ★
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase text-muted-foreground">Feedback & Notes (Optional)</Label>
            <Textarea 
              placeholder="How was the session and knowledge shared?" 
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="mt-1 resize-none"
              rows={3}
            />
          </div>
          <Button 
            className="w-full" 
            onClick={handleSubmit}
            disabled={createReview.isPending}
          >
            {createReview.isPending ? "Submitting..." : "Submit Review (+1 Credit)"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
