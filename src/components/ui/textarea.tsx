import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-[88px] w-full resize-y rounded-xl border bg-white px-4 py-3 text-base text-gray-900",
          "placeholder:text-gray-400",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1",
          "disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60",
          error
            ? "border-red-400 focus-visible:ring-red-500"
            : "border-gray-200 hover:border-gray-300",
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";
