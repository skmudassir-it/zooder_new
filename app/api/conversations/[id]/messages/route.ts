import { NextRequest } from "next/server";
import {
  conversations,
  messages,
  CURRENT_USER_ID,
  getNextMessageId,
} from "@/lib/store";
import { Message } from "@/lib/types";

// GET /api/conversations/[id]/messages — returns all messages in the conversation sorted by createdAt asc
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const conversation = conversations.find((c) => c.id === id);
  if (!conversation) {
    return Response.json({ error: "Conversation not found" }, { status: 404 });
  }

  const conversationMessages = messages
    .filter((m) => m.conversationId === id)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return Response.json(conversationMessages);
}

// POST /api/conversations/[id]/messages — adds a message from CURRENT_USER_ID
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const conversation = conversations.find((c) => c.id === id);
  if (!conversation) {
    return Response.json({ error: "Conversation not found" }, { status: 404 });
  }

  const body = await request.json();
  const { content } = body as { content: string };

  if (!content || typeof content !== "string" || content.trim().length === 0) {
    return Response.json({ error: "Content is required" }, { status: 400 });
  }

  const newMessage: Message = {
    id: getNextMessageId(),
    conversationId: id,
    senderId: CURRENT_USER_ID,
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };

  messages.push(newMessage);

  // Update conversation's lastMessage and updatedAt
  conversation.lastMessage = newMessage;
  conversation.updatedAt = newMessage.createdAt;

  return Response.json(newMessage, { status: 201 });
}
