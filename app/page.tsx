"use client";

import TweetComposer from "@/components/TweetComposer";
import Feed from "@/components/Feed";
import { useState, useCallback } from "react";

export default function Home() {
  const [feedKey, setFeedKey] = useState(0);

  const handleNewTweet = useCallback(() => {
    setFeedKey((k) => k + 1); // re-mount Feed to re-fetch
  }, []);

  return (
    <>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-white">Home</h1>
        </div>
      </div>

      {/* Composer */}
      <TweetComposer onTweet={handleNewTweet} />

      {/* Feed */}
      <Feed key={feedKey} />
    </>
  );
}
