import { useEffect, useRef, useState, type ReactNode } from "react";
import { tilt } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Words that rise in reading order, once. Screen readers get the sentence whole. */
export function RevealText({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <span key={i}>
            {i > 0 && " "}
            <span className="word-in" style={{ animationDelay: `${Math.min(i * 45, 500)}ms` }}>{word}</span>
          </span>
        ))}
      </span>
    </>
  );
}

/** A number whose changed digits drop into place. */
export function PopNumber({ value }: { value: string | number }) {
  const next = String(value);
  const [shown, setShown] = useState({ now: next, before: "" });
  if (shown.now !== next) setShown({ now: next, before: shown.now });
  const before = shown.now === next ? shown.before : shown.now;
  const off = next.length - before.length;
  return (
    <span>
      <span className="sr-only">{next}</span>
      <span aria-hidden="true">
        {[...next].map((digit, i) => (
          <span key={`${i}-${digit}`} className={before[i - off] === digit ? "inline-block" : "digit-in"} style={{ animationDelay: `${i * 35}ms` }}>
            {digit}
          </span>
        ))}
      </span>
    </span>
  );
}

/** What is being worked on, in words, with light passing over them. */
export function WorkingText({ children, className }: { children: ReactNode; className?: string }) {
  return <span role="status" className={cn("shimmer-text", className)}>{children}</span>;
}

/** Tips a few degrees toward the finger or the mouse, and settles when it leaves. */
export function Tilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? tilt(ref.current, 6) : undefined), []);
  return <div ref={ref} className={className}>{children}</div>;
}

/** A tick that draws itself. */
export function DrawnCheck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("draw-check h-5 w-5", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path pathLength={1} d="M12 3a9 9 0 1 1 0 18a9 9 0 0 1 0-18" />
      <path pathLength={1} d="M7.8 12.4l2.9 2.9l5.6-6" />
    </svg>
  );
}
