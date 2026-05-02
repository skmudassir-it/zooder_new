"use client";

import { useState, useEffect, useCallback } from "react";
import { TweetWithUser } from "@/lib/types";
import TweetCard from "./TweetCard";

export default function Feed() {
  const [tweets, setTweets] = useState<TweetWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTweets = useCallback(async () => {
    try {
      const res = await fetch("/api/tweets");
      if (!res.ok) throw new Error("Failed to load tweets");
      const data = await res.json();
      setTweets(data);
      setError("");
    } catch (err) {
      setError("Failed to load tweets. Make sure the dev server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTweets();
  }, [fetchTweets]);

  const handleLike = async (tweetId: string) => {
    try {
      await fetch(`/api/tweets/${tweetId}/like`, { method: "POST" });
    } catch {
      // Revert on error — refetch to sync
      fetchTweets();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-zinc-500">{error}</p>
      </div>
    );
  }

  if (tweets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
        <p className="text-2xl font-bold mb-2">No tweets yet</p>
        <p>Be the first to post something!</p>
      </div>
    );
  }

  return (
    <div>
      {tweets.map((tweet) => (
        <TweetCard key={tweet.id} tweet={tweet} onLike={handleLike} />
      ))}
    </div>
  );
}
