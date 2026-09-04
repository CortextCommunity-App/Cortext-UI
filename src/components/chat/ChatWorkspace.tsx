"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { JetBrains_Mono } from "next/font/google";
import {
  Brain,
  Check,
  FileText,
  Loader2,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Paperclip,
  Plus,
  Send,
  Sparkles,
  Terminal,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAuthStore } from "@/store/useAuthStore";
import {
  aiService,
  type ChatMessage,
  type AIHealthResponse,
} from "@/services/ai.service";
import { ChatMarkdown } from "./ChatMarkdown";
import { cn } from "@/lib/utils";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  messages: ChatMessage[];
}

const SEED_SESSIONS: ChatSession[] = [
  {
    id: "session_nosql_review",
    title: "NoSQL Database Review",
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
    messages: [
      {
        id: "msg_1",
        role: "user",
        content: "What are the primary differences between MongoDB document models and relational PostgreSQL schemas?",
        timestamp: Date.now() - 1000 * 60 * 60 * 24 * 2,
      },
      {
        id: "msg_2",
        role: "assistant",
        content:
          "Relational databases like **PostgreSQL** enforce rigid tabular schemas with foreign keys and ACID transactions. In contrast, **MongoDB** stores semi-structured BSON documents, allowing flexible schemas that map cleanly to nested domain objects.\n\n### Key Trade-offs:\n- **PostgreSQL**: Strong consistency, normalized relations, complex joins.\n- **MongoDB**: Horizontal scaling, denormalized documents, rapid iteration.\n\n[Source: Advanced_Databases_Syllabus.pdf, page 4]",
        toolsInvoked: ["search_community_knowledge"],
        timestamp: Date.now() - 1000 * 60 * 60 * 24 * 2 + 2000,
      },
    ],
  },
  {
    id: "session_springboot_qr",
    title: "Spring Boot QR Scanner",
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
    messages: [
      {
        id: "msg_3",
        role: "user",
        content: "How do we generate and verify event check-in QR passes in Spring Boot 3?",
        timestamp: Date.now() - 1000 * 60 * 60 * 24,
      },
      {
        id: "msg_4",
        role: "assistant",
        content:
          "For Cortex Community events, QR codes encode a signed JSON payload containing the `ticketId`, `userId`, and HMAC signature.\n\n```java\n@PostMapping(\"/api/v1/events/check-in\")\npublic ResponseEntity<CheckInResponse> checkIn(@RequestBody QrPayload payload) {\n    return ResponseEntity.ok(eventService.verifyPass(payload));\n}\n```\n\n[Source: CODE-C_Checkin_Spec.pdf, page 2]",
        toolsInvoked: ["query_event_status"],
        timestamp: Date.now() - 1000 * 60 * 60 * 24 + 1500,
      },
    ],
  },
  {
    id: "session_codec_rules",
    title: "CODE-C Event Rules",
    createdAt: Date.now() - 1000 * 60 * 60 * 4,
    messages: [
      {
        id: "msg_5",
        role: "user",
        content: "What are the eligibility criteria and team size limits for the CODE-C Hackathon?",
        timestamp: Date.now() - 1000 * 60 * 60 * 4,
      },
      {
        id: "msg_6",
        role: "assistant",
        content:
          "**CODE-C Hackathon Rules:**\n- **Team Size**: 2 to 4 members per squad.\n- **Eligibility**: Open to all enrolled SETEC Institute students.\n- **Deliverables**: GitHub repository link and a 3-minute live demonstration.\n\n⚡ Live Status: **ACTIVE** at SETEC Hall B.",
        toolsInvoked: ["query_event_status"],
        timestamp: Date.now() - 1000 * 60 * 60 * 4 + 1000,
      },
    ],
  },
];

const PROMPT_SUGGESTIONS = [
  {
    icon: Terminal,
    title: "Java 21 & Spring Boot",
    prompt: "How does Flyway database migration handle schemas in Spring Boot 3?",
  },
  {
    icon: Sparkles,
    title: "CODE-C Hackathon",
    prompt: "What is the status, venue, and check-in requirement for CODE-C Hackathon?",
  },
  {
    icon: Brain,
    title: "SETEC Curriculum RAG",
    prompt: "Can you search the community knowledge base for course syllabi and guidelines?",
  },
];

