import { conversations, CURRENT_USER_ID, getUser } from "@/lib/store";
import { Conversation, User } from "@/lib/types";

interface ConversationWithUsers extends Omit<Conversation, "participants"> {
  participants: User[];
}

// GET /api/conversations — returns all conversations for CURRENT_USER_ID, sorted by updatedAt desc
export async function GET() {
  const userConversations = conversations
    .filter((c) => c.participants.includes(CURRENT_USER_ID))
    .map((c) => ({
      ...c,
      participants: c.participants.map((pid) => getUser(pid)).filter(Boolean) as User[],
    }))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return Response.json(userConversations);
}
