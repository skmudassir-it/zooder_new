import { NextRequest } from "next/server";
import { users, tweets, CURRENT_USER_ID } from "@/lib/store";
import { User } from "@/lib/types";

// GET /api/users/[username] — returns user by username with tweetCount, followerCount, followingCount
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  const userEntry = Array.from(users.values()).find(
    (u) => u.username === username
  );

  if (!userEntry) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const tweetCount = tweets.filter((t) => t.userId === userEntry.id).length;
  const followerCount = userEntry.followers.length;
  const followingCount = userEntry.following.length;

  return Response.json({
    ...userEntry,
    tweetCount,
    followerCount,
    followingCount,
  });
}

// PATCH /api/users/[username] — updates user settings for CURRENT_USER_ID only
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  const userEntry = Array.from(users.values()).find(
    (u) => u.username === username
  );

  if (!userEntry) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  // Only CURRENT_USER_ID can update their own profile
  if (userEntry.id !== CURRENT_USER_ID) {
    return Response.json({ error: "Unauthorized" }, { status: 403 });
  }

  const body = await request.json();
  const { bio, displayName, location, website, headerUrl, avatarUrl } =
    body as {
      bio?: string;
      displayName?: string;
      location?: string;
      website?: string;
      headerUrl?: string;
      avatarUrl?: string;
    };

  if (bio !== undefined) userEntry.bio = bio;
  if (displayName !== undefined) userEntry.displayName = displayName;
  if (location !== undefined) userEntry.location = location;
  if (website !== undefined) userEntry.website = website;
  if (headerUrl !== undefined) userEntry.headerUrl = headerUrl;
  if (avatarUrl !== undefined) userEntry.avatarUrl = avatarUrl;

  return Response.json(userEntry);
}
