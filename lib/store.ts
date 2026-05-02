// In-memory data store — will be replaced with a real database later
import { Tweet, User, Conversation, Message, Notification, TrendingTopic } from "./types";

// ─── Users ───────────────────────────────────────────────────────────────
export const users: Map<string, User> = new Map([
  [
    "user-1",
    {
      id: "user-1",
      username: "shaik",
      displayName: "Shaik",
      avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Shaik",
      headerUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Banner1",
      bio: "Building Zooder. Full-stack developer & AI enthusiast.",
      location: "Everywhere",
      website: "https://zooder.app",
      joinedDate: "2024-01-15T00:00:00.000Z",
      following: ["user-2", "user-3"],
      followers: ["user-2"],
    },
  ],
  [
    "user-2",
    {
      id: "user-2",
      username: "elonmusk",
      displayName: "Elon Musk",
      avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Elon",
      headerUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Banner2",
      bio: "Mars & Cars & AI",
      location: "Austin, TX",
      website: "https://x.com",
      joinedDate: "2009-06-02T00:00:00.000Z",
      following: ["user-1"],
      followers: ["user-1", "user-3"],
    },
  ],
  [
    "user-3",
    {
      id: "user-3",
      username: "sundarpichai",
      displayName: "Sundar Pichai",
      avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Sundar",
      headerUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Banner3",
      bio: "CEO @ Google & Alphabet",
      location: "Mountain View, CA",
      website: "https://abc.xyz",
      joinedDate: "2014-10-24T00:00:00.000Z",
      following: ["user-1"],
      followers: ["user-1"],
    },
  ],
  [
    "user-4",
    {
      id: "user-4",
      username: "zooder",
      displayName: "Zooder",
      avatarUrl: "https://api.dicebear.com/9.x/notionists/svg?seed=Zooder",
      bio: "The official Zooder account. Share what's happening.",
      location: "The Cloud",
      website: "https://zooder.app",
      joinedDate: "2025-01-01T00:00:00.000Z",
      following: ["user-1"],
      followers: ["user-1", "user-2", "user-3"],
    },
  ],
]);

// ─── Tweets ──────────────────────────────────────────────────────────────
let tweetCounter = 6;
export const tweets: Tweet[] = [
  {
    id: "tweet-1",
    userId: "user-1",
    content: "Just built Zooder with Next.js! 🚀 Sharing what's happening — big things coming soon.",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    likes: ["user-2", "user-3"],
    retweetCount: 2,
    replyCount: 1,
    bookmarkedBy: ["user-2"],
  },
  {
    id: "tweet-2",
    userId: "user-2",
    content: "The future of AI is incredibly exciting. We're just scratching the surface of what's possible.",
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    likes: ["user-1"],
    retweetCount: 5,
    replyCount: 0,
    bookmarkedBy: [],
  },
  {
    id: "tweet-3",
    userId: "user-3",
    content: "AI should be helpful, bold, and responsible. That's how we approach it at Google.",
    createdAt: new Date(Date.now() - 10800000).toISOString(),
    likes: [],
    retweetCount: 0,
    replyCount: 0,
    bookmarkedBy: [],
  },
  {
    id: "tweet-4",
    userId: "user-4",
    content: "Welcome to Zooder! 🎉 A new place to share ideas, connect with people, and discover what's happening in the world.",
    createdAt: new Date(Date.now() - 18000000).toISOString(),
    likes: ["user-1", "user-2", "user-3"],
    retweetCount: 10,
    replyCount: 2,
    bookmarkedBy: ["user-1", "user-3"],
  },
  {
    id: "tweet-5",
    userId: "user-1",
    content: "Working on the Messages page. Real-time chat coming to Zooder soon!",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    likes: ["user-2"],
    retweetCount: 1,
    replyCount: 1,
    bookmarkedBy: [],
  },
  {
    id: "tweet-6",
    userId: "user-2",
    content: "When something is important enough, you do it even if the odds are not in your favor.",
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    likes: ["user-1", "user-3", "user-4"],
    retweetCount: 25,
    replyCount: 0,
    bookmarkedBy: ["user-1"],
  },
];

// ─── Conversations & Messages ────────────────────────────────────────────
let messageCounter = 0;
let conversationCounter = 2;

