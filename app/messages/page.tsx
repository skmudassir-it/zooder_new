"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { User } from "@/lib/types";

interface ConversationWithUsers {
  id: string;
  participants: User[];
  lastMessage: {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    createdAt: string;
  };
  updatedAt: string;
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

export default function MessagesPage() {
  const [conversations, setConversations] = useState<ConversationWithUsers[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/conversations");
      if (!res.ok) throw new Error("Failed to load conversations");
      const data = await res.json();
      setConversations(data);
      setError("");
    } catch (err) {
      setError("Failed to load conversations. Make sure the dev server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const getOtherParticipant = (participants: User[]): User | undefined => {
    // Current user is user-1 ("shaik"), so find the other participant
    return participants.find((p) => p.id !== "user-1");
  };

  return (
    <>
      {/* Sticky header */}
      <div className="sticky top-0 z-10 bg-black/80 backdrop-blur-sm border-b border-zinc-800">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold text-white">Messages</h1>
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
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <p className="text-2xl font-bold mb-2">No messages yet</p>
          <p>Start a conversation to see it here.</p>
        </div>
      ) : (
        <div>
          {conversations.map((conv) => {
            const other = getOtherParticipant(conv.participants);
            if (!other) return null;
            return (
              <Link
                key={conv.id}
                href={`/messages/${conv.id}`}
                className="flex gap-3 px-4 py-3 border-b border-zinc-800 hover:bg-zinc-900/50 transition-colors"
              >
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 rounded-full bg-zinc-700 overflow-hidden">
                    <img
                      src={other.avatarUrl}
                      alt={other.displayName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-1">
                      <span className="font-bold text-white text-[15px]">
                        {other.displayName}
                      </span>
                      <span className="text-zinc-500 text-[15px]">
                        @{other.username}
                      </span>
                    </div>
                    <span className="text-zinc-500 text-[13px] flex-shrink-0 ml-2">
                      {timeAgo(conv.lastMessage.createdAt)}
                    </span>
                  </div>
                  <p className="text-zinc-500 text-[15px] mt-0.5 truncate">
                    {conv.lastMessage.content}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
