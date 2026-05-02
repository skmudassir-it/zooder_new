// Types for Zooder

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  headerUrl?: string;
  bio?: string;
  location?: string;
  website?: string;
  joinedDate: string; // ISO string
  following: string[];
  followers: string[];
}

export interface Tweet {
  id: string;
  userId: string;
  content: string;
  createdAt: string;
  likes: string[];
  retweetCount: number;
  replyCount: number;
  parentId?: string; // If it's a reply
  mediaUrls?: string[];
  bookmarkedBy: string[];
}

export interface TweetWithUser extends Omit<Tweet, "userId"> {
  user: User;
  likeCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage: Message;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: "like" | "follow" | "retweet" | "reply" | "mention";
  fromUserId: string;
  tweetId?: string;
  content?: string;
  read: boolean;
  createdAt: string;
}

export interface TrendingTopic {
  id: string;
  category: string;
  topic: string;
  tweetCount: number;
}

export interface UserSettings {
  displayName: string;
  bio: string;
  location: string;
  website: string;
  headerUrl: string;
  avatarUrl: string;
}