export function ChatWorkspace() {
  const user = useAuthStore((state) => state.user);

  // Sessions state (loaded from localStorage or initialized with seeds)
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Chat input and state
  const [inputQuery, setInputQuery] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Image upload state
  const [attachedImage, setAttachedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [expandedImageUrl, setExpandedImageUrl] = useState<string | null>(null);

  // AI engine health
  const [engineHealth, setEngineHealth] = useState<AIHealthResponse | null>(null);
  const [isHealthChecking, setIsHealthChecking] = useState(true);
  const [isEngineOnline, setIsEngineOnline] = useState<boolean | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize sessions on client mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("cortex_chat_sessions");
      if (stored) {
        const parsed = JSON.parse(stored) as ChatSession[];
        if (parsed.length > 0) {
          setSessions(parsed);
          setActiveSessionId(parsed[0].id);
          return;
        }
      }
    } catch {
      // Ignore parse error
    }

    setSessions(SEED_SESSIONS);
    setActiveSessionId(SEED_SESSIONS[0].id);
    try {
      localStorage.setItem("cortex_chat_sessions", JSON.stringify(SEED_SESSIONS));
    } catch {
      // Ignore storage error
    }
  }, []);

  const persistSessions = (nextSessions: ChatSession[]) => {
    setSessions(nextSessions);
    try {
      localStorage.setItem("cortex_chat_sessions", JSON.stringify(nextSessions));
    } catch {
      // Ignore
    }
  };

  const activeSession = sessions.find((s) => s.id === activeSessionId) || {
    id: activeSessionId || "temp",
    title: "New Chat",
    createdAt: Date.now(),
    messages: [],
  };

  const messages = activeSession.messages;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSubmitting]);

  // Health poll
  useEffect(() => {
    let active = true;

    async function pollHealth() {
      try {
        const health = await aiService.checkHealth();
        if (active) {
          setEngineHealth(health);
          setIsEngineOnline(true);
        }
      } catch {
        if (active) {
          setIsEngineOnline(false);
        }
      } finally {
        if (active) setIsHealthChecking(false);
      }
    }

    pollHealth();
    const interval = setInterval(pollHealth, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Create new chat
  const handleNewChat = () => {
    const newId = `session_${Date.now()}`;
    const newSession: ChatSession = {
      id: newId,
      title: "New Conversation",
      createdAt: Date.now(),
      messages: [],
    };

    const nextSessions = [newSession, ...sessions];
    persistSessions(nextSessions);
    setActiveSessionId(newId);
    removeAttachment();
    setInputQuery("");
    textareaRef.current?.focus();
  };

  // Delete a session
  const handleDeleteSession = (sessionIdToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = sessions.filter((s) => s.id !== sessionIdToDelete);
    persistSessions(remaining);

    if (activeSessionId === sessionIdToDelete) {
      if (remaining.length > 0) {
        setActiveSessionId(remaining[0].id);
      } else {
        handleNewChat();
      }
    }

    void aiService.clearConversation(sessionIdToDelete);
  };

  // Handle image file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      sileo.error({
        title: "Unsupported File",
        description: "Please attach a valid image (PNG, JPEG, WebP).",
      });
      return;
    }

    setAttachedImage(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImagePreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const removeAttachment = () => {
    setAttachedImage(null);
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Submit message
  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const query = inputQuery.trim();

    if ((!query && !attachedImage) || isSubmitting) return;

    const currentImage = attachedImage;
    const currentPreview = imagePreviewUrl;
    const userPrompt = query || "Please analyze this image.";

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      content: userPrompt,
      imageUrl: currentPreview || undefined,
      timestamp: Date.now(),
    };

    const isFirstMessage = messages.length === 0;
    const updatedTitle = isFirstMessage
      ? query.slice(0, 28) + (query.length > 28 ? "..." : "") || "Image Analysis"
      : activeSession.title;

    const updatedMessages = [...messages, userMsg];

    const nextSessionsWithUser = sessions.map((s) =>
      s.id === activeSessionId
        ? { ...s, title: updatedTitle, messages: updatedMessages }
        : s
    );
    persistSessions(nextSessionsWithUser);

    setInputQuery("");
    removeAttachment();
    setIsSubmitting(true);

    try {
      if (currentImage) {
        const result = await aiService.analyzeImage(currentImage, userPrompt);
        const assistantMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          role: "assistant",
          content: result.analysis,
          toolsInvoked: ["multimodal_vision_analyzer"],
          timestamp: Date.now(),
        };

        const finalMessages = [...updatedMessages, assistantMsg];
        const nextSessions = sessions.map((s) =>
          s.id === activeSessionId
            ? { ...s, title: updatedTitle, messages: finalMessages }
            : s
        );
        persistSessions(nextSessions);
      } else {
        const history = updatedMessages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .map((m) => ({ role: m.role, content: m.content }));

        const result = await aiService.agentAsk(userPrompt, history, activeSessionId);
        const assistantMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          role: "assistant",
          content: result.answer,
          toolsInvoked: result.agent_invoked_tools,
          timestamp: Date.now(),
        };

        const finalMessages = [...updatedMessages, assistantMsg];
        const nextSessions = sessions.map((s) =>
          s.id === activeSessionId
            ? { ...s, title: updatedTitle, messages: finalMessages }
            : s
        );
        persistSessions(nextSessions);
      }
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Agent request failed.";

      const failureAssistantMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        role: "assistant",
        content: `⚠️ **Connection Notice**\n\nCannot reach the local Cortex AI Engine.\n\nMake sure your FastAPI server is running:\n\`\`\`bash\n# In Cortext-AI directory:\nuvicorn main:app --reload --port 8000\n\`\`\`\n\n*Error:* \`${errorMsg}\``,
        timestamp: Date.now(),
      };

      const finalMessages = [...updatedMessages, failureAssistantMsg];
      const nextSessions = sessions.map((s) =>
        s.id === activeSessionId
          ? { ...s, title: updatedTitle, messages: finalMessages }
          : s
      );
      persistSessions(nextSessions);
    } finally {
      setIsSubmitting(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="relative -m-4 sm:-m-5 lg:-m-6 flex h-[calc(100dvh-4rem)] w-[calc(100%+2rem)] sm:w-[calc(100%+2.5rem)] lg:w-[calc(100%+3rem)] overflow-hidden bg-[#F8FAFC] p-3 sm:p-4 lg:p-6">
      {/* ── Background Grid Pattern (ការ៉ូ / Grid with Radial Fade) ── */}
      <div className="pointer-events-none absolute inset-0 bg-[#F8FAFC] bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_70%,transparent_100%)]" />

      {/* ── Left Sidebar (ChatGPT-style Conversation History) ── */}
      <aside
        className={cn(
          "relative z-10 w-64 shrink-0 flex-col rounded-3xl border border-slate-200/90 bg-white/85 backdrop-blur-md shadow-sm mr-3 sm:mr-4 overflow-hidden transition-all duration-200",
          isSidebarOpen ? "flex" : "hidden md:flex md:w-0 md:p-0 md:mr-0 md:border-0"
        )}
      >
        {/* Sidebar Header: New Chat */}
        <div className="p-3 border-b border-slate-100">
          <Button
            type="button"
            variant="outline"
            onClick={handleNewChat}
            className="w-full justify-start gap-2 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-blue-600 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4 text-blue-600 shrink-0" />
            <span>New Chat</span>
          </Button>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <div className="px-2 py-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
            Recent Conversations
          </div>

          {sessions.map((session) => {
            const isActive = session.id === activeSessionId;

            return (
              <div
                key={session.id}
                onClick={() => setActiveSessionId(session.id)}
                className={cn(
                  "group relative flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-all cursor-pointer",
                  isActive
                    ? "bg-blue-50/80 text-blue-700 font-semibold shadow-2xs border border-blue-200/60"
                    : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-900"
                )}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <MessageSquare
                    className={cn(
                      "h-3.5 w-3.5 shrink-0",
                      isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
                    )}
                  />
                  <span className="truncate">{session.title}</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleDeleteSession(session.id, e)}
                  className="opacity-0 group-hover:opacity-100 ml-1 rounded-md p-1 text-slate-400 hover:bg-white hover:text-rose-600 transition-all cursor-pointer"
                  title="Delete chat"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      </aside>

      {/* ── Main Chat Arena (Wrapped in Terminal Window Card) ── */}
      <div className="relative z-10 flex flex-1 flex-col rounded-3xl border border-slate-200/90 bg-white shadow-sm overflow-hidden min-w-0">
        {/* Terminal Header Bar (matching Leaderboard window archetype) */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200/80 bg-slate-50/80 px-4 sm:px-6 backdrop-blur-md">
          {/* Left: Window Dots & Sidebar Toggle */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-rose-400 border border-rose-500/20 shadow-2xs" />
              <span className="h-3 w-3 rounded-full bg-amber-400 border border-amber-500/20 shadow-2xs" />
              <span className="h-3 w-3 rounded-full bg-emerald-400 border border-emerald-500/20 shadow-2xs" />
            </div>

            <button
              type="button"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors cursor-pointer ml-1"
              title="Toggle conversation history"
            >
              {isSidebarOpen ? (
                <PanelLeftClose className="h-3.5 w-3.5" />
              ) : (
                <PanelLeftOpen className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Center: File Breadcrumb */}
          <div
            className={cn(
              "hidden sm:flex items-center gap-1.5 text-xs font-mono text-slate-400 tracking-tight",
              jetbrainsMono.className
            )}
          >
            <span>~/cortex/community/copilot-session.tsx</span>
          </div>

          {/* Right: Runtime Indicator */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/60 bg-blue-50/70 px-2.5 py-0.5 text-[11px] font-mono font-medium text-[#0B3F8C]">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isEngineOnline ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                )}
              />
              <span>copilot // agentic runtime</span>
            </span>
          </div>
        </header>

        {/* Message Stream Area */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 md:px-12 space-y-6 bg-slate-50/30">
          <div className="mx-auto max-w-3xl space-y-6">
            {/* Empty Chat Greeting & Suggestions */}
            {messages.length === 0 && (
              <div className="py-10 sm:py-14 text-center space-y-6">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-slate-200/90 shadow-2xs p-2.5">
                  <Image
                    src="/Logo_Notext.svg"
                    alt="Cortex AI"
                    width={38}
                    height={38}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="space-y-1.5 max-w-lg mx-auto">
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#082B63]">
                    What would you like to explore today?
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Ask academic questions, debug Spring Boot code, query CODE-C Hackathon details, or upload error screenshots for diagnostic guidance.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 text-left max-w-2xl mx-auto">
                  {PROMPT_SUGGESTIONS.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setInputQuery(item.prompt);
                          textareaRef.current?.focus();
                        }}
                        className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs hover:border-blue-300 hover:shadow-sm hover:-translate-y-0.5 transition-all cursor-pointer text-left"
                      >
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#0B3F8C] group-hover:bg-blue-600 group-hover:text-white transition-colors mb-2.5">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <p className="text-xs font-semibold text-[#082B63] group-hover:text-blue-600 transition-colors">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {item.prompt}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Conversational Stream */}
            {messages.map((message) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-3 sm:gap-4 items-start transition-opacity",
                    isUser ? "justify-end" : "justify-start"
                  )}
                >
                  {!isUser && (
                    <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-xl bg-white border border-slate-200/80 shadow-2xs p-1">
                      <Image
                        src="/Logo_Notext.svg"
                        alt="Cortex AI"
                        width={22}
                        height={22}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}

                  <div
                    className={cn(
                      "flex flex-col max-w-[88%] sm:max-w-[82%]",
                      isUser ? "items-end" : "items-start"
                    )}
                  >
                    {/* User Uploaded Screenshot Thumbnail */}
                    {message.imageUrl && (
                      <div className="mb-2 overflow-hidden rounded-2xl border border-emerald-200/90 bg-white p-1 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => setExpandedImageUrl(message.imageUrl || null)}
                          className="group relative block cursor-zoom-in overflow-hidden rounded-xl"
                          title="Click to inspect image"
                        >
                          <img
                            src={message.imageUrl}
                            alt="Uploaded attachment"
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = "none";
                            }}
                            className="max-h-52 max-w-xs sm:max-w-sm w-auto rounded-lg object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                          />
                          <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-mono font-medium backdrop-blur-2xs">
                            Inspect 🔍
                          </div>
                        </button>
                      </div>
                    )}

                    {/* Message Bubble */}
                    <div
                      className={cn(
                        "text-sm leading-relaxed",
                        isUser
                          ? "bg-[#EBF8F2] border border-[#BCE8D3] text-[#083D28] font-medium rounded-2xl rounded-tr-xs shadow-2xs p-4"
                          : "bg-white/90 backdrop-blur-xs border border-slate-200 rounded-2xl rounded-tl-xs p-5 shadow-sm text-slate-800 w-full"
                      )}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      ) : (
                        <ChatMarkdown content={message.content} />
                      )}
                    </div>

                    {/* Tool Telemetry Pills */}
                    {!isUser && message.toolsInvoked && message.toolsInvoked.length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {message.toolsInvoked.map((tool, tIdx) => (
                          <span
                            key={tIdx}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 text-slate-600 text-[11px] font-mono px-2.5 py-1 shadow-2xs"
                          >
                            <Zap className="h-3 w-3 text-amber-500" />
                            <span>⚡ {tool}</span>
                          </span>
                        ))}
                      </div>
                    )}

                    <span className="mt-1 text-[10px] font-mono text-slate-400 px-1">
                      {new Date(message.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>

                  {isUser && (
                    <Avatar className="h-8 w-8 shrink-0 ring-1 ring-emerald-300">
                      <AvatarImage
                        src={user?.avatar || user?.profileImageUrl}
                        alt={user?.firstName || "User"}
                      />
                      <AvatarFallback className="bg-emerald-50 text-emerald-800 font-bold text-xs font-mono">
                        {user?.firstName?.[0] || "U"}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              );
            })}

            {/* Thinking / Evaluating Indicator (ChatGPT/Claude-style typing animation) */}
            {isSubmitting && (
              <div className="flex gap-3.5 justify-start animate-in fade-in duration-200">
                <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-xl bg-white border border-slate-200/80 shadow-2xs p-1">
                  <Image
                    src="/Logo_Notext.svg"
                    alt="Cortex AI"
                    width={22}
                    height={22}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="bg-white border border-slate-200/90 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* ── Integrated Bottom Input Dock (Contained in Terminal Card) ── */}
        <footer className="shrink-0 p-3 sm:p-4 bg-white border-t border-slate-200/80">
          <div className="mx-auto max-w-3xl space-y-2">
            {/* Active Image Attachment Chip */}
            {attachedImage && imagePreviewUrl && (
              <div className="flex items-center gap-2 rounded-xl border border-blue-200/80 bg-blue-50/80 p-1.5 pr-3 w-fit text-xs text-blue-900 shadow-2xs animate-in fade-in duration-150">
                <div className="relative h-8 w-8 overflow-hidden rounded-lg border border-blue-300 shrink-0 bg-white">
                  <img
                    src={imagePreviewUrl}
                    alt="Attachment preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="max-w-[200px] truncate font-mono text-[11px] font-medium">
                  {attachedImage.name}
                </span>
                <button
                  type="button"
                  onClick={removeAttachment}
                  className="ml-1 rounded-full p-1 text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer"
                  title="Remove image"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Form Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-2 rounded-2xl border border-slate-200/90 bg-slate-50/50 p-2 shadow-2xs focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 transition-all"
            >
              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />

              {/* Attachment Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition-colors cursor-pointer"
                title="Attach screenshot or diagram"
              >
                <Paperclip className="h-4 w-4" />
              </button>

              {/* Textarea */}
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  attachedImage
                    ? "Ask about this screenshot (or press Enter to analyze)..."
                    : "Ask Cortex Copilot anything, verify code, or query events..."
                }
                className="max-h-36 min-h-[38px] flex-1 resize-none bg-transparent px-2 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-hidden leading-relaxed"
              />

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={(!inputQuery.trim() && !attachedImage) || isSubmitting}
                className="h-9 w-9 shrink-0 rounded-xl bg-emerald-600 hover:bg-emerald-700 p-0 text-white disabled:opacity-40 transition-all cursor-pointer shadow-xs"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
          </div>
        </footer>
      </div>

      {/* ── Image Lightbox Modal ───────────────────────────── */}
      <Dialog
        open={Boolean(expandedImageUrl)}
        onOpenChange={(open) => !open && setExpandedImageUrl(null)}
      >
        <DialogContent className="max-w-4xl border-slate-200 bg-white p-2 sm:p-4 text-slate-800 shadow-xl">
          <DialogTitle className="text-xs font-mono text-slate-500 mb-2">
            Screenshot Inspection View
          </DialogTitle>
          {expandedImageUrl && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <img
                src={expandedImageUrl}
                alt="Enlarged screenshot preview"
                className="max-h-[80vh] w-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default ChatWorkspace;
