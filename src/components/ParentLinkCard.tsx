import { useState } from "react";
import { Users, Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/utils";

/**
 * Lets a student create a one-time code for a parent's account. The parent enters it on
 * the Parent Dashboard to see this student's progress. A new code replaces the old one.
 */
export function ParentLinkCard() {
  const { toast } = useToast();
  const [code, setCode] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const createCode = async () => {
    setCreating(true);
    const { data, error } = await supabase.rpc("create_parent_link_code");
    setCreating(false);
    const row = Array.isArray(data) ? data[0] : null;
    if (error || !row) {
      toast({
        title: "Couldn't create a code",
        description: error ? getErrorMessage(error) : "Please try again",
        variant: "destructive",
      });
      return;
    }
    setCode(row.code);
    setExpiresAt(row.expires_at);
  };

  const copyCode = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      toast({ title: "Code copied" });
    } catch {
      toast({ title: "Copy didn't work", description: "Select the code and copy it by hand." });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-primary" />
          <CardTitle className="text-lg">Link a parent</CardTitle>
        </div>
        <CardDescription>
          Give this code to a parent so they can follow your progress on their Parent Dashboard.
          They'll see your essays, checklists, saved schools and practice results.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {code ? (
          <div className="flex items-center gap-3">
            <span className="font-mono text-2xl tracking-widest" aria-label="Parent link code">
              {code}
            </span>
            <Button variant="outline" size="sm" onClick={copyCode}>
              <Copy className="h-4 w-4 mr-1" />
              Copy
            </Button>
          </div>
        ) : null}
        {code && expiresAt ? (
          <p className="text-sm text-muted-foreground">
            Works once, until {new Date(expiresAt).toLocaleDateString()}.
          </p>
        ) : null}
        <Button onClick={createCode} disabled={creating} variant={code ? "outline" : "default"}>
          {creating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
          {code ? "Make a new code" : "Create a code"}
        </Button>
      </CardContent>
    </Card>
  );
}
