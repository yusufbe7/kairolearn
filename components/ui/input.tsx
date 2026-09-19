import * as React from "react";
import { cn } from "@/lib/utils";

const fieldBase =
  "w-full rounded-[10px] border border-input bg-white/[0.03] px-3 text-[13px] text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-dim focus:border-brand/45 focus:shadow-[0_0_0_3px_rgba(147,171,255,0.1)] disabled:opacity-50 [color-scheme:dark]";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(fieldBase, "h-9", className)} {...props} />
));
Input.displayName = "Input";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(fieldBase, "py-2.5", className)}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Input, Textarea, fieldBase };
