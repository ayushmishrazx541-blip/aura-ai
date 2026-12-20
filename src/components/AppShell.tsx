"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClientSafe } from "@/lib/supabase/client";
import { NexoraOrb } from "@/components/NexoraOrb";
import { MarkdownMessage } from "@/components/MarkdownMessage";
import { cn, formatTime } from "@/lib/utils";
import type { ChatMessage, Conversation, OrbState } from "@/types";
import {
  Plus, Search, MessageSquare, Sparkles, Settings, LogOut, Menu, X,
  Send, Mic, MicOff, Paperclip, Copy, RotateCcw, Trash2, ChevronLeft,
  Code2, PenLine, Languages, Calculator, FileText, Image as ImageIcon, Wand2,
  Volume2, VolumeX, PanelLeftClose, PanelLeftOpen, Compass
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type ToolId = "chat" | "code" | "explain" | "write" | "summarize" | "translate" | "math" | "document" | "image" | "voice";

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};
type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const TOOLS: { id: ToolId; label: string; icon: LucideIcon; hint: string; promptPrefix?: string }[] = [
  { id: "chat", label: "General chat", icon: MessageSquare, hint: "Ask anything" },
  { id: "code", label: "Code generation", icon: Code2, hint: "Build & generate code", promptPrefix: "Write code for the following. Provide a clean, runnable solution with brief explanations:\n\n" },
  { id: "explain", label: "Explain code", icon: Wand2, hint: "Understand code", promptPrefix: "Explain the following code clearly. Cover what it does, how it works, and any important details:\n\n" },
  { id: "write", label: "Writing assistant", icon: PenLine, hint: "Draft & refine", promptPrefix: "Help me with the following writing task. Produce polished, natural copy:\n\n" },
  { id: "summarize", label: "Summarize", icon: FileText, hint: "Distill key points", promptPrefix: "Summarize the following clearly and faithfully, highlighting the key points:\n\n" },
  { id: "translate", label: "Translate", icon: Languages, hint: "Translate text", promptPrefix: "Translate the following. If the target language is not specified, translate to English (or to Spanish if it's already English). Preserve meaning and tone:\n\n" },
  { id: "math", label: "Math", icon: Calculator, hint: "Solve & reason", promptPrefix: "Solve the following math problem. Show the steps clearly and verify the answer:\n\n" },
  { id: "document", label: "Document analysis", icon: FileText, hint: "Analyze documents", promptPrefix: "Analyze the following document/text. Extract the key insights, structure, and any important details:\n\n" },
  { id: "image", label: "Image understanding", icon: ImageIcon, hint: "Understand images", promptPrefix: "Analyze the attached image and answer the following:\n\n" },
  { id: "voice", label: "Voice assistant", icon: Mic, hint: "Talk with NEXORA" },
];

