import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, BookOpen, FileEdit, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WorkingText } from "@/components/Motion";
import { supabase } from "@/integrations/supabase/client";
import { MIN_WORDS, countWords, feedbackRequest, strayQuotes } from "@/lib/essayFeedback";

export default function EssayCoach() {
  const navigate = useNavigate();
  const [school, setSchool] = useState("");
  const [prompt, setPrompt] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<{ feedback: string; stray: number } | null>(null);

  const words = countWords(draft);

  const getFeedback = async () => {
    setLoading(true);
    setFailed(false);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke("application-assistant", {
        body: { type: "chat", content: feedbackRequest(prompt), essayDraft: draft.trim(), schoolName: school.trim() || undefined },
      });
      if (error) throw error;
      if (typeof data?.result !== "string" || !data.result.trim()) throw new Error("The feedback came back empty");
      setResult({ feedback: data.result, stray: strayQuotes(data.result, draft).length });
    } catch (e) {
      console.error("Essay feedback failed:", e);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        <Button variant="ghost" onClick={() => navigate("/ai-tools")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to AI Tools
        </Button>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Essay Coach</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl mx-auto">
            Get AI feedback on your own draft: what works, what to work on, and which lines to look at again.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" /> The question
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="essay-school">School (optional)</Label>
                  <Input id="essay-school" value={school} maxLength={120} onChange={(e) => setSchool(e.target.value)} placeholder="e.g. The Peddie School" className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="essay-prompt">Essay question (optional)</Label>
                  <Textarea id="essay-prompt" value={prompt} maxLength={1000} onChange={(e) => setPrompt(e.target.value)} placeholder="Copy it from your application" className="mt-1.5 min-h-[80px]" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileEdit className="h-5 w-5 text-primary" /> <label htmlFor="essay-draft">Your draft</label>
                </CardTitle>
                <span className="text-sm tabular-nums text-muted-foreground">{words} {words === 1 ? "word" : "words"}</span>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  id="essay-draft"
                  placeholder="Paste or type your essay here"
                  className="min-h-[260px] leading-relaxed p-4"
                  maxLength={12000}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <Button onClick={getFeedback} disabled={loading || words < MIN_WORDS} className="w-full" size="lg">
                  {loading ? "Reading your draft" : "Get feedback"}
                </Button>
                <p className="text-sm text-muted-foreground">
                  {words < MIN_WORDS ? `Write at least ${MIN_WORDS} words first. ` : ""}Your draft is sent to an AI service to write the feedback.
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-5" aria-live="polite">
            {result ? (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Feedback on your draft</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.stray > 0 && (
                    <p className="rounded-md border border-amber-500 p-3 text-sm text-amber-700">
                      {result.stray === 1 ? "One line quoted below isn't" : `${result.stray} lines quoted below aren't`} word for word from your draft, so check before you change anything.
                    </p>
                  )}
                  <div className="space-y-3 text-sm leading-relaxed text-foreground [&_h2:not(:first-child)]:pt-3 [&_h2]:text-base [&_h2]:font-bold [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5"><ReactMarkdown>{result.feedback}</ReactMarkdown></div>
                  <p className="border-t pt-3 text-sm text-muted-foreground">AI can be wrong. Show your draft to a teacher or counselor too.</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="min-h-[200px] flex items-center justify-center p-8 text-center">
                {loading ? (
                  <WorkingText className="font-semibold">Reading your draft</WorkingText>
                ) : failed ? (
                  <div role="alert" className="space-y-3">
                    <p className="font-semibold text-foreground">We couldn't get feedback just now.</p>
                    <p className="text-sm text-muted-foreground">Your draft is still here. Try again in a minute.</p>
                    <Button variant="outline" onClick={getFeedback}>Try again</Button>
                  </div>
                ) : (
                  <div className="space-y-3 text-muted-foreground">
                    <BookOpen className="h-10 w-10 mx-auto" aria-hidden="true" />
                    <p className="text-sm">Your feedback will show here.</p>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
