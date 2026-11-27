import { Skill, User } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Globe, MapPin, Trash2, ArrowRightLeft, GraduationCap } from "lucide-react";

interface SkillCardProps {
  skill: Skill & { user?: User };
  isOwner?: boolean;
  onDelete?: () => void;
  onRequestSwap?: () => void;
  actionLabel?: string;
}

export function SkillCard({ skill, isOwner, onDelete, onRequestSwap, actionLabel }: SkillCardProps) {
  const isOffered = skill.type === "OFFERED";
  
  const defaultLabel = isOffered ? "Request Swap" : "Offer to Teach";
  const buttonLabel = actionLabel || defaultLabel;

  return (
    <Card className="overflow-hidden border-border hover:shadow-lg transition-all duration-300 group flex flex-col justify-between">
      <div>
        <CardHeader className="p-0">
          <div className={`h-2 w-full ${isOffered ? "bg-gradient-to-r from-primary to-blue-400" : "bg-gradient-to-r from-secondary to-purple-400"}`} />
        </CardHeader>
        <CardContent className="p-6 pb-2">
          <div className="flex justify-between items-start mb-3">
            <Badge variant={isOffered ? "default" : "secondary"} className="text-xs font-semibold">
              {isOffered ? "Offers" : "Requests"}
            </Badge>
            <Badge variant="outline" className="capitalize text-xs font-medium">
              {skill.level}
            </Badge>
          </div>
          
          <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors text-foreground line-clamp-1">
            {skill.name}
          </h3>
          
          {skill.user && (
            <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{skill.user.name || skill.user.username}</span>
              {skill.user.location && (
                <>
                  <span className="text-xs">•</span>
                  <div className="flex items-center gap-1">
                    <MapPin size={12} />
                    <span>{skill.user.location}</span>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-3">
            {skill.mode === "online" ? <Globe size={14} className="text-primary" /> : <MapPin size={14} className="text-secondary" />}
            <span className="capitalize">{skill.mode} Sessions</span>
          </div>
        </CardContent>
      </div>
      
      <CardFooter className="p-6 pt-4 flex justify-end">
        {isOwner ? (
          <Button 
            variant="destructive" 
            size="sm" 
            className="w-full opacity-80 group-hover:opacity-100 transition-opacity"
            onClick={onDelete}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Skill
          </Button>
        ) : (
          onRequestSwap && (
            <Button 
              size="sm" 
              className={`w-full text-white font-medium shadow-sm transition-all ${
                isOffered 
                  ? "bg-primary hover:bg-primary/90" 
                  : "bg-secondary hover:bg-secondary/90"
              }`}
              onClick={onRequestSwap}
            >
              {isOffered ? (
                <ArrowRightLeft className="w-4 h-4 mr-2" />
              ) : (
                <GraduationCap className="w-4 h-4 mr-2" />
              )}
              {buttonLabel}
            </Button>
          )
        )}
      </CardFooter>
    </Card>
  );
}
