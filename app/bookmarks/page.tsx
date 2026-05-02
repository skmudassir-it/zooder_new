"use client";

import { useState, useEffect, useCallback } from "react";
import { TweetWithUser } from "@/lib/types";
import TweetCard from "@/components/TweetCard";

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<TweetWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookmarks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/bookmarks");
      if (!res.ok) throw new Error("Failed to load bookmarks");
      const data = await res.json();
      setBookmarks(data);
      setError("");
    } catch (err) {
      setError("Failed to load bookmarks. Make sure the dev server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const handleLike = async (tweetId: string) => {
    try {
      await fetch(`/api/tweets/${tweetId}/like`, { method: "POST" });
    } catch {
      fetchBookmarks();
    }
  };

  return (
    <>
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-white">Bookmarks</h1>
          <p className="text-[13px] text-zinc-500 mt-0.5">Saved tweets</p>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="flex items-center justify-center py-20">
          <p className="text-zinc-500">{error}</p>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <div className="mb-4">
            <svg viewBox="0 0 24 24" className="w-12 h-12 fill-current text-zinc-600">
              <path d="M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z" />
            </svg>
          </div>
          <p className="text-2xl font-bold mb-2">No bookmarks yet</p>
          <p className="text-center max-w-xs">
            When you bookmark a tweet, it will show up here for easy access later.
          </p>
        </div>
      ) : (
        <div>
          {bookmarks.map((tweet) => (
            <TweetCard key={tweet.id} tweet={tweet} onLike={handleLike} />
          ))}
        </div>
      )}
    </>
  );
}