const SUGGESTIONS = [
  { icon: Code2, label: "Build something", prompt: "Write a Python function that checks if a string is a palindrome, with examples." },
  { icon: PenLine, label: "Help me write", prompt: "Draft a professional email asking for a project status update." },
  { icon: Sparkles, label: "Explain a concept", prompt: "Explain how APIs work in simple terms with a real-world analogy." },
  { icon: Calculator, label: "Solve a problem", prompt: "Solve this step by step: If 3x + 7 = 22, what is x? Then verify the answer." },
];

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function AppShell() {
  const router = useRouter();
  const supabase = useMemo(() => createClientSafe(), []);

  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loadingList, setLoadingList] = useState(() => !!createClientSafe());
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(() =>
    createClientSafe() ? null : "Supabase is not configured. Add your Supabase keys to .env.local to enable auth and chat history."
  );
  const [search, setSearch] = useState("");
  const [activeTool, setActiveTool] = useState<ToolId>("chat");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [orbState, setOrbState] = useState<OrbState>("idle");

  // voice
  const [isListening, setIsListening] = useState(false);
  const [voiceReply, setVoiceReply] = useState(false);
  const [voiceSupported] = useState(() => {
    if (typeof window === "undefined") return { stt: false, tts: false };
    const w = window as SpeechWindow;
    return { stt: !!(w.SpeechRecognition || w.webkitSpeechRecognition), tts: "speechSynthesis" in window };
  });
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // attachment
  const [attachment, setAttachment] = useState<{ name: string; kind: "image" | "text"; dataUrl?: string; text?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      if (cancelled) return;
      setUserEmail(user.email ?? null);
      setUserName((user.user_metadata?.full_name as string) || (user.email ? user.email.split("@")[0] : "You"));
      try {
        const res = await fetch("/api/conversations", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load conversations");
        if (!cancelled) setConversations(data.conversations || []);
      } catch (e: unknown) {
        if (!cancelled) setErrorBanner(e instanceof Error ? e.message : "Failed to load conversations.");
      } finally {
        if (!cancelled) setLoadingList(false);
      }
    })();
    return () => { cancelled = true; };
  }, [supabase, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [input]);

  const loadConversations = async () => {
    setLoadingList(true);
    try {
      const res = await fetch("/api/conversations", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load conversations");
      setConversations(data.conversations || []);
    } catch (e: unknown) {
      setErrorBanner(e instanceof Error ? e.message : "Failed to load conversations.");
    } finally {
      setLoadingList(false);
    }
  };

  const openConversation = async (id: string) => {
    if (id === activeId) {
      setSidebarOpen(false);
      return;
    }
    setActiveId(id);
    setSidebarOpen(false);
    setShowTools(false);
    setLoadingMessages(true);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/conversations/${id}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load conversation");
      const msgs: ChatMessage[] = (data.messages || []).map((m: { id: string; role: string; content: string; created_at: string }) => ({
        id: m.id,
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
        createdAt: m.created_at,
      }));
      setMessages(msgs);
    } catch (e: unknown) {
      setErrorBanner(e instanceof Error ? e.message : "Failed to load messages.");
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  const newChat = () => {
    setActiveId(null);
    setMessages([]);
    setInput("");
    setAttachment(null);
    setErrorBanner(null);
    setOrbState("idle");
    setShowTools(false);
    setSidebarOpen(false);
    textareaRef.current?.focus();
  };

  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this conversation?")) return;
    const prev = conversations;
    setConversations((c) => c.filter((x) => x.id !== id));
    if (activeId === id) newChat();
    try {
      const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to delete");
      }
    } catch (err: unknown) {
      setConversations(prev);
      setErrorBanner(err instanceof Error ? err.message : "Could not delete conversation.");
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const stopSpeaking = () => {
    if (synthRef.current) synthRef.current.cancel();
    if (orbState === "speaking") setOrbState("idle");
  };

  const speak = (text: string) => {
    if (!synthRef.current || !voiceSupported.tts) return;
    synthRef.current.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    utter.pitch = 1;
    utter.onstart = () => setOrbState("speaking");
    utter.onend = () => setOrbState((s) => (s === "speaking" ? "idle" : s));
    utter.onerror = () => setOrbState((s) => (s === "speaking" ? "idle" : s));
    synthRef.current.speak(utter);
  };

  const toggleListening = () => {
    const w = window as SpeechWindow;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorBanner("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setOrbState("idle");
      return;
    }
    stopSpeaking();
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognitionRef.current = recognition;
    setIsListening(true);
    setOrbState("listening");
    setErrorBanner(null);

    let finalTranscript = "";
    const base = input ? input + (input.endsWith(" ") ? "" : " ") : "";
    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const t = result[0]?.transcript || "";
        if (result.isFinal) finalTranscript += t;
        else interim += t;
      }
      const combined = (finalTranscript || interim).trim();
      setInput(base + combined);
    };
    recognition.onerror = (event: { error?: string }) => {
      setIsListening(false);
      setOrbState("idle");
      if (event.error !== "aborted" && event.error !== "no-speech") {
        setErrorBanner(`Microphone error: ${event.error || "unknown"}. Please check permissions.`);
      }
    };
    recognition.onend = () => {
      setIsListening(false);
      setOrbState((s) => (s === "listening" ? "idle" : s));
    };
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setOrbState("idle");
      setErrorBanner("Could not start microphone.");
    }
  };

  const handleFile = async (file: File) => {
    setErrorBanner(null);
    const maxSize = 4 * 1024 * 1024; // 4MB
    if (file.size > maxSize) {
      setErrorBanner("File is too large. Please use a file under 4MB.");
      return;
    }
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachment({ name: file.name, kind: "image", dataUrl: String(reader.result) });
        if (activeTool !== "image") setActiveTool("image");
      };
      reader.readAsDataURL(file);
      return;
    }
    const textExt = /\.(txt|md|csv|json|js|ts|tsx|jsx|py|java|c|cpp|h|css|html|xml|yml|yaml|toml|env|sql|sh|rb|go|rs|php)$/i;
    if (file.type.startsWith("text/") || textExt.test(file.name)) {
      const text = await file.text();
      const clipped = text.slice(0, 30000);
      setAttachment({ name: file.name, kind: "text", text: clipped });
      if (activeTool === "chat") setActiveTool("document");
      return;
    }
    setErrorBanner("Unsupported file type. You can attach images or text/code files.");
  };

  const buildUserContent = (raw: string) => {
    const tool = TOOLS.find((t) => t.id === activeTool);
    let content = raw.trim();
    if (attachment?.kind === "text" && attachment.text) {
      content = `${content}\n\n[Attached file: ${attachment.name}]\n\`\`\`\n${attachment.text}\n\`\`\``;
    }
    if (tool?.promptPrefix) {
      const shouldPrefix = messages.length === 0 || ["code","explain","write","summarize","translate","math","document","image"].includes(activeTool);
      if (shouldPrefix) content = tool.promptPrefix + content;
    }
    return content;
  };

  const sendMessage = async (overrideText?: string) => {
    const raw = (overrideText ?? input).trim();
    if (!raw || sending) return;
    setErrorBanner(null);
    stopSpeaking();

    const displayContent = raw;
    const apiContent = buildUserContent(raw);
    const userMsg: ChatMessage = { id: uid(), role: "user", content: displayContent, createdAt: new Date().toISOString() };
    const assistantId = uid();
    const assistantMsg: ChatMessage = { id: assistantId, role: "assistant", content: "", createdAt: new Date().toISOString(), pending: true };

    const historyForApi = [...messages, { ...userMsg, content: apiContent }].map((m) => ({
      role: m.role,
      content: m.content,
      ...(m.id === userMsg.id && attachment?.kind === "image" && attachment.dataUrl ? { imageDataUrl: attachment.dataUrl } : {}),
    }));

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    setAttachment(null);
    setSending(true);
    setOrbState("thinking");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeId,
          messages: historyForApi,
          tool: activeTool,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream.");
      const decoder = new TextDecoder();
      let buffer = "";
      const acc = { text: "" };
      let gotMetaId: string | null = null;
      let streamError: string | null = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() || "";
        for (const part of parts) {
          const line = part.split("\n").find((l) => l.startsWith("data: "));
          if (!line) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;
          let evt: { type?: string; conversationId?: string; delta?: string; message?: string };
          try { evt = JSON.parse(jsonStr) as { type?: string; conversationId?: string; delta?: string; message?: string }; } catch { continue; }
          if (evt.type === "meta") {
            gotMetaId = evt.conversationId || null;
            if (gotMetaId && !activeId && gotMetaId !== "ephemeral") {
              setActiveId(gotMetaId);
            }
          } else if (evt.type === "delta") {
            acc.text += evt.delta || "";
            const snapshot = acc.text;
            setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: snapshot, pending: true } : m));
          } else if (evt.type === "error") {
            streamError = evt.message || "Something went wrong.";
          }
        }
      }

      if (streamError) throw new Error(streamError);

      const finalText = acc.text.trim() || "(No response received.)";
      setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: finalText, pending: false } : m));

      if (gotMetaId && gotMetaId !== "ephemeral") {
        await loadConversations();
        if (!activeId) setActiveId(gotMetaId);
      }

      if (voiceReply && finalText && !finalText.startsWith("(")) {
        speak(finalText);
      } else {
        setOrbState("idle");
      }
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === "AbortError") {
        setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: m.content || "(Stopped.)", pending: false } : m));
        setOrbState("idle");
      } else {
        const msg = e instanceof Error ? e.message : "Something went wrong.";
        setErrorBanner(msg);
        setMessages((prev) => prev.map((m) => m.id === assistantId ? { ...m, content: `Error: ${msg}`, pending: false, error: true } : m));
        setOrbState("error");
        setTimeout(() => setOrbState("idle"), 2500);
      }
    } finally {
      setSending(false);
      abortRef.current = null;
    }
  };

  const handleRegenerate = async () => {
    if (sending || messages.length === 0) return;
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") { lastUserIdx = i; break; }
    }
    if (lastUserIdx === -1) return;
    const lastUser = messages[lastUserIdx];
    setMessages((prev) => prev.slice(0, lastUserIdx + 1));
    setTimeout(() => sendMessage(lastUser.content), 0);
  };

  const copyMessage = async (text: string) => {
    try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
  };

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  const handleSuggestion = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  const handleToolSelect = (tool: ToolId) => {
    setActiveTool(tool);
    setShowTools(false);
    if (tool === "voice") {
      setVoiceReply(true);
      if (!isListening) toggleListening();
    }
    textareaRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const envMissing = !supabase;

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#080808] text-white">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button aria-label="Close sidebar" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col border-r border-white/[0.07] bg-[#0c0c0c] transition-transform duration-300 lg:static lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full",
        sidebarCollapsed && "lg:w-[84px]"
      )}>
        <div className="flex h-16 items-center justify-between gap-2 border-b border-white/[0.06] px-4">
          <button onClick={newChat} className="flex items-center gap-3 overflow-hidden" title="NEXORA AI">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-gradient-to-br from-white/25 to-white/0" />
              <span className="absolute inset-[2px] rounded-full bg-[#141414]" />
              <span className="absolute h-2 w-2 rounded-full bg-[#d8d8d8] shadow-[0_0_10px_rgba(255,255,255,0.9)]" />
            </div>
            {!sidebarCollapsed && <span className="font-semibold tracking-[0.2em] text-[12px] text-[#e8e8e8] whitespace-nowrap">NEXORA AI</span>}
          </button>
          <div className="flex items-center gap-1">
            <button onClick={() => setSidebarCollapsed((v) => !v)} className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#888] hover:bg-white/5 hover:text-white" title={sidebarCollapsed ? "Expand" : "Collapse"}>
              {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#888] hover:bg-white/5 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-3">
          <button onClick={newChat} className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-[#ececec] transition hover:bg-white/[0.08] hover:border-white/20">
            <Plus className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>New chat</span>}
          </button>
        </div>

        {!sidebarCollapsed && (
          <div className="px-3 pb-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6f6f6f]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations"
                className="w-full rounded-xl border border-white/[0.06] bg-[#121212] py-2.5 pl-9 pr-3 text-sm text-[#e6e6e6] placeholder:text-[#666] outline-none focus:border-white/15"
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-3 py-2">
          {!sidebarCollapsed && <p className="px-2 pb-2 text-[10px] font-medium tracking-[0.2em] text-[#6f6f6f]">CHAT HISTORY</p>}
          {loadingList ? (
            <div className="space-y-2 px-1">
              {[1,2,3].map((i) => <div key={i} className="h-10 rounded-xl shimmer" />)}
            </div>
          ) : filteredConversations.length === 0 ? (
            !sidebarCollapsed && <p className="px-2 py-4 text-sm text-[#666]">{search ? "No matches." : "No conversations yet."}</p>
          ) : (
            <div className="space-y-1">
              {filteredConversations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => openConversation(c.id)}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition",
                    activeId === c.id ? "bg-white/[0.08] text-white" : "text-[#b8b8b8] hover:bg-white/[0.04] hover:text-[#ececec]"
                  )}
                  title={c.title}
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-[#888]" />
                  {!sidebarCollapsed && (
                    <>
                      <span className="min-w-0 flex-1 truncate">{c.title}</span>
                      <button
                        onClick={(e) => handleDeleteConversation(c.id, e)}
                        className="shrink-0 rounded-md p-1 text-[#666] opacity-0 transition hover:bg-white/10 hover:text-red-300 group-hover:opacity-100 focus:opacity-100"
                        title="Delete conversation"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-white/[0.06] p-3 space-y-1">
          <button onClick={() => { setShowTools((v) => !v); setSidebarOpen(false); }} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition", showTools ? "bg-white/[0.08] text-white" : "text-[#b8b8b8] hover:bg-white/[0.04] hover:text-white")}>
            <Sparkles className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>AI Tools</span>}
          </button>
          <button onClick={() => { setActiveTool("voice"); setVoiceReply(true); setSidebarOpen(false); setShowTools(false); if (!isListening) toggleListening(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#b8b8b8] transition hover:bg-white/[0.04] hover:text-white">
            <Mic className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Voice assistant</span>}
          </button>
          <button onClick={() => { setShowTools(true); setSidebarOpen(false); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#b8b8b8] transition hover:bg-white/[0.04] hover:text-white">
            <Compass className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Explore</span>}
          </button>
          <button onClick={() => router.push("/settings")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#b8b8b8] transition hover:bg-white/[0.04] hover:text-white">
            <Settings className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>Settings</span>}
          </button>

          <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d8d8d8] to-[#666] text-[11px] font-semibold text-[#111]">
              {(userName || userEmail || "U").slice(0, 1).toUpperCase()}
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-[#ececec]">{userName || "User"}</p>
                <p className="truncate text-[11px] text-[#777]">{userEmail || ""}</p>
              </div>
            )}
            {!sidebarCollapsed && (
              <button onClick={handleLogout} className="rounded-lg p-1.5 text-[#777] hover:bg-white/5 hover:text-white" title="Sign out">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#080808]/80 px-4 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setSidebarOpen(true)} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#aaa] hover:bg-white/5 hover:text-white lg:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[#f0f0f0]">{activeConversation?.title || "New chat"}</p>
              <p className="text-[11px] text-[#777]">{activeTool !== "chat" ? `Mode: ${TOOLS.find(t=>t.id===activeTool)?.label}` : "NEXORA AI"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] text-[#a8a8a8]">
              <span className={cn("h-1.5 w-1.5 rounded-full",
                orbState === "error" ? "bg-red-400" :
                orbState === "thinking" ? "bg-amber-300 animate-pulse" :
                orbState === "listening" ? "bg-sky-300 animate-pulse" :
                orbState === "speaking" ? "bg-emerald-300 animate-pulse" :
                "bg-[#cfcfcf]"
              )} />
              {orbState === "idle" ? "Ready" : orbState.charAt(0).toUpperCase() + orbState.slice(1)}
            </div>
            <button
              onClick={() => { setVoiceReply((v) => { if (v) stopSpeaking(); return !v; }); }}
              className={cn("inline-flex h-9 w-9 items-center justify-center rounded-lg border transition", voiceReply ? "border-white/20 bg-white/10 text-white" : "border-white/[0.08] text-[#888] hover:text-white hover:bg-white/5")}
              title={voiceReply ? "Voice replies on" : "Voice replies off"}
            >
              {voiceReply ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {errorBanner && (
          <div className="mx-4 mt-4 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-100 lg:mx-6">
            <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-red-400" />
            <p className="flex-1">{errorBanner}</p>
            <button onClick={() => setErrorBanner(null)} className="text-red-200/70 hover:text-red-100"><X className="h-4 w-4" /></button>
          </div>
        )}

        {envMissing && (
          <div className="mx-4 mt-4 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100 lg:mx-6">
            <p className="font-medium">Setup required</p>
            <p className="mt-1 text-amber-100/80">Add your Supabase and OpenAI keys to <code className="rounded bg-black/30 px-1.5 py-0.5">.env.local</code> (see <code className="rounded bg-black/30 px-1.5 py-0.5">.env.example</code>) then restart the dev server.</p>
          </div>
        )}

        <main className="flex-1 overflow-y-auto">
          {showTools ? (
            <div className="mx-auto max-w-4xl px-4 py-10 lg:px-8">
              <button onClick={() => setShowTools(false)} className="mb-6 inline-flex items-center gap-2 text-sm text-[#a8a8a8] hover:text-white">
                <ChevronLeft className="h-4 w-4" /> Back to chat
              </button>
              <p className="text-xs font-medium tracking-[0.25em] text-[#8f8f8f]">AI TOOLS</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">What do you want to do?</h2>
              <p className="mt-2 text-sm text-[#a0a0a0]">Pick a mode. NEXORA will adapt its responses to the task.</p>
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {TOOLS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleToolSelect(t.id)}
                    className={cn(
                      "group flex items-start gap-4 rounded-2xl border p-5 text-left transition",
                      activeTool === t.id ? "border-white/25 bg-white/[0.07]" : "border-white/[0.07] bg-[#111] hover:border-white/15 hover:bg-[#151515]"
                    )}
                  >
                    <div className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#d6d6d6]">
                      <t.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-white">{t.label}</p>
                        {activeTool === t.id && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-[#d0d0d0]">Active</span>}
                      </div>
                      <p className="mt-1 text-sm text-[#9a9a9a]">{t.hint}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : messages.length === 0 && !loadingMessages ? (
            <div className="mx-auto flex min-h-full max-w-4xl flex-col items-center justify-center px-4 py-12 lg:px-8">
              <NexoraOrb state={orbState} size={220} showLabel />
              <p className="mt-8 text-xs font-medium tracking-[0.28em] text-[#8f8f8f]">NEXORA AI</p>
              <h1 className="mt-4 text-center text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                How can I help you today?
              </h1>
              <p className="mt-4 max-w-lg text-center text-sm leading-7 text-[#a5a5a5]">
                Ask a question, write code, draft a message, analyze a document, or just think out loud.
              </p>
              <div className="mt-10 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => handleSuggestion(s.prompt)}
                    className="group flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-[#111111] p-4 text-left transition hover:border-white/20 hover:bg-[#161616]"
                  >
                    <div className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-[#cfcfcf]">
                      <s.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#efefef]">{s.label}</p>
                      <p className="mt-1 text-xs leading-5 text-[#8f8f8f] line-clamp-2">{s.prompt}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8">
              {loadingMessages ? (
                <div className="space-y-6 py-8">
                  {[1,2,3].map((i) => (
                    <div key={i} className={cn("flex gap-4", i % 2 === 0 ? "justify-end" : "")}> 
                      <div className={cn("h-20 rounded-2xl shimmer", i % 2 === 0 ? "w-2/3" : "w-3/4")} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-8">
                  {messages.map((m) => (
                    <div key={m.id} className={cn("flex gap-4", m.role === "user" ? "justify-end" : "justify-start")}>
                      {m.role === "assistant" && (
                        <div className="mt-1 shrink-0">
                          <div className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#141414]">
                            <span className="h-2 w-2 rounded-full bg-[#d8d8d8] shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
                          </div>
                        </div>
                      )}
                      <div className={cn("min-w-0 max-w-[85%] sm:max-w-[78%]", m.role === "user" ? "order-1" : "")}> 
                        <div className="mb-1.5 flex items-center gap-2 text-[11px] text-[#7a7a7a]">
                          <span className="font-medium text-[#a8a8a8]">{m.role === "user" ? "You" : "NEXORA"}</span>
                          {m.createdAt && <span>{formatTime(m.createdAt)}</span>}
                        </div>
                        <div className={cn(
                          "rounded-2xl px-4 py-3.5",
                          m.role === "user"
                            ? "bg-[#1e1e1e] border border-white/[0.08] text-[#f0f0f0]"
                            : "bg-transparent text-[#e8e8e8]"
                        )}>
                          {m.role === "assistant" ? (
                            m.content ? (
                              <MarkdownMessage content={m.content} />
                            ) : (
                              <div className="flex items-center gap-2 text-sm text-[#9a9a9a]">
                                <span className="inline-flex gap-1">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#aaa] animate-bounce [animation-delay:0ms]" />
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#aaa] animate-bounce [animation-delay:150ms]" />
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#aaa] animate-bounce [animation-delay:300ms]" />
                                </span>
                                <span>Thinking...</span>
                              </div>
                            )
                          ) : (
                            <p className="whitespace-pre-wrap text-[0.95rem] leading-7">{m.content}</p>
                          )}
                        </div>
                        {m.role === "assistant" && m.content && !m.pending && (
                          <div className="mt-2 flex items-center gap-1">
                            <button onClick={() => copyMessage(m.content)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-[#888] hover:bg-white/5 hover:text-[#ddd]" title="Copy">
                              <Copy className="h-3.5 w-3.5" /> Copy
                            </button>
                            <button onClick={() => { stopSpeaking(); speak(m.content); }} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] text-[#888] hover:bg-white/5 hover:text-[#ddd]" title="Read aloud">
                              <Volume2 className="h-3.5 w-3.5" /> Read aloud
                            </button>
                          </div>
                        )}
                      </div>
                      {m.role === "user" && (
                        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d0d0d0] to-[#6a6a6a] text-[11px] font-semibold text-[#111]">
                          {(userName || "U").slice(0,1).toUpperCase()}
                        </div>
                      )}
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          )}
        </main>

        <div className="border-t border-white/[0.06] bg-[#080808]/90 px-4 py-4 backdrop-blur-md lg:px-6">
          <div className="mx-auto max-w-4xl">
            {attachment && (
              <div className="mb-3 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-[#d0d0d0]">
                {attachment.kind === "image" ? <ImageIcon className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
                <span className="max-w-[220px] truncate">{attachment.name}</span>
                <span className="text-[#777]">{attachment.kind === "image" ? "Image attached" : "Text attached"}</span>
                <button onClick={() => setAttachment(null)} className="ml-1 rounded p-0.5 text-[#888] hover:bg-white/10 hover:text-white" aria-label="Remove attachment">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-[#111111] shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_12px_40px_rgba(0,0,0,0.35)] focus-within:border-white/20 transition-colors">
              <div className="flex items-end gap-2 p-2 sm:p-3">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#8a8a8a] transition hover:bg-white/5 hover:text-white"
                  title="Attach a file or image"
                  type="button"
                >
                  <Paperclip className="h-5 w-5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept="image/*,.txt,.md,.csv,.json,.js,.ts,.tsx,.jsx,.py,.java,.c,.cpp,.h,.css,.html,.xml,.yml,.yaml,.toml,.sql,.sh,.rb,.go,.rs,.php"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ""; }}
                />

                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder={isListening ? "Listening..." : `Message NEXORA${activeTool !== "chat" ? ` (${TOOLS.find(t=>t.id===activeTool)?.label})` : ""}...`}
                  rows={1}
                  className="max-h-[200px] min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2.5 text-[0.95rem] leading-6 text-[#f0f0f0] placeholder:text-[#666] outline-none"
                />

                <button
                  onClick={toggleListening}
                  className={cn(
                    "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
                    isListening ? "bg-white text-black" : "text-[#8a8a8a] hover:bg-white/5 hover:text-white"
                  )}
                  title={voiceSupported.stt ? (isListening ? "Stop listening" : "Voice input") : "Voice input not supported in this browser"}
                  type="button"
                >
                  {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>

                {sending ? (
                  <button
                    onClick={() => abortRef.current?.abort()}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 transition"
                    title="Stop"
                    type="button"
                  >
                    <span className="h-3 w-3 rounded-[2px] bg-white" />
                  </button>
                ) : (
                  <button
                    onClick={() => sendMessage()}
                    disabled={!input.trim()}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8e8e8] text-[#111] transition hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Send"
                    type="button"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between gap-3 px-1">
              <p className="text-[11px] text-[#666]">
                <span className="hidden sm:inline">Enter to send, Shift+Enter for a new line.</span>
                <span className="sm:hidden">NEXORA can make mistakes. Check important info.</span>
              </p>
              <div className="flex items-center gap-2">
                {messages.length > 0 && !sending && (
                  <button onClick={handleRegenerate} className="inline-flex items-center gap-1.5 text-[11px] text-[#777] hover:text-[#ccc] transition">
                    <RotateCcw className="h-3 w-3" /> Regenerate
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

