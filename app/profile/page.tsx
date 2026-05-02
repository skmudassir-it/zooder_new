"use client";

import { useState, useEffect, useCallback } from "react";
import { TweetWithUser, User } from "@/lib/types";
import TweetCard from "@/components/TweetCard";

interface ProfileUser extends User {
  tweetCount: number;
  followerCount: number;
  followingCount: number;
}

type TabType = "tweets" | "replies" | "media" | "likes";

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [tweets, setTweets] = useState<TweetWithUser[]>([]);
  const [likedTweets, setLikedTweets] = useState<TweetWithUser[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("tweets");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/users/shaik");
      if (!res.ok) throw new Error("Failed to load profile");
      const data = await res.json();
      setProfile(data);
      return data;
    } catch {
      setError("Failed to load profile. Make sure the dev server is running.");
      return null;
    }
  }, []);

  const fetchTweets = useCallback(async () => {
    try {
      const res = await fetch("/api/users/shaik/tweets");
      if (!res.ok) throw new Error("Failed to load tweets");
      const data = await res.json();
      setTweets(data);
    } catch {
      // Silently fail
    }
  }, []);

  const fetchLikedTweets = useCallback(async () => {
    try {
      // Get all tweets and filter by liked status
      const res = await fetch("/api/tweets");
      if (!res.ok) return;
      const allTweets: TweetWithUser[] = await res.json();
      setLikedTweets(allTweets.filter((t) => t.isLiked));
    } catch {
      // Silently fail
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await fetchProfile();
      await fetchTweets();
      await fetchLikedTweets();
      setLoading(false);
    };
    load();
  }, [fetchProfile, fetchTweets, fetchLikedTweets]);

  const handleLike = async (tweetId: string) => {
    try {
      await fetch(`/api/tweets/${tweetId}/like`, { method: "POST" });
      // Refetch to sync state
      fetchTweets();
      fetchLikedTweets();
    } catch {
      fetchTweets();
    }
  };

  const tabs: { key: TabType; label: string }[] = [
    { key: "tweets", label: "Tweets" },
    { key: "replies", label: "Replies" },
    { key: "media", label: "Media" },
    { key: "likes", label: "Likes" },
  ];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  };

  if (loading && !profile) {
    return (
      <>
        <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
          <div className="px-4 py-3">
            <h1 className="text-xl font-bold text-white">Profile</h1>
          </div>
        </div>
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
          <div className="px-4 py-3">
            <h1 className="text-xl font-bold text-white">Profile</h1>
          </div>
        </div>
        <div className="flex items-center justify-center py-20">
          <p className="text-zinc-500">{error}</p>
        </div>
      </>
    );
  }

  const displayTweets = activeTab === "likes" ? likedTweets : tweets;

  return (
    <>
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="px-4 py-3">
          <h1 className="text-lg font-bold text-white">
            {profile?.displayName || "Profile"}
          </h1>
          <p className="text-[13px] text-zinc-500">
            {displayTweets.length} {activeTab === "likes" ? "Likes" : "Tweets"}
          </p>
        </div>
      </div>

      {/* Cover image */}
      <div className="h-48 bg-gradient-to-r from-zinc-800 to-zinc-700 overflow-hidden">
        {profile?.headerUrl && (
          <img
            src={profile.headerUrl}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Avatar */}
      <div className="px-4">
        <div className="w-28 h-28 rounded-full bg-zinc-700 overflow-hidden -mt-14 border-4 border-black">
          <img
            src={profile?.avatarUrl || ""}
            alt={profile?.displayName || ""}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* User info */}
      <div className="px-4 mt-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              {profile?.displayName}
            </h2>
            <p className="text-zinc-500 text-[15px]">@{profile?.username}</p>
          </div>
        </div>

        {profile?.bio && (
          <p className="text-white text-[15px] mt-3 whitespace-pre-wrap">
            {profile.bio}
          </p>
        )}

        <div className="flex flex-wrap gap-4 mt-3 text-[15px] text-zinc-500">
          {profile?.location && (
            <span>📍 {profile.location}</span>
          )}
          {profile?.website && (
            <a
              href={profile.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-500 hover:underline"
            >
              🔗 {profile.website}
            </a>
          )}
          {profile?.joinedDate && (
            <span>📅 Joined {formatDate(profile.joinedDate)}</span>
          )}
        </div>

        <div className="flex gap-5 mt-3">
          <span className="text-[15px] text-white">
            <span className="font-bold">{profile?.followingCount || 0}</span>{" "}
            <span className="text-zinc-500">Following</span>
          </span>
          <span className="text-[15px] text-white">
            <span className="font-bold">{profile?.followerCount || 0}</span>{" "}
            <span className="text-zinc-500">Followers</span>
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800 mt-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-3 text-[15px] font-medium text-center transition-colors hover:bg-zinc-900/50 relative ${
              activeTab === tab.key ? "text-white" : "text-zinc-500"
            }`}
          >
            {tab.label}
            {activeTab === tab.key && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-sky-500 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {displayTweets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <p className="text-2xl font-bold mb-2">
            {activeTab === "likes" ? "No likes yet" : "No tweets yet"}
          </p>
          <p>
            {activeTab === "likes"
              ? "When you like a tweet, it will show up here."
              : "Your tweets will show up here."}
          </p>
        </div>
      ) : (
        <div>
          {displayTweets.map((tweet) => (
            <TweetCard key={tweet.id} tweet={tweet} onLike={handleLike} />
          ))}
        </div>
      )}
    </>
  );
}
