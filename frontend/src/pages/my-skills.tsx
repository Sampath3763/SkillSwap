import { useAuth } from "@/hooks/use-auth";
import { useSkills, useDeleteSkill } from "@/hooks/use-skills";
import { CreateSkillDialog } from "@/components/create-skill-dialog";
import { SkillCard } from "@/components/skill-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus, Inbox, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function MySkills() {
  const { user } = useAuth();
  const { data: skills, isLoading } = useSkills({ userId: user?.id });
  const deleteSkill = useDeleteSkill();

  const offeredSkills = skills?.filter(s => s.type === "OFFERED") || [];
  const wantedSkills = skills?.filter(s => s.type === "WANTED") || [];

  return (
    <div className="space-y-8">
      {/* Top Header with explicit Offer & Request buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">My Skills</h1>
          <p className="text-muted-foreground">Manage the skills you offer and what you want to learn.</p>
        </div>

        <div className="flex items-center gap-2.5">
          <CreateSkillDialog
            defaultType="OFFERED"
            trigger={
              <Button className="shadow-md shadow-primary/20">
                <Plus className="w-4 h-4 mr-2" />
                Offer a Skill
              </Button>
            }
          />
          <CreateSkillDialog
            defaultType="WANTED"
            trigger={
              <Button variant="outline" className="border-secondary/40 text-secondary hover:bg-secondary/10">
                <Plus className="w-4 h-4 mr-2" />
                Request a Skill
              </Button>
            }
          />
        </div>
      </div>

      {/* Quick link to Skill Requests hub */}
      <div className="flex items-center justify-between p-3.5 px-4 rounded-xl bg-primary/5 border border-primary/15 text-sm">
        <div className="flex items-center gap-2 text-foreground">
          <Inbox className="w-4 h-4 text-primary" />
          <span>Want to review incoming proposals or community requests?</span>
        </div>
        <Link href="/requests">
          <Button variant="ghost" size="sm" className="text-xs text-primary hover:text-primary font-semibold gap-1">
            Open Skill Requests <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="offered" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="offered">Offered ({offeredSkills.length})</TabsTrigger>
          <TabsTrigger value="wanted">Wanted ({wantedSkills.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="offered">
          {isLoading ? (
            <div className="text-muted-foreground">Loading skills...</div>
          ) : offeredSkills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {offeredSkills.map(skill => (
                <SkillCard 
                  key={skill.id} 
                  skill={{ ...skill, user: user! }} 
                  isOwner
                  onDelete={() => deleteSkill.mutate(skill.id)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-muted/30 rounded-xl p-12 text-center border border-dashed border-border">
              <p className="text-muted-foreground mb-4">You haven't added any skills you can teach yet.</p>
              <CreateSkillDialog 
                defaultType="OFFERED"
                trigger={
                  <Button className="shadow-md">
                    <Plus className="w-4 h-4 mr-2" />
                    Offer a Skill
                  </Button>
                }
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="wanted">
          {isLoading ? (
            <div className="text-muted-foreground">Loading skills...</div>
          ) : wantedSkills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wantedSkills.map(skill => (
                <SkillCard 
                  key={skill.id} 
                  skill={{ ...skill, user: user! }} 
                  isOwner
                  onDelete={() => deleteSkill.mutate(skill.id)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-muted/30 rounded-xl p-12 text-center border border-dashed border-border">
              <p className="text-muted-foreground mb-4">You haven't added any skills you want to learn yet.</p>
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
      </Tabs>
    </div>
  );
}
