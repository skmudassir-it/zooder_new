"use client";

import { useState, useRef, FormEvent } from "react";
import { CURRENT_USER_ID, users } from "@/lib/store";

export default function TweetComposer({ onTweet }: { onTweet: () => void }) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const user = users.get(CURRENT_USER_ID)!;
  const charsLeft = 280 - content.length;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed || isSubmitting) return;
    if (trimmed.length > 280) {
      setError("Tweet must be 280 characters or less");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/tweets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to post");
      }

      setContent("");
      onTweet();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="px-4 py-3 border-b border-zinc-800">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-zinc-700 overflow-hidden">
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Input */}
          <div className="flex-1 min-w-0">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={handleKeyDown}
              placeholder="What is happening?!"
              rows={3}
              maxLength={300}
              className="w-full bg-transparent text-white text-xl placeholder-zinc-500 resize-none outline-none"
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex items-center justify-between mt-2 ml-[52px]">
          {/* Character count */}
          <div className="flex items-center gap-4">
            {content.length > 0 && (
              <div
                className={`text-sm ${
                  charsLeft < 0
                    ? "text-red-500"
                    : charsLeft <= 20
                    ? "text-yellow-500"
                    : "text-zinc-500"
                }`}
              >
                {charsLeft}
              </div>
            )}
            {error && (
              <span className="text-sm text-red-500">{error}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={!content.trim() || isSubmitting || content.length > 280}
            className="px-5 py-1.5 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-[15px] rounded-full transition-colors"
          >
            {isSubmitting ? "Posting..." : "Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
