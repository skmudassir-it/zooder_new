"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { TweetWithUser, TrendingTopic } from "@/lib/types";
import TweetCard from "@/components/TweetCard";

export default function ExplorePage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [trending, setTrending] = useState<TrendingTopic[]>([]);
  const [results, setResults] = useState<TweetWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce search query
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [query]);

  const fetchExplore = useCallback(async (q: string) => {
    try {
      setLoading(true);
      const url = q.trim() ? `/api/explore?q=${encodeURIComponent(q.trim())}` : "/api/explore";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load explore data");
      const data = await res.json();
      setTrending(data.trending || []);
      setResults(data.results || []);
      setError("");
    } catch (err) {
      setError("Failed to load explore data. Make sure the dev server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExplore(debouncedQuery);
  }, [debouncedQuery, fetchExplore]);

  const handleLike = async (tweetId: string) => {
    try {
      await fetch(`/api/tweets/${tweetId}/like`, { method: "POST" });
    } catch {
      fetchExplore(debouncedQuery);
    }
  };

  return (
    <>
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-white">Explore</h1>
        </div>
        {/* Search input */}
        <div className="px-4 pb-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg className="w-5 h-5 text-zinc-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Zooder"
              className="w-full bg-zinc-900 text-white placeholder-zinc-500 rounded-full py-2.5 pl-10 pr-4 text-[15px] outline-none border border-transparent focus:border-sky-500 focus:bg-black transition-colors"
            />
          </div>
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
      ) : debouncedQuery.trim() ? (
        /* Search results */
        results.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
            <p className="text-2xl font-bold mb-2">No results found</p>
            <p>Try different keywords</p>
          </div>
        ) : (
          <div>
            {results.map((tweet) => (
              <TweetCard key={tweet.id} tweet={tweet} onLike={handleLike} />
            ))}
          </div>
        )
      ) : (
        /* Trending topics */
        <div>
          <div className="px-4 py-3 border-b border-zinc-800">
            <h2 className="text-xl font-bold text-white">Trends for you</h2>
          </div>
          {trending.map((topic) => (
            <div
              key={topic.id}
              className="px-4 py-3 border-b border-zinc-800 hover:bg-zinc-900/50 transition-colors cursor-pointer"
            >
              <div className="text-[13px] text-zinc-500">{topic.category}</div>
              <div className="font-bold text-white text-[15px] mt-0.5">
                {topic.topic}
              </div>
              <div className="text-[13px] text-zinc-500 mt-0.5">
                {topic.tweetCount.toLocaleString()} tweets
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
