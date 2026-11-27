import { useState, useEffect } from "react";
import { useCreateSkill } from "@/hooks/use-skills";
import type { InsertSkill } from "@/shared/routes";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Sparkles, BookOpen } from "lucide-react";

interface CreateSkillDialogProps {
  defaultType?: "OFFERED" | "WANTED";
  trigger?: React.ReactNode;
}

export function CreateSkillDialog({ defaultType = "OFFERED", trigger }: CreateSkillDialogProps) {
  const [open, setOpen] = useState(false);
  const createSkill = useCreateSkill();
  
  const [formData, setFormData] = useState<InsertSkill>({
    name: "",
    type: defaultType,
    level: "beginner",
    mode: "online"
  });

  // Keep type aligned when opened with a specific default
  useEffect(() => {
    if (open) {
      setFormData(prev => ({ ...prev, type: defaultType }));
    }
  }, [open, defaultType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    createSkill.mutate(formData, {
      onSuccess: () => {
        setOpen(false);
        setFormData({ name: "", type: defaultType, level: "beginner", mode: "online" });
      }
    });
  };

  const isWanted = formData.type === "WANTED";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ? (
          trigger
        ) : (
          <Button className={isWanted ? "bg-secondary hover:bg-secondary/90 shadow-md" : "shadow-md shadow-primary/20"}>
            <Plus className="w-4 h-4 mr-2" />
            {defaultType === "WANTED" ? "Request a Skill" : "Add Skill"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className={`p-2 rounded-lg ${isWanted ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'}`}>
              {isWanted ? <BookOpen className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            </div>
            <DialogTitle className="text-xl font-bold font-display">
              {isWanted ? "Request a Skill to Learn" : "Offer a Skill You Can Teach"}
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            {isWanted 
              ? "Add a skill you want to learn so other community members can connect and propose swaps."
              : "Share a skill or knowledge you can trade with others in the community."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Skill Name</Label>
            <Input 
              placeholder={isWanted ? "e.g. React Frontend, Guitar, Conversational Spanish" : "e.g. Python, Graphic Design, Video Editing"} 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="bg-background"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Skill Type</Label>
              <Select 
                value={formData.type} 
                onValueChange={(v: "OFFERED" | "WANTED") => setFormData({ ...formData, type: v })}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OFFERED">I Offer This (Teach)</SelectItem>
                  <SelectItem value="WANTED">I Want This (Learn)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Target Level</Label>
              <Select 
                value={formData.level} 
                onValueChange={(v: "beginner" | "intermediate" | "expert") => setFormData({ ...formData, level: v })}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Preferred Mode</Label>
            <Select 
              value={formData.mode} 
              onValueChange={(v: "online" | "offline") => setFormData({ ...formData, mode: v })}
            >
              <SelectTrigger className="bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="online">Online (Video sessions)</SelectItem>
                <SelectItem value="offline">Offline / In-person</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            type="submit" 
            className={`w-full mt-2 ${isWanted ? 'bg-secondary hover:bg-secondary/90' : ''}`}
            disabled={createSkill.isPending || !formData.name.trim()}
          >
            {createSkill.isPending 
              ? "Saving..." 
              : isWanted ? "Submit Skill Request" : "Add Offered Skill"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
