import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useSavedSchools, useSaveSchool, useUnsaveSchool } from "@/hooks/useSavedSchools";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface SaveSchoolButtonProps {
  schoolId: string;
  variant?: "icon" | "full";
  className?: string;
}

export function SaveSchoolButton({ schoolId, variant = "icon", className }: SaveSchoolButtonProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: savedSchools } = useSavedSchools();
  const saveSchool = useSaveSchool();
  const unsaveSchool = useUnsaveSchool();

  const isSaved = savedSchools?.some((s) => s.school_id === schoolId) ?? false;
  const isLoading = saveSchool.isPending || unsaveSchool.isPending;

  // Only a save made here gets the heartbeat, never a heart that was already full when the page opened
  const [burst, setBurst] = useState(false);
  const asked = useRef(false);
  useEffect(() => {
    setBurst(isSaved && asked.current);
    asked.current = false;
  }, [isSaved]);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate("/auth");
      return;
    }

    if (isSaved) {
      unsaveSchool.mutate(schoolId);
    } else {
      asked.current = true;
      saveSchool.mutate({ schoolId });
    }
  };

  if (variant === "icon") {
    return (
      <Button
        variant="outline"
        size="icon"
        onClick={handleClick}
        disabled={isLoading}
        className={className}
        aria-pressed={isSaved}
        aria-label={isSaved ? "Remove from saved schools" : "Save school"}
        title={isSaved ? "Remove from saved" : "Save school"}
      >
        <span className="relative inline-flex">
          <Heart
            className={cn(
              "transition-colors",
              isSaved ? "fill-red-700 text-red-700" : "text-foreground",
              burst && "heart-beat"
            )}
          />
          {burst && <span className="heart-ring text-red-700" aria-hidden="true" />}
        </span>
      </Button>
    );
  }

  return (
    <Button
      variant={isSaved ? "secondary" : "outline"}
      onClick={handleClick}
      disabled={isLoading}
      className={className}
    >
      <Heart
        className={cn(
          "mr-2 h-4 w-4",
          isSaved ? "fill-red-500 text-red-700" : "",
          burst && "heart-beat"
        )}
      />
      {isSaved ? "Saved" : "Save School"}
    </Button>
  );
}