export const conversations: Conversation[] = [
  {
    id: "conv-1",
    participants: ["user-1", "user-2"],
    lastMessage: {
      id: "msg-3",
      conversationId: "conv-1",
      senderId: "user-2",
      content: "Looking great! Keep it up 🚀",
      createdAt: new Date(Date.now() - 1800000).toISOString(),
    },
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: "conv-2",
    participants: ["user-1", "user-4"],
    lastMessage: {
      id: "msg-6",
      conversationId: "conv-2",
      senderId: "user-4",
      content: "Let us know if you need anything!",
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];

export const messages: Message[] = [
  { id: "msg-1", conversationId: "conv-1", senderId: "user-1", content: "Hey Elon! Love what you're doing with xAI", createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: "msg-2", conversationId: "conv-1", senderId: "user-2", content: "Thanks! The future is going to be wild.", createdAt: new Date(Date.now() - 3000000).toISOString() },
  { id: "msg-3", conversationId: "conv-1", senderId: "user-2", content: "Looking great! Keep it up 🚀", createdAt: new Date(Date.now() - 1800000).toISOString() },
  { id: "msg-4", conversationId: "conv-2", senderId: "user-1", content: "Hey Zooder team! Loving the platform.", createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: "msg-5", conversationId: "conv-2", senderId: "user-4", content: "Glad to hear it! We're just getting started.", createdAt: new Date(Date.now() - 4800000).toISOString() },
  { id: "msg-6", conversationId: "conv-2", senderId: "user-4", content: "Let us know if you need anything!", createdAt: new Date(Date.now() - 3600000 * 2).toISOString() },
];

// ─── Notifications ───────────────────────────────────────────────────────
let notificationCounter = 7;
export const notifications: Notification[] = [
  { id: "notif-1", type: "like", fromUserId: "user-2", tweetId: "tweet-1", read: false, createdAt: new Date(Date.now() - 600000).toISOString() },
  { id: "notif-2", type: "follow", fromUserId: "user-3", read: false, createdAt: new Date(Date.now() - 1200000).toISOString() },
  { id: "notif-3", type: "retweet", fromUserId: "user-4", tweetId: "tweet-1", read: false, createdAt: new Date(Date.now() - 2400000).toISOString() },
  { id: "notif-4", type: "reply", fromUserId: "user-4", tweetId: "tweet-1", content: "Great work! Welcome to the family! 🎉", read: true, createdAt: new Date(Date.now() - 4800000).toISOString() },
  { id: "notif-5", type: "like", fromUserId: "user-4", tweetId: "tweet-5", read: true, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: "notif-6", type: "mention", fromUserId: "user-2", tweetId: "tweet-2", content: "Hey @shaik check out this new AI model!", read: true, createdAt: new Date(Date.now() - 172800000).toISOString() },
  { id: "notif-7", type: "like", fromUserId: "user-3", tweetId: "tweet-5", read: true, createdAt: new Date(Date.now() - 259200000).toISOString() },
];

// ─── Trending Topics ─────────────────────────────────────────────────────
export const trending: TrendingTopic[] = [
  { id: "trend-1", category: "Technology", topic: "Next.js", tweetCount: 125000 },
  { id: "trend-2", category: "Technology", topic: "AI", tweetCount: 98000 },
  { id: "trend-3", category: "Science", topic: "SpaceX Starship", tweetCount: 74000 },
  { id: "trend-4", category: "Entertainment", topic: "OpenAI", tweetCount: 65000 },
  { id: "trend-5", category: "Technology", topic: "TypeScript", tweetCount: 42000 },
  { id: "trend-6", category: "Business", topic: "Tesla", tweetCount: 38000 },
  { id: "trend-7", category: "Technology", topic: "Zooder", tweetCount: 15000 },
  { id: "trend-8", category: "Technology", topic: "React 19", tweetCount: 21000 },
];

// ─── Helpers ─────────────────────────────────────────────────────────────
export const CURRENT_USER_ID = "user-1";

export function getNextTweetId(): string {
  tweetCounter++;
  return `tweet-${tweetCounter}`;
}

export function getNextNotificationId(): string {
  notificationCounter++;
  return `notif-${notificationCounter}`;
}

export function getNextConversationId(): string {
  conversationCounter++;
  return `conv-${conversationCounter}`;
}

export function getNextMessageId(): string {
  messageCounter++;
  return `msg-${messageCounter}`;
}

export function getUser(userId: string): User | undefined {
  return users.get(userId);
}

export function getTweet(tweetId: string): Tweet | undefined {
  return tweets.find((t) => t.id === tweetId);
}

export function enrichTweet(tweet: Tweet): ReturnType<typeof import("./types").TweetWithUser> {
  const user = users.get(tweet.userId)!;
  return {
    id: tweet.id,
    content: tweet.content,
    createdAt: tweet.createdAt,
    likes: tweet.likes,
    retweetCount: tweet.retweetCount,
    replyCount: tweet.replyCount,
    parentId: tweet.parentId,
    mediaUrls: tweet.mediaUrls,
    bookmarkedBy: tweet.bookmarkedBy,
    user,
    likeCount: tweet.likes.length,
    isLiked: tweet.likes.includes(CURRENT_USER_ID),
    isBookmarked: tweet.bookmarkedBy.includes(CURRENT_USER_ID),
  };
}
