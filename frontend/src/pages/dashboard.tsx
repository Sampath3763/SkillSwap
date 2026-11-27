import { useAuth } from "@/hooks/use-auth";
import { useSwaps, useHelpWantedRequests, useMarkSwapCompleted } from "@/hooks/use-swaps";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Video, CheckCircle2, Heart, Inbox, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: swaps, isLoading } = useSwaps();
  const { data: helpRequests, isLoading: helpLoading } = useHelpWantedRequests();
  const markCompleted = useMarkSwapCompleted();

  if (isLoading) return <div className="p-8">Loading dashboard...</div>;

  const activeSwaps = swaps?.filter(s => s.status === 'accepted') || [];
  const pendingSwaps = swaps?.filter(s => s.status === 'pending') || [];
  const completedSwaps = swaps?.filter(s => s.status === 'completed') || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-display text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, {user?.name}. Here's what's happening.</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link href="/requests">
          <Card className="border-l-4 border-l-primary shadow-sm hover:border-primary cursor-pointer transition-all">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Skill Requests</CardTitle>
              <Inbox className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-3xl font-bold text-foreground">{pendingSwaps.length}</div>
              <span className="text-xs text-primary font-semibold flex items-center gap-0.5">
                View all <ArrowRight className="w-3 h-3" />
              </span>
            </CardContent>
          </Card>
        </Link>

        <Card className="border-l-4 border-l-secondary shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Swaps</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeSwaps.length}</div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sessions Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{completedSwaps.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Active Sessions */}
      <section>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Video className="w-5 h-5 text-primary" />
          Upcoming Sessions
        </h2>
        
        {activeSwaps.length === 0 ? (
          <div className="bg-muted/30 rounded-xl p-8 text-center border border-dashed border-border">
            <p className="text-muted-foreground">No active sessions. Go to Explore to find a match!</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {activeSwaps.map((swap) => {
              // Check required fields (offerSkill is optional for community requests)
              if (!swap.wantSkill || !swap.initiator || !swap.receiver) {
                return null;
              }
              
              const isCommunityRequest = !swap.offerSkill || !swap.offerSkillId;
              
              // Check if current user has marked as completed
              const isInitiator = swap.initiatorId === user?.id;
              const currentUserCompleted = isInitiator 
                ? (swap as any).completedByInitiator 
                : (swap as any).completedByReceiver;
              const otherUserCompleted = isInitiator 
                ? (swap as any).completedByReceiver 
                : (swap as any).completedByInitiator;
              
              return (
                <Card key={swap.id} className="flex flex-col md:flex-row items-center justify-between p-6 gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {isCommunityRequest ? (
                        <>
                          <Badge className="bg-blue-500 text-white">Community Request</Badge>
                          <Badge variant="secondary">{swap.wantSkill?.name || 'Unknown'}</Badge>
                        </>
                      ) : (
                        <>
                          <Badge>{swap.offerSkill?.name || 'Unknown'}</Badge>
                          <span className="text-muted-foreground text-sm">↔</span>
                          <Badge variant="secondary">{swap.wantSkill?.name || 'Unknown'}</Badge>
                        </>
                      )}
                      {currentUserCompleted && (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                          ✓ You confirmed
                        </Badge>
                      )}
                      {otherUserCompleted && !currentUserCompleted && (
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                          Waiting for your confirmation
                        </Badge>
                      )}
                    </div>
                    <p className="font-medium">
                      {isCommunityRequest 
                        ? (swap.initiatorId === user?.id 
                            ? `Mentorship with ${swap.receiver?.name}` 
                            : `Mentoring ${swap.initiator?.name}`)
                        : `Swap with ${swap.initiatorId === user?.id ? swap.receiver?.name : swap.initiator?.name}`
                      }
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1"><Calendar size={14} /> Today</span>
                      <span className="flex items-center gap-1"><Clock size={14} /> 1 hour</span>
                    </div>
                  </div>
                  <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
                    <Button 
                      className="w-full md:w-auto bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/20"
                      onClick={() => window.open(swap.meetingUrl || `https://meet.jit.si/SkillSwap-${swap.id}`, '_blank')}
                    >
                      <Video className="w-4 h-4 mr-2" />
                      Join Meeting
                    </Button>
                    {!currentUserCompleted && (
                      <Button 
                        variant="outline"
                        className="w-full md:w-auto"
                        onClick={() => markCompleted.mutate(swap.id)}
                        disabled={markCompleted.isPending}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Mark Complete
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Help Wanted Section */}
      <section>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-500" />
          Help Wanted - Mentor a Learner
        </h2>
        
        {helpLoading ? (
          <div className="bg-muted/30 rounded-xl p-8 text-center border border-dashed border-border">
            <p className="text-muted-foreground">Loading help requests...</p>
          </div>
        ) : helpRequests && helpRequests.length > 0 ? (
          <div className="grid gap-4">
            {helpRequests.map((request: any) => (
              <Card key={request.id} className="flex flex-col md:flex-row items-center justify-between p-6 gap-4 border-l-4 border-l-rose-500">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-blue-500 text-white">Community Request</Badge>
                    <Badge variant="outline">{request.wantSkill?.name || 'Unknown'}</Badge>
                  </div>
                  <p className="font-medium">
                    {request.initiator?.name} wants to learn from you!
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    This learner doesn't have a skill to offer yet but is eager to learn.
                  </p>
                </div>
                <Button 
                  className="w-full md:w-auto bg-rose-500 hover:bg-rose-600 text-white"
                  onClick={() => window.location.href = '/swaps'}
                >
                  View Request
                </Button>
              </Card>
            ))}
          </div>
        ) : (
          <div className="bg-muted/30 rounded-xl p-8 text-center border border-dashed border-border">
            <p className="text-muted-foreground">
              No help requests yet. Learners who want your skills will appear here!
            </p>
          </div>
        )}
      </section>

      {/* Pending Requests */}
      {pendingSwaps.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">Pending Requests</h2>
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            {pendingSwaps.map((swap) => {
              if (!swap.offerSkill || !swap.wantSkill || !swap.initiator || !swap.receiver) {
                return null;
              }
              const isIncoming = swap.receiverId === user?.id;
              return (
                <div key={swap.id} className="p-4 border-b last:border-0 hover:bg-muted/30 transition-colors flex items-center justify-between">
                  <div>
                    <p className="font-medium">
                      {isIncoming 
                        ? `${swap.initiator?.name} wants to learn ${swap.wantSkill?.name}` 
                        : `You requested to learn ${swap.wantSkill?.name} from ${swap.receiver?.name}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Offer: {swap.offerSkill?.name} • Status: <span className="text-yellow-600 font-medium capitalize">{swap.status}</span>
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {format(new Date(swap.createdAt || new Date()), "MMM d, yyyy")}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
