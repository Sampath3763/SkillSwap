import { useState } from "react";
import { useSkills } from "@/hooks/use-skills";
import { useCreateSwap } from "@/hooks/use-swaps";
import { useAuth } from "@/hooks/use-auth";
import { SkillCard } from "@/components/skill-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Sparkles, BookOpen, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateSkillDialog } from "@/components/create-skill-dialog";

export default function Explore() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"OFFERED" | "WANTED">("OFFERED");
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState<string>("all");

  // Fetch skills based on activeTab (Offers vs Requests)
  const { data: skills, isLoading } = useSkills({ 
    search, 
    type: activeTab,
    excludeCompletedFor: user?.id 
  });

  // Query skills count for both tabs
  const { data: allOffered } = useSkills({ type: "OFFERED" });
  const { data: allWanted } = useSkills({ type: "WANTED" });

  const offeredCount = (allOffered?.filter(s => s.userId !== user?.id) || []).length;
  const wantedCount = (allWanted?.filter(s => s.userId !== user?.id) || []).length;

  const { data: myOfferedSkills } = useSkills({ userId: user?.id, type: "OFFERED" });

  const createSwap = useCreateSwap();
  const [selectedSkill, setSelectedSkill] = useState<any>(null);
  const [myOfferSkillId, setMyOfferSkillId] = useState<string>("");
  const [isCommunityRequest, setIsCommunityRequest] = useState(false);

  // Filter out user's own skills and apply mode filter
  const filteredSkills = (skills?.filter(s => s.userId !== user?.id) || []).filter(s => {
    if (modeFilter === "all") return true;
    return s.mode?.toLowerCase() === modeFilter.toLowerCase();
  });

  const isOfferedTab = activeTab === "OFFERED";

  const handleRequestSwap = () => {
    if (!selectedSkill) return;
    if (!isCommunityRequest && !myOfferSkillId && isOfferedTab) return;

    createSwap.mutate({
      initiatorId: user!.id,
      receiverId: selectedSkill.userId,
      wantSkillId: selectedSkill.id,
      ...(isCommunityRequest || !myOfferSkillId ? {} : { offerSkillId: parseInt(myOfferSkillId) }),
    }, {
      onSuccess: () => {
        setSelectedSkill(null);
        setMyOfferSkillId("");
        setIsCommunityRequest(false);
      }
    });
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground tracking-tight">Explore Skills</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Discover skills offered by the community, or see what skills members are looking to learn.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <CreateSkillDialog
            defaultType={isOfferedTab ? "OFFERED" : "WANTED"}
            trigger={
              <Button size="sm" className={isOfferedTab ? "shadow-sm" : "bg-secondary hover:bg-secondary/90 shadow-sm"}>
                <Plus className="w-4 h-4 mr-1.5" />
                {isOfferedTab ? "Offer a Skill" : "Request a Skill"}
              </Button>
            }
          />
        </div>
      </div>

      {/* Primary Switcher: Offers vs Requests (Wireframe Segmented Bar) */}
      <div className="w-full">
        <Tabs 
          value={activeTab} 
          onValueChange={(val) => setActiveTab(val as "OFFERED" | "WANTED")}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 h-14 p-1.5 bg-muted/70 rounded-xl border-2 border-border shadow-inner">
            <TabsTrigger 
              value="OFFERED"
              className="h-full text-base font-bold rounded-lg data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-md transition-all flex items-center justify-center gap-2.5"
            >
              <Sparkles className="w-4 h-4 text-primary" />
              <span>Offers</span>
              <Badge variant="secondary" className="px-2 py-0.5 text-xs font-semibold bg-primary/10 text-primary">
                {offeredCount}
              </Badge>
            </TabsTrigger>

            <TabsTrigger 
              value="WANTED"
              className="h-full text-base font-bold rounded-lg data-[state=active]:bg-card data-[state=active]:text-secondary data-[state=active]:shadow-md transition-all flex items-center justify-center gap-2.5"
            >
              <BookOpen className="w-4 h-4 text-secondary" />
              <span>Requests</span>
              <Badge variant="secondary" className="px-2 py-0.5 text-xs font-semibold bg-secondary/10 text-secondary">
                {wantedCount}
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input 
            placeholder={isOfferedTab ? "Search skills offered, keywords, or mentors..." : "Search skills requested by community members..."} 
            className="pl-9 bg-background h-10 border-border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Select value={modeFilter} onValueChange={setModeFilter}>
            <SelectTrigger className="w-full sm:w-[160px] h-10 bg-background border-border">
              <SelectValue placeholder="Session Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Modes</SelectItem>
              <SelectItem value="online">Online Only</SelectItem>
              <SelectItem value="offline">In-person / Offline</SelectItem>
            </SelectContent>
          </Select>

          {search && (
            <Button variant="ghost" size="sm" onClick={() => setSearch("")} className="text-xs h-10">
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Section Explainer Banner */}
      <div className={`p-3.5 px-4 rounded-xl border flex items-center justify-between text-xs font-medium ${
        isOfferedTab 
          ? "bg-primary/5 border-primary/15 text-primary" 
          : "bg-secondary/5 border-secondary/15 text-secondary"
      }`}>
        <div className="flex items-center gap-2">
          {isOfferedTab ? <Sparkles className="w-4 h-4 shrink-0" /> : <BookOpen className="w-4 h-4 shrink-0" />}
          <span>
            {isOfferedTab 
              ? "Showing skills members can teach you. Click 'Request Swap' on any card to trade skills or ask for mentorship."
              : "Showing skills community members want to learn. Can you teach any of these? Click 'Offer to Teach' to connect!"}
          </span>
        </div>
        <span className="hidden sm:inline font-bold">
          {filteredSkills.length} {isOfferedTab ? "offers found" : "requests found"}
        </span>
      </div>

      {/* 3-Column Responsive Card Grid (Matching Wireframe) */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-56 rounded-xl bg-card border border-border/60 animate-pulse p-6 space-y-4">
              <div className="h-5 w-24 bg-muted rounded" />
              <div className="h-7 w-3/4 bg-muted rounded" />
              <div className="h-4 w-1/2 bg-muted rounded" />
              <div className="h-9 w-full bg-muted rounded mt-6" />
            </div>
          ))}
        </div>
      ) : filteredSkills.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((skill) => (
            <SkillCard 
              key={skill.id} 
              skill={skill} 
              onRequestSwap={() => setSelectedSkill(skill)}
              actionLabel={isOfferedTab ? "Request Swap" : "Offer to Teach"}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-card/60 rounded-2xl border-2 border-dashed border-border p-8">
          <div className={`mx-auto h-12 w-12 rounded-full flex items-center justify-center mb-3 ${
            isOfferedTab ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"
          }`}>
            {isOfferedTab ? <Sparkles className="w-6 h-6" /> : <BookOpen className="w-6 h-6" />}
          </div>
          <h3 className="text-lg font-bold text-foreground">
            {isOfferedTab ? "No skill offers match your search" : "No skill requests found"}
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1 mb-5">
            {search || modeFilter !== "all" 
              ? "Try adjusting your search terms or clearing the session mode filter." 
              : isOfferedTab 
                ? "No other members have published offered skills yet. Be the first to share your skills!"
                : "No open skill requests yet. Post a skill you want to learn so others can propose a swap!"}
          </p>

          <CreateSkillDialog
            defaultType={isOfferedTab ? "OFFERED" : "WANTED"}
            trigger={
              <Button className={isOfferedTab ? "shadow-sm" : "bg-secondary hover:bg-secondary/90 shadow-sm"}>
                <Plus className="w-4 h-4 mr-1.5" />
                {isOfferedTab ? "Post an Offered Skill" : "Post a Skill Request"}
              </Button>
            }
          />
        </div>
      )}

      {/* Swap / Offer Dialog */}
      <Dialog 
        open={!!selectedSkill} 
        onOpenChange={(open) => {
          if (!open) {
            setSelectedSkill(null);
            setIsCommunityRequest(false);
            setMyOfferSkillId("");
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant={selectedSkill?.type === "OFFERED" ? "default" : "secondary"}>
                {selectedSkill?.type === "OFFERED" ? "Skill Exchange Proposal" : "Offer to Teach"}
              </Badge>
            </div>
            <DialogTitle className="text-xl font-bold font-display">
              {selectedSkill?.type === "OFFERED" ? "Request Skill Swap" : "Connect & Teach"}
            </DialogTitle>
            <DialogDescription className="text-sm">
              {selectedSkill?.type === "OFFERED" ? (
                <>
                  You want to learn <strong className="text-foreground">{selectedSkill?.name}</strong> from{" "}
                  <strong className="text-foreground">{selectedSkill?.user?.name || selectedSkill?.user?.username}</strong>.
                </>
              ) : (
                <>
                  <strong className="text-foreground">{selectedSkill?.user?.name || selectedSkill?.user?.username}</strong> wants to learn{" "}
                  <strong className="text-foreground">{selectedSkill?.name}</strong>. Propose a session to help them!
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 pt-3">
            {selectedSkill?.type === "OFFERED" ? (
              <>
                <div className="flex items-start gap-2.5 p-3 bg-muted/60 rounded-xl border border-border">
                  <input
                    type="checkbox"
                    id="communityRequest"
                    checked={isCommunityRequest}
                    onChange={(e) => {
                      setIsCommunityRequest(e.target.checked);
                      if (e.target.checked) setMyOfferSkillId("");
                    }}
                    className="w-4 h-4 mt-0.5 rounded cursor-pointer"
                  />
                  <label htmlFor="communityRequest" className="text-xs text-foreground cursor-pointer leading-relaxed">
                    <strong className="font-semibold block">Ask for Mentorship (Free Request)</strong>
                    Request learning sessions without needing an offered skill in return.
                  </label>
                </div>

                {!isCommunityRequest && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Skill you will trade in return
                    </Label>
                    <Select value={myOfferSkillId} onValueChange={setMyOfferSkillId}>
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Choose one of your skills..." />
                      </SelectTrigger>
                      <SelectContent>
                        {myOfferedSkills?.map(s => (
                          <SelectItem key={s.id} value={String(s.id)}>
                            {s.name} ({s.level} • {s.mode})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {(!myOfferedSkills || myOfferedSkills.length === 0) && (
                      <p className="text-xs text-destructive mt-1">
                        You have not listed any offered skills yet. Check "Ask for Mentorship" above to request guidance for free.
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="p-3 bg-secondary/10 rounded-xl border border-secondary/20 text-xs text-secondary space-y-1">
                <p className="font-semibold">Mentorship / Teaching Proposal</p>
                <p className="text-muted-foreground">
                  By sending this request, you will invite {selectedSkill?.user?.name} to a swap session where you can teach them {selectedSkill?.name}.
                </p>
              </div>
            )}

            <Button 
              className={`w-full py-5 text-sm font-semibold shadow-md ${
                selectedSkill?.type === "WANTED" 
                  ? "bg-secondary hover:bg-secondary/90" 
                  : "bg-primary hover:bg-primary/90"
              }`}
              onClick={handleRequestSwap}
              disabled={createSwap.isPending || (selectedSkill?.type === "OFFERED" && !isCommunityRequest && !myOfferSkillId)}
            >
              {createSwap.isPending 
                ? "Submitting..." 
                : selectedSkill?.type === "WANTED"
                  ? "Send Teaching Proposal"
                  : isCommunityRequest 
                    ? "Request Free Mentorship" 
                    : "Send Skill Swap Request"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
