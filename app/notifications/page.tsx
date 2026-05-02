"use client";

import { useState, useEffect, useCallback } from "react";
import { TweetWithUser } from "@/lib/types";

interface NotificationWithUser {
  id: string;
  type: "like" | "follow" | "retweet" | "reply" | "mention";
  fromUserId: string;
  tweetId?: string;
  content?: string;
  read: boolean;
  createdAt: string;
  fromUser: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
  };
}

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

const notificationIcons: Record<string, string> = {
  like: "❤️",
  follow: "👤",
  retweet: "🔁",
  reply: "💬",
  mention: "@",
};

const notificationText: Record<string, string> = {
  like: "liked your tweet",
  follow: "followed you",
  retweet: "retweeted your tweet",
  reply: "replied to your tweet",
  mention: "mentioned you",
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationWithUser[]>([]);
  const [tweetPreviews, setTweetPreviews] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTweetContent = useCallback(async (tweetId: string): Promise<string> => {
    try {
      const res = await fetch("/api/tweets");
      if (!res.ok) return "";
      const tweets: TweetWithUser[] = await res.json();
      const tweet = tweets.find((t) => t.id === tweetId);
      return tweet?.content || "";
    } catch {
      return "";
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/notifications");
        if (!res.ok) throw new Error("Failed to load notifications");
        const data: NotificationWithUser[] = await res.json();
        setNotifications(data);

        // Fetch tweet previews for notifications with tweetId
        const previews: Record<string, string> = {};
        for (const n of data) {
          if (n.tweetId && !previews[n.tweetId]) {
            const content = await fetchTweetContent(n.tweetId);
            if (content) previews[n.tweetId] = content;
          }
        }
        setTweetPreviews(previews);
        setError("");
      } catch (err) {
        setError("Failed to load notifications. Make sure the dev server is running.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [fetchTweetContent]);

  if (loading) {
    return (
      <>
        <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
          <div className="px-4 py-3">
            <h1 className="text-xl font-bold text-white">Notifications</h1>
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
            <h1 className="text-xl font-bold text-white">Notifications</h1>
          </div>
        </div>
        <div className="flex items-center justify-center py-20">
          <p className="text-zinc-500">{error}</p>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-white">Notifications</h1>
        </div>
      </div>

      {/* Notifications list */}
      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <p className="text-2xl font-bold mb-2">No notifications yet</p>
          <p>When someone interacts with you, you'll see it here.</p>
        </div>
      ) : (
        <div>
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`flex gap-3 px-4 py-3 border-b border-zinc-800 hover:bg-zinc-900/50 transition-colors ${
                n.read ? "" : "bg-zinc-900/30"
              }`}
            >
              {/* Icon */}
              <div className="flex-shrink-0 w-8 flex justify-center pt-1 text-lg">
                {notificationIcons[n.type] || "•"}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-zinc-700 overflow-hidden mb-1">
                  <img
                    src={n.fromUser.avatarUrl}
                    alt={n.fromUser.displayName}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Notification text */}
                <div className="text-[15px] text-white">
                  <span className="font-bold hover:underline cursor-pointer">
                    {n.fromUser.displayName}
                  </span>{" "}
                  {notificationText[n.type] || "interacted with you"}
                </div>

                {/* Timestamp */}
                <div className="text-[13px] text-zinc-500 mt-0.5">
                  {timeAgo(n.createdAt)}
                </div>

                {/* Tweet preview */}
                {n.tweetId && tweetPreviews[n.tweetId] && (
                  <div className="mt-2 p-3 border border-zinc-700 rounded-lg text-zinc-400 text-[14px]">
                    {tweetPreviews[n.tweetId].length > 100
                      ? tweetPreviews[n.tweetId].slice(0, 100) + "..."
                      : tweetPreviews[n.tweetId]}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
