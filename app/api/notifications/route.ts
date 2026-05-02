import { NextRequest } from "next/server";
import {
  notifications,
  CURRENT_USER_ID,
  getNextNotificationId,
  getUser,
} from "@/lib/store";
import { Notification } from "@/lib/types";

interface NotificationWithUser extends Notification {
  fromUser: { id: string; username: string; displayName: string; avatarUrl: string };
}

// GET /api/notifications — returns notifications sorted newest first, enriched with fromUser info
export async function GET() {
  const enriched: NotificationWithUser[] = notifications
    .map((n) => {
      const user = getUser(n.fromUserId);
      return {
        ...n,
        fromUser: user
          ? {
              id: user.id,
              username: user.username,
              displayName: user.displayName,
              avatarUrl: user.avatarUrl,
            }
          : { id: n.fromUserId, username: "unknown", displayName: "Unknown", avatarUrl: "" },
      };
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return Response.json(enriched);
}

// POST /api/notifications — creates a notification, returns it
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { type, fromUserId, tweetId, content } = body as {
    type: Notification["type"];
    fromUserId: string;
    tweetId?: string;
    content?: string;
  };

  if (!type || !fromUserId) {
    return Response.json({ error: "type and fromUserId are required" }, { status: 400 });
  }

  const newNotification: Notification = {
    id: getNextNotificationId(),
    type,
    fromUserId,
    tweetId,
    content,
    read: false,
    createdAt: new Date().toISOString(),
  };

  notifications.unshift(newNotification);

  const user = getUser(newNotification.fromUserId);
  const enriched: NotificationWithUser = {
    ...newNotification,
    fromUser: user
      ? {
          id: user.id,
          username: user.username,
          displayName: user.displayName,
          avatarUrl: user.avatarUrl,
        }
      : { id: newNotification.fromUserId, username: "unknown", displayName: "Unknown", avatarUrl: "" },
  };

  return Response.json(enriched, { status: 201 });
}
