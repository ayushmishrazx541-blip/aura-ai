import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";
import { titleFromMessage } from "@/lib/utils";

export const runtime = "nodejs";

type IncomingMessage = {
  role: "user" | "assistant";
  content: string;
  imageDataUrl?: string | null;
};

const SYSTEM_PROMPT = `You are NEXORA AI, a premium, intelligent assistant.
- Be clear, accurate, and genuinely helpful.
- Be concise by default, but thorough when the user asks for depth.
- For code: provide correct, runnable solutions and brief explanations.
- For writing: produce polished, natural copy.
- For math: show steps when useful and verify the result.
- For analysis/summaries: be faithful to the source and highlight what matters.
- When the user asks you to use a tool/mode (code, summarize, translate, etc.), follow that intent directly.
- If you are unsure, say so plainly. Never invent facts, sources, or capabilities.
- Use Markdown for structure.`;

function getOpenAI() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  return new OpenAI({ apiKey: key });
}

export async function POST(request: Request) {
  const encoder = new TextEncoder();

  const sendError = (message: string, status = 400) => {
    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  };

  try {
    const body = await request.json();
    const messages = Array.isArray(body?.messages) ? (body.messages as IncomingMessage[]) : [];
    let conversationId: string | null = typeof body?.conversationId === "string" ? body.conversationId : null;
    const toolHint: string = typeof body?.tool === "string" ? body.tool : "chat";

    if (messages.length === 0) return sendError("Messages are required.");
    const last = messages[messages.length - 1];
    if (!last || last.role !== "user" || typeof last.content !== "string" || !last.content.trim()) {
      return sendError("Last message must be a non-empty user message.");
    }
    if (last.content.length > 20000) return sendError("Message is too long.");

    const openai = getOpenAI();
    if (!openai) {
      return sendError("OPENAI_API_KEY is not configured on the server. Add it to .env.local.", 500);
    }

    // Auth (optional but expected). We allow the route to work without Supabase env
    // only when not configured at all; otherwise require a user.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    let supabase: Awaited<ReturnType<typeof createClient>> | null = null;
    let userId: string | null = null;

    if (supabaseUrl && supabaseKey) {
      supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return sendError("Unauthorized.", 401);
      userId = user.id;

      // Create conversation if needed
      if (!conversationId) {
        const title = titleFromMessage(last.content);
        const { data: conv, error: convErr } = await supabase
          .from("conversations")
          .insert({ user_id: user.id, title })
          .select("id")
          .single();
        if (convErr || !conv) return sendError(convErr?.message || "Could not create conversation.", 500);
        conversationId = conv.id;
      } else {
        // Verify ownership
        const { data: owned } = await supabase
          .from("conversations")
          .select("id, title")
          .eq("id", conversationId)
          .single();
        if (!owned) return sendError("Conversation not found.", 404);
        // Auto-title if it's the default
        if (owned.title === "New chat") {
          await supabase.from("conversations").update({ title: titleFromMessage(last.content) }).eq("id", conversationId);
        }
      }

      // Persist user message
      await supabase.from("messages").insert({
        conversation_id: conversationId,
        user_id: userId,
        role: "user",
        content: last.content,
      });
    } else {
      // No Supabase configured: operate in ephemeral mode (no persistence).
      conversationId = conversationId || "ephemeral";
    }

    const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

    // Build input for Responses API. Support optional image (data URL) for vision.
    const history = messages.slice(-20).map((m) => {
      if (m.role === "user" && m.imageDataUrl && typeof m.imageDataUrl === "string" && m.imageDataUrl.startsWith("data:image/")) {
        return {
          role: "user" as const,
          content: [
            { type: "input_text" as const, text: m.content },
            { type: "input_image" as const, image_url: m.imageDataUrl, detail: "auto" as const },
          ],
        };
      }
      return {
        role: m.role as "user" | "assistant",
        content: [{ type: (m.role === "user" ? "input_text" : "output_text") as "input_text" | "output_text", text: m.content }],
      };
    });

    const toolNote = toolHint && toolHint !== "chat"
      ? `\n\n[Active mode: ${toolHint}. Adapt your response to this mode.]`
      : "";

    const stream = await openai.responses.create({
      model,
      stream: true,
      instructions: SYSTEM_PROMPT + toolNote,
      input: history as unknown as Parameters<typeof openai.responses.create>[0]["input"],
    });

    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        let full = "";
        const send = (obj: unknown) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
        };
        // Send meta first so client knows conversation id
        send({ type: "meta", conversationId });

        try {
          for await (const event of stream as AsyncIterable<{ type: string; delta?: string; error?: { message?: string }; response?: { error?: { message?: string } } }>) {
            if (event.type === "response.output_text.delta") {
              const delta = event.delta || "";
              full += delta;
              send({ type: "delta", delta });
            } else if (event.type === "error") {
              send({ type: "error", message: event.error?.message || "Stream error" });
            } else if (event.type === "response.failed") {
              send({ type: "error", message: event.response?.error?.message || "Response failed" });
            }
          }

          // Persist assistant message
          if (supabase && userId && conversationId && conversationId !== "ephemeral" && full.trim()) {
            await supabase.from("messages").insert({
              conversation_id: conversationId,
              user_id: userId,
              role: "assistant",
              content: full,
            });
            await supabase.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId);
          }

          send({ type: "done", conversationId });
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Streaming error";
          send({ type: "error", message });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "x-conversation-id": conversationId || "",
      },
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Server error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}