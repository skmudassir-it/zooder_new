"use client";

import { TweetWithUser } from "@/lib/types";
import { useState } from "react";
import Image from "next/image";

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function TweetCard({
  tweet,
  onLike,
}: {
  tweet: TweetWithUser;
  onLike: (id: string) => void;
}) {
  const [optimisticLiked, setOptimisticLiked] = useState(tweet.isLiked);
  const [optimisticCount, setOptimisticCount] = useState(tweet.likeCount);

  const handleLike = () => {
    const newLiked = !optimisticLiked;
    setOptimisticLiked(newLiked);
    setOptimisticCount((c) => (newLiked ? c + 1 : c - 1));
    onLike(tweet.id);
  };

  return (
    <div className="flex gap-3 px-4 py-3 border-b border-zinc-800 hover:bg-zinc-900/50 transition-colors">
      {/* Avatar */}
      <div className="flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-zinc-700 overflow-hidden">
          <img
            src={tweet.user.avatarUrl}
            alt={tweet.user.displayName}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* User info */}
        <div className="flex items-baseline gap-1 flex-wrap">
          <span className="font-bold text-white text-[15px] hover:underline cursor-pointer">
            {tweet.user.displayName}
          </span>
          <span className="text-zinc-500 text-[15px]">
            @{tweet.user.username}
          </span>
          <span className="text-zinc-500 text-[15px]">·</span>
          <span className="text-zinc-500 text-[15px]">{timeAgo(tweet.createdAt)}</span>
        </div>

        {/* Tweet text */}
        <p className="text-white text-[15px] mt-0.5 whitespace-pre-wrap break-words">
          {tweet.content}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-12 mt-2 -ml-2">
          {/* Comment (placeholder) */}
          <button className="group flex items-center gap-1 text-zinc-500 hover:text-sky-500 transition-colors">
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current">
              <path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.21-.882 4.21-2.3 5.66l-2.876 2.876a1.75 1.75 0 0 1-2.5-.01l-1.87-1.87c-.19-.19-.46-.28-.74-.25-1.37.15-2.81.45-4.28.92a.75.75 0 0 1-.88-1.04c.71-1.73 1.14-3.62 1.24-5.54a1.81 1.81 0 0 0-.46-1.36A7.97 7.97 0 0 1 1.75 10zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 1.64.67 3.19 1.85 4.32a3.79 3.79 0 0 1 .94 2.84c-.07.79-.19 0.58-.35 1.42.93-.23 1.87-.42 2.82-.53a2.76 2.76 0 0 1 2.06.72l1.87 1.87c.2.2.53.21.74.01l2.88-2.88c1.07-1.1 1.73-2.59 1.73-4.23 0-3.38-2.74-6.13-6.13-6.13H9.756z" />
            </svg>
          </button>

          {/* Retweet (placeholder) */}
          <button className="group flex items-center gap-1 text-zinc-500 hover:text-green-500 transition-colors">
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current">
              <path d="M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z" />
            </svg>
          </button>

          {/* Like */}
          <button
            onClick={handleLike}
            className={`group flex items-center gap-1 transition-colors ${
              optimisticLiked ? "text-pink-500" : "text-zinc-500 hover:text-pink-500"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className={`w-[18px] h-[18px] ${
                optimisticLiked ? "fill-pink-500" : "fill-current"
              }`}
            >
              <path d="M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z" />
            </svg>
            <span className="text-[13px]">{optimisticCount}</span>
          </button>

          {/* Share (placeholder) */}
          <button className="group flex items-center gap-1 text-zinc-500 hover:text-sky-500 transition-colors">
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-current">
              <path d="M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
