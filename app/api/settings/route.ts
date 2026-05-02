import { NextRequest } from "next/server";
import { users, CURRENT_USER_ID } from "@/lib/store";
import { UserSettings } from "@/lib/types";

// GET /api/settings — returns current user's profile info
export async function GET() {
  const user = users.get(CURRENT_USER_ID);

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const settings: UserSettings = {
    displayName: user.displayName,
    bio: user.bio || "",
    location: user.location || "",
    website: user.website || "",
    headerUrl: user.headerUrl || "",
    avatarUrl: user.avatarUrl,
  };

  return Response.json(settings);
}

// PUT /api/settings — updates current user's settings
export async function PUT(request: NextRequest) {
  const user = users.get(CURRENT_USER_ID);

  if (!user) {
    return Response.json({ error: "User not found" }, { status: 404 });
  }

  const body = await request.json();
  const { displayName, bio, location, website, headerUrl, avatarUrl } =
    body as Partial<UserSettings>;

  if (displayName !== undefined) user.displayName = displayName;
  if (bio !== undefined) user.bio = bio;
  if (location !== undefined) user.location = location;
  if (website !== undefined) user.website = website;
  if (headerUrl !== undefined) user.headerUrl = headerUrl;
  if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;

  const settings: UserSettings = {
    displayName: user.displayName,
    bio: user.bio || "",
    location: user.location || "",
    website: user.website || "",
    headerUrl: user.headerUrl || "",
    avatarUrl: user.avatarUrl,
  };

  return Response.json(settings);
}
