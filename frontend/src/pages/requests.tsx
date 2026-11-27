import { useAuth } from "@/hooks/use-auth";
import { useSwaps, useUpdateSwapStatus, useHelpWantedRequests } from "@/hooks/use-swaps";
import { useSkills, useDeleteSkill } from "@/hooks/use-skills";
import { CreateSkillDialog } from "@/components/create-skill-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Inbox,
  Send,
  BookOpen,
  Users,
  Check,
  X,
  Trash2,
  Plus,
  Calendar,
  ArrowRight
} from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";

export default function SkillRequestsPage() {
  const { user } = useAuth();
  const { data: swaps, isLoading: swapsLoading } = useSwaps();
  const { data: helpRequests, isLoading: helpLoading } = useHelpWantedRequests();
  const { data: mySkills, isLoading: skillsLoading } = useSkills({ userId: user?.id });
  const updateStatus = useUpdateSwapStatus();
  const deleteSkill = useDeleteSkill();

  const incomingRequests = swaps?.filter(s => s.receiverId === user?.id && s.status === 'pending') || [];
  const sentRequests = swaps?.filter(s => s.initiatorId === user?.id && s.status === 'pending') || [];
  const wantedSkills = mySkills?.filter(s => s.type === "WANTED") || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Inbox className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold font-display tracking-tight">Skill Requests</h1>
          </div>
          <p className="text-muted-foreground mt-1">
            Manage incoming swap requests, track skills you want to learn, and connect with mentors.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <CreateSkillDialog
            defaultType="WANTED"
            trigger={
              <Button className="bg-secondary hover:bg-secondary/90 shadow-md">
                <Plus className="w-4 h-4 mr-2" />
                Request a Skill
              </Button>
            }
          />
          <Link href="/explore">
            <Button variant="outline">
              Explore Mentors
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border hover:border-primary/40 transition-colors">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Incoming</p>
              <p className="text-2xl font-bold font-display text-foreground mt-1">{incomingRequests.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Awaiting response</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center font-bold">
              <Inbox className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border hover:border-primary/40 transition-colors">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Sent Requests</p>
              <p className="text-2xl font-bold font-display text-foreground mt-1">{sentRequests.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Pending approval</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
              <Send className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border hover:border-primary/40 transition-colors">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Wanted Skills</p>
              <p className="text-2xl font-bold font-display text-foreground mt-1">{wantedSkills.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">On your wishlist</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-purple-500/10 text-purple-500 flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border hover:border-primary/40 transition-colors">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Community</p>
              <p className="text-2xl font-bold font-display text-foreground mt-1">{helpRequests?.length || 0}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Open help requests</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabbed Interface */}
      <Tabs defaultValue="incoming" className="w-full">
        <TabsList className="grid w-full grid-cols-4 max-w-2xl mb-6">
          <TabsTrigger value="incoming" className="relative flex items-center gap-1.5">
            <Inbox className="w-4 h-4" />
            <span>Incoming</span>
            {incomingRequests.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-primary text-[10px] font-bold text-white">
                {incomingRequests.length}
              </span>
            )}
          </TabsTrigger>

          <TabsTrigger value="sent" className="flex items-center gap-1.5">
            <Send className="w-4 h-4" />
            <span>Sent ({sentRequests.length})</span>
          </TabsTrigger>

          <TabsTrigger value="wanted" className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            <span>Wishlist ({wantedSkills.length})</span>
          </TabsTrigger>

          <TabsTrigger value="community" className="flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            <span>Community</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Incoming Requests */}
        <TabsContent value="incoming" className="space-y-4">
          {swapsLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading incoming requests...</div>
          ) : incomingRequests.length > 0 ? (
            <div className="grid gap-4">
              {incomingRequests.map((swap) => {
                if (!swap.initiator || !swap.wantSkill) return null;
                const isCommunity = !(swap as any).offerSkillId || (swap as any).offerSkillId === 0;

                return (
                  <Card key={swap.id} className="border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-lg text-foreground">
                            {swap.initiator.name || swap.initiator.username}
                          </span>
                          {isCommunity ? (
                            <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 dark:text-blue-400">
                              Mentorship Request
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              Direct Swap Proposal
                            </Badge>
                          )}
                        </div>

                        <p className="text-sm text-foreground">
                          Wants to learn: <strong className="text-primary font-semibold">{swap.wantSkill?.name}</strong>
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {isCommunity ? (
                            <span>Asking for community guidance without a reciprocal skill trade.</span>
                          ) : (
                            <span>Offering in exchange: <strong className="text-foreground">{swap.offerSkill?.name || "Skill Trade"}</strong></span>
                          )}
                        </p>

                        {swap.createdAt && (
                          <p className="text-[11px] text-muted-foreground flex items-center gap-1 pt-1">
                            <Calendar className="w-3 h-3" />
                            Received {format(new Date(swap.createdAt), "MMM d, yyyy")}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateStatus.mutate({ id: swap.id, status: "rejected" })}
                          disabled={updateStatus.isPending}
                          className="text-destructive hover:bg-destructive/10 border-destructive/20 flex-1 md:flex-initial"
                        >
                          <X className="w-4 h-4 mr-1.5" />
                          Decline
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => updateStatus.mutate({ id: swap.id, status: "accepted" })}
                          disabled={updateStatus.isPending}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1 md:flex-initial"
                        >
                          <Check className="w-4 h-4 mr-1.5" />
                          Accept & Schedule
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center bg-card/50">
              <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg text-foreground">No Pending Incoming Requests</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1 mb-4">
                When someone wants to learn a skill you teach, their request will appear here for you to accept or decline.
              </p>
              <Link href="/my-skills">
                <Button variant="outline" size="sm">
                  Add More Offered Skills
                </Button>
              </Link>
            </div>
          )}
        </TabsContent>

        {/* Tab 2: Sent Requests */}
        <TabsContent value="sent" className="space-y-4">
          {swapsLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading sent requests...</div>
          ) : sentRequests.length > 0 ? (
            <div className="grid gap-3">
              {sentRequests.map((swap) => {
                if (!swap.wantSkill || !swap.receiver) return null;
                return (
                  <Card key={swap.id} className="bg-card hover:border-primary/30 transition-colors">
                    <CardContent className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-foreground">
                            Request to learn <span className="text-primary">{swap.wantSkill?.name}</span> from {swap.receiver.name || swap.receiver.username}
                          </p>
                          <Badge variant="outline" className="text-xs bg-amber-500/10 text-amber-600 border-amber-300">
                            Pending Response
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {swap.createdAt && `Sent on ${format(new Date(swap.createdAt), "MMM d, yyyy")}`}
                        </p>
                      </div>

                      <Link href="/explore">
                        <Button variant="ghost" size="sm" className="text-xs">
                          Find Alternatives <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center bg-card/50">
              <div className="mx-auto h-12 w-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 mb-3">
                <Send className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg text-foreground">No Outgoing Requests Pending</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1 mb-4">
                Explore skills offered by the community and send swap proposals to start learning.
              </p>
              <Link href="/explore">
                <Button className="shadow-sm">
                  Explore Community Skills
                </Button>
              </Link>
            </div>
          )}
        </TabsContent>

        {/* Tab 3: My Wanted Skills Wishlist */}
        <TabsContent value="wanted" className="space-y-4">
          <div className="flex items-center justify-between bg-muted/40 p-4 rounded-xl border border-border">
            <div>
              <h3 className="font-semibold text-sm text-foreground">Skills Wishlist</h3>
              <p className="text-xs text-muted-foreground">
                These are skills you want to learn. Community members can see them and invite you to trade.
              </p>
            </div>
            <CreateSkillDialog
              defaultType="WANTED"
              trigger={
                <Button size="sm" className="bg-secondary hover:bg-secondary/90">
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Add Skill Request
                </Button>
              }
            />
          </div>

          {skillsLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading wanted skills...</div>
          ) : wantedSkills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {wantedSkills.map((skill) => (
                <Card key={skill.id} className="relative group border-border hover:border-secondary/40 transition-all shadow-sm">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <Badge variant="secondary" className="mb-2 text-[10px] bg-secondary/10 text-secondary uppercase font-semibold">
                          Wanted Skill
                        </Badge>
                        <h4 className="font-bold text-base text-foreground group-hover:text-secondary transition-colors">
                          {skill.name}
                        </h4>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteSkill.mutate(skill.id)}
                        disabled={deleteSkill.isPending}
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8"
                        title="Delete request"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="capitalize px-2 py-0.5 rounded bg-muted">
                        Level: {skill.level}
                      </span>
                      <span className="capitalize px-2 py-0.5 rounded bg-muted">
                        Mode: {skill.mode}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-border/50 flex justify-end">
                      <Link href={`/explore?search=${encodeURIComponent(skill.name)}`}>
                        <Button variant="outline" size="sm" className="text-xs w-full">
                          Find Mentors for this Skill
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center bg-card/50">
              <div className="mx-auto h-12 w-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 mb-3">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg text-foreground">Your Wishlist is Empty</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1 mb-4">
                Add skills you want to learn so other members can find you and offer swaps.
              </p>
              <CreateSkillDialog
                defaultType="WANTED"
                trigger={
                  <Button className="bg-secondary hover:bg-secondary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    Request a Skill
                  </Button>
                }
              />
            </div>
          )}
        </TabsContent>

        {/* Tab 4: Community Requests Board */}
        <TabsContent value="community" className="space-y-4">
          {helpLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading community requests...</div>
          ) : helpRequests && helpRequests.length > 0 ? (
            <div className="grid gap-3">
              {helpRequests.map((req: any) => (
                <Card key={req.id} className="border-l-4 border-l-blue-500 hover:shadow-sm transition-shadow">
                  <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge className="bg-blue-500 text-white text-xs">Help Wanted</Badge>
                        <span className="font-semibold text-foreground">
                          {req.initiator?.name || req.initiator?.username || "Community Member"}
                        </span>
                      </div>
                      <p className="text-sm mt-1 text-foreground">
                        Seeking help with: <strong className="text-primary font-semibold">{req.wantSkill?.name || "Skill mentorship"}</strong>
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {req.initiator?.location && `Location: ${req.initiator.location} • `}
                        Open for community assistance
                      </p>
                    </div>

                    <Link href={`/explore?search=${encodeURIComponent(req.wantSkill?.name || '')}`}>
                      <Button size="sm" variant="outline" className="text-xs shrink-0">
                        View Details / Offer Help
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-12 text-center bg-card/50">
              <div className="mx-auto h-12 w-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-3">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg text-foreground">No Community Requests Right Now</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1 mb-4">
                Be the first to post a skill request to the community!
              </p>
              <CreateSkillDialog
                defaultType="WANTED"
                trigger={
                  <Button className="bg-secondary hover:bg-secondary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    Post Skill Request
                  </Button>
                }
              />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
