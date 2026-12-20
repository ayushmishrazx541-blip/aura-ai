export type Role = "user" | "assistant" | "system";

export type Message = {
  id: string;
  conversation_id: string;
  role: Role;
  content: string;
  created_at: string;
};

export type Conversation = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
  pending?: boolean;
  error?: boolean;
};

export type OrbState = "idle" | "listening" | "thinking" | "speaking" | "error";
