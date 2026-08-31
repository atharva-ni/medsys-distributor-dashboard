"use client";

import { useEffect, useMemo, useRef, useState, useTransition, Fragment } from "react";
import Link from "next/link";
import { Bot, Headset, Search, ShoppingCart, Send, ArrowLeft, Smile, Paperclip, MoreVertical, Phone, Video, FileText } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";
import type { ConversationMessage, ConversationWithMessages } from "@/services/whatsapp";
import { setConversationStatus } from "./actions";
import { IS_MOCK_MODE } from "@/lib/mock-mode";
import { createClient } from "@/lib/supabase/client";

function formatMessageTime(dateStr: string) {
  try {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase();
  } catch {
    return "";
  }
}

function formatDateSeparator(dateStr: string) {
  try {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
    }
  } catch {
    return "";
  }
}

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}

function parseMessageContent(m: ConversationMessage) {
  let text = m.body || "";
  let interactiveDetails: {
    type: "button" | "list";
    text: string;
    options?: string[];
  } | null = null;

  if (text && text.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(text);
      if (parsed.type === "interactive" && parsed.interactive) {
        const interactive = parsed.interactive;
        text = interactive.body?.text || "";
        
        if (interactive.type === "button") {
          const buttons = (interactive.action?.buttons || []) as Array<{ reply?: { title?: string; id?: string } }>;
          interactiveDetails = {
            type: "button",
            text: text,
            options: buttons.map((b) => b.reply?.title || b.reply?.id || ""),
          };
        } else if (interactive.type === "list") {
          const sections = (interactive.action?.sections || []) as Array<{ rows?: Array<{ title: string; description?: string }> }>;
          const options: string[] = [];
          sections.forEach((s) => {
            s.rows?.forEach((r) => {
              options.push(r.title + (r.description ? ` (${r.description})` : ""));
            });
          });
          interactiveDetails = {
            type: "list",
            text: text,
            options: options,
          };
        }
      } else if (parsed.text?.body) {
        text = parsed.text.body;
      }

    } catch {
      // Not valid JSON, keep as is
    }
  }

  // If inbound click and body is empty, construct a friendly label
  if (m.direction === "inbound" && (!text || text.trim() === "")) {
    if (m.button_id) {
      const friendlyBtn = m.button_id
        .replace(/_/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase());
      text = friendlyBtn;
    } else if (m.list_id) {
      const friendlyTitle = m.list_title || m.list_id;
      text = friendlyTitle;
    } else {
      text = "Interaction event";
    }
  }

  return { text, interactiveDetails };
}

export function WhatsappClient({
  conversations: initialConversations,
}: {
  conversations: ConversationWithMessages[];
}) {
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialConversations[0]?.id ?? null
  );
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const list = !search
      ? conversations
      : conversations.filter((c) =>
          c.distributor_name.toLowerCase().includes(search.toLowerCase())
        );
    return [...list].sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  }, [conversations, search]);

  const selected = conversations.find((c) => c.id === selectedId) ?? null;

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      container.scrollTop = container.scrollHeight;
      const timeoutId = setTimeout(() => {
        container.scrollTop = container.scrollHeight;
      }, 0);
      return () => clearTimeout(timeoutId);
    }
  }, [selectedId, selected?.messages.length]);

  useEffect(() => {
    if (IS_MOCK_MODE) return;

    const supabase = createClient();

    // Subscribe to whatsapp_messages inserts
    const messagesChannel = supabase
      .channel("realtime-messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "whatsapp_messages",
        },
        (payload) => {
          const row = payload.new as Record<string, unknown>;
          const newMessage = row as unknown as ConversationMessage;
          setConversations((prev) =>
            prev.map((c) => {
              if (c.id === row.conversation_id) {
                const hasReal = c.messages.some((m) => m.id === newMessage.id);
                if (hasReal) return c;

                // Check for matching local message to replace
                const localIndex = c.messages.findIndex(
                  (m) => m.id.startsWith("local-") && m.body === newMessage.body
                );

                if (localIndex !== -1) {
                  const updatedMessages = [...c.messages];
                  updatedMessages[localIndex] = {
                    id: newMessage.id,
                    direction: newMessage.direction,
                    body: newMessage.body,
                    button_id: newMessage.button_id,
                    list_id: newMessage.list_id,
                    list_title: newMessage.list_title,
                    attachment_url: newMessage.attachment_url,
                    attachment_name: newMessage.attachment_name,
                    attachment_type: newMessage.attachment_type,
                    created_at: newMessage.created_at,
                  };
                  return { ...c, messages: updatedMessages };
                }

                return {
                  ...c,
                  updated_at: newMessage.created_at,
                  messages: [
                    ...c.messages,
                    {
                      id: newMessage.id,
                      direction: newMessage.direction,
                      body: newMessage.body,
                      button_id: newMessage.button_id,
                      list_id: newMessage.list_id,
                      list_title: newMessage.list_title,
                      attachment_url: newMessage.attachment_url,
                      attachment_name: newMessage.attachment_name,
                      attachment_type: newMessage.attachment_type,
                      created_at: newMessage.created_at,
                    },
                  ],
                };
              }
              return c;
            })
          );
        }
      )
      .subscribe();

    // Subscribe to whatsapp_conversations inserts and updates
    const conversationsChannel = supabase
      .channel("realtime-conversations")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "whatsapp_conversations",
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const newConv = payload.new;
            // Fetch distributor details for the new conversation
            const { data: dist } = await supabase
              .from("distributors")
              .select("name, whatsapp_number")
              .eq("id", newConv.distributor_id)
              .single();

            const formattedConv: ConversationWithMessages = {
              id: newConv.id,
              distributor_id: newConv.distributor_id,
              distributor_name: dist?.name ?? "Unknown",
              whatsapp_number: dist?.whatsapp_number ?? "",
              status: newConv.status,
              bot_step: newConv.bot_step,
              updated_at: newConv.updated_at,
              messages: [],
            };

            setConversations((prev) => {
              if (prev.some((c) => c.id === formattedConv.id)) return prev;
              return [formattedConv, ...prev];
            });
          } else if (payload.eventType === "UPDATE") {
            const updatedConv = payload.new;
            setConversations((prev) =>
              prev.map((c) => {
                if (c.id === updatedConv.id) {
                  return {
                    ...c,
                    status: updatedConv.status,
                    bot_step: updatedConv.bot_step,
                    updated_at: updatedConv.updated_at,
                  };
                }
                return c;
              })
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(conversationsChannel);
    };
  }, []);

  function updateStatus(id: string, status: "bot" | "human_active") {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
    startTransition(() => {
      setConversationStatus(id, status);
    });
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !selected) return;

    setUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const filePath = `${Date.now()}.${fileExt}`;
      const supabase = createClient();

      // 1. Upload to Supabase storage bucket
      const { error: uploadError } = await supabase.storage
        .from("whatsapp_attachments")
        .upload(filePath, file);

      if (uploadError) {
        console.error("Storage upload error:", uploadError);
        alert("Failed to upload attachment to Supabase Storage. Make sure the public bucket 'whatsapp_attachments' exists.");
        setUploading(false);
        return;
      }

      // 2. Get public url
      const { data: { publicUrl } } = supabase.storage
        .from("whatsapp_attachments")
        .getPublicUrl(filePath);

      // 3. Auto-takeover bot if active
      if (selected.status === "bot") {
        updateStatus(selected.id, "human_active");
      }

      // 4. Optimistically insert outbound message locally
      const localId = `local-${Date.now()}`;
      const localMessage: ConversationMessage = {
        id: localId,
        direction: "outbound",
        body: file.name,
        attachment_url: publicUrl,
        attachment_name: file.name,
        attachment_type: file.type,
        created_at: new Date().toISOString(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === selected.id ? { ...c, messages: [...c.messages, localMessage] } : c
        )
      );

      // 5. Insert into Supabase table
      if (!IS_MOCK_MODE) {
        const { error: dbError } = await supabase
          .from("whatsapp_messages")
          .insert({
            conversation_id: selected.id,
            direction: "outbound",
            body: file.name,
            attachment_url: publicUrl,
            attachment_name: file.name,
            attachment_type: file.type,
          });

        if (dbError) {
          console.error("Database insert error:", dbError);
        }
      }
    } catch (err) {
      console.error("Upload handler error:", err);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function sendMessage() {
    if (!selected || !draft.trim()) return;

    const bodyText = draft.trim();
    setDraft("");

    // 1. If currently in bot status, auto take over
    if (selected.status === "bot") {
      updateStatus(selected.id, "human_active");
    }

    // 2. Insert to local state immediately for instant UI feedback
    const localId = `local-${Date.now()}`;
    const localMessage: ConversationMessage = {
      id: localId,
      direction: "outbound",
      body: bodyText,
      created_at: new Date().toISOString(),
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === selected.id ? { ...c, messages: [...c.messages, localMessage] } : c
      )
    );

    // 3. Write to Supabase database
    if (!IS_MOCK_MODE) {
      const supabase = createClient();
      supabase
        .from("whatsapp_messages")
        .insert({
          conversation_id: selected.id,
          direction: "outbound",
          body: bodyText,
        })
        .then(({ error }) => {
          if (error) {
            console.error("Failed to send message to Supabase:", error);
          }
        });
    }
  }

  if (conversations.length === 0) {
    return <EmptyState title="No conversations yet" />;
  }

  return (
    <div className="flex h-full w-full overflow-hidden rounded-xl border border-[#222e35] bg-[#111b21]">
      {/* Conversation list */}
      <div className={cn(
        "w-full md:w-[320px] flex-shrink-0 flex flex-col bg-[#111b21] border-r border-[#222e35] h-full",
        selectedId ? "hidden md:flex" : "flex"
      )}>
        {/* Sidebar Header with search */}
        <div className="bg-[#111b21] p-3 border-b border-[#222e35]">
          <div className="relative bg-[#202c33] rounded-lg flex items-center w-full">
            <Search className="pointer-events-none absolute left-3 size-4 text-[#8696a0]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search or start new chat"
              className="pl-10 pr-4 bg-transparent border-none text-[#e9edef] placeholder:text-[#8696a0] focus-visible:ring-0 focus-visible:ring-offset-0 focus:ring-0 h-9 text-[14px] w-full"
            />
          </div>
        </div>

        {/* Chats list */}
        <div className="flex-1 overflow-y-auto min-h-0 bg-[#111b21]">
          {filtered.map((c) => {
            const lastMessage = c.messages[c.messages.length - 1];
            const { text: lastMsgText } = lastMessage ? parseMessageContent(lastMessage) : { text: "No messages yet" };
            const isSelected = selectedId === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={cn(
                  "flex w-full items-start gap-3 border-b border-[#222e35]/30 px-4 py-3.5 text-left transition-colors hover:bg-[#202c33]",
                  isSelected ? "bg-[#2a3942] hover:bg-[#2a3942]" : ""
                )}
              >
                <Avatar className="size-12">
                  <AvatarFallback className="bg-[#4f5e67] text-sm text-white font-medium">
                    {initials(c.distributor_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[15px] font-normal text-[#e9edef]">
                      {c.distributor_name}
                    </p>
                    <span className="shrink-0 text-xs text-[#8696a0] font-light">
                      {formatDateTime(c.updated_at)}
                    </span>
                  </div>
                  <p className="truncate text-[13px] text-[#8696a0] font-light mt-0.5">
                    {lastMsgText}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    {c.status === "bot" ? (
                      <Badge variant="outline" className="gap-1 text-[10px] font-medium border-[#00a884]/30 text-[#00a884] bg-[#00a884]/5 rounded-full px-2 py-0.5">
                        <Bot className="size-3" /> Bot
                      </Badge>
                    ) : (
                      <Badge className="gap-1 text-[10px] font-medium bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-full px-2 py-0.5">
                        <Headset className="size-3" /> Human
                      </Badge>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat panel */}
      {selected ? (
        <div className={cn(
          "flex-1 min-w-0 flex flex-col bg-[#0b141a] h-full",
          selectedId ? "flex" : "hidden md:flex"
        )}>
          {/* Chat Pane Header */}
          <div className="flex items-center justify-between gap-3 bg-[#202c33] border-b border-[#222e35] py-2.5 px-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {/* Back Button on Mobile */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-[#8696a0] hover:text-[#e9edef] -ml-2"
                onClick={() => setSelectedId(null)}
                aria-label="Back to chats"
              >
                <ArrowLeft className="size-5" />
              </Button>
              <Avatar className="size-10">
                <AvatarFallback className="bg-[#4f5e67] text-white font-medium text-sm">
                  {initials(selected.distributor_name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-[#e9edef] truncate">{selected.distributor_name}</p>
                <p className="text-[12px] text-[#8696a0] font-light truncate">
                  +{selected.whatsapp_number}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 shrink-0">
              {/* Mock Video / Phone Icons for Real UI completeness */}
              <div className="hidden sm:flex items-center gap-3.5 text-[#8696a0]">
                <Video className="size-4.5 cursor-pointer hover:text-[#e9edef] transition-colors" />
                <Phone className="size-4 cursor-pointer hover:text-[#e9edef] transition-colors" />
                <Search className="size-4.5 cursor-pointer hover:text-[#e9edef] transition-colors" />
                <MoreVertical className="size-4.5 cursor-pointer hover:text-[#e9edef] transition-colors" />
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" asChild className="border-[#222e35] text-[#00a884] hover:bg-[#2a3942] hover:text-[#00a884] bg-transparent text-xs py-1 h-8">
                  <Link href="/orders">
                    <ShoppingCart className="size-3.5" />
                    Open Order
                  </Link>
                </Button>
                {selected.status === "bot" ? (
                  <Button size="sm" onClick={() => updateStatus(selected.id, "human_active")} className="bg-[#00a884] text-[#111b21] hover:bg-[#00c298] font-semibold text-xs py-1 h-8">
                    Take Over
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateStatus(selected.id, "bot")}
                    className="border-[#222e35] text-[#8696a0] hover:bg-[#2a3942] hover:text-[#e9edef] bg-transparent text-xs py-1 h-8"
                  >
                    Return to Bot
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div 
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto min-h-0 p-4" 
            style={{ 
              backgroundColor: '#0b141a', 
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M20 20c0-5.5 4.5-10 10-10s10 4.5 10 10-4.5 10-10 10-10-4.5-10-10zm60 60c0-5.5 4.5-10 10-10s10 4.5 10 10-4.5 10-10 10-10-4.5-10-10zM35 85c0-2.8 2.2-5 5-5s5 2.2 5 5-2.2 5-5 5-5-2.2-5-5zm50-50c0-2.8 2.2-5 5-5s5 2.2 5 5-2.2 5-5 5-5-2.2-5-5z'/%3E%3Ccircle cx='15' cy='60' r='1.5'/%3E%3Ccircle cx='75' cy='15' r='1.5'/%3E%3Ccircle cx='105' cy='55' r='1'/%3E%3Cpath d='M10 90 Q 25 95 40 90' fill='none' stroke='%23ffffff' stroke-opacity='0.02'/%3E%3Cpath d='M70 25 Q 85 20 100 25' fill='none' stroke='%23ffffff' stroke-opacity='0.02'/%3E%3C/g%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat'
            }}
          >
            <div className="flex flex-col gap-3">
              {selected.messages.map((m, idx) => {
                const prevMsg = selected.messages[idx - 1];
                const showDateSeparator = !prevMsg || 
                  new Date(prevMsg.created_at).toDateString() !== new Date(m.created_at).toDateString();
                
                const { text, interactiveDetails } = parseMessageContent(m);
                const isOutbound = m.direction === "outbound";
                
                return (
                  <Fragment key={m.id}>
                    {showDateSeparator && (
                      <div className="self-center my-3 bg-[#182229] text-[#8696a0] text-[11px] font-medium px-3 py-1 rounded-md shadow-sm uppercase tracking-wider select-none border border-[#222e35]/30">
                        {formatDateSeparator(m.created_at)}
                      </div>
                    )}
                    
                    <div className={cn(
                      "flex flex-col gap-1 w-full",
                      isOutbound ? "items-end" : "items-start"
                    )}>
                      {/* Message Bubble */}
                      <div
                        className={cn(
                          "max-w-[85%] sm:max-w-[65%] rounded-lg px-3 py-1.5 pb-5.5 text-[14.5px] leading-relaxed shadow-sm relative min-w-[100px]",
                          isOutbound
                            ? "bg-[#005c4b] text-[#e9edef] rounded-tr-none border border-[#005c4b]/50"
                            : "bg-[#202c33] text-[#e9edef] rounded-tl-none border border-[#202c33]/50"
                        )}
                      >
                        {/* Message Body */}
                        <p className="whitespace-pre-wrap pr-10">{text}</p>

                        {m.attachment_url && (
                          <div className="mt-1.5 mb-1 max-w-[280px] overflow-hidden rounded">
                            {m.attachment_type?.startsWith("image/") ? (
                              <img 
                                src={m.attachment_url} 
                                alt={m.attachment_name || "Image"} 
                                className="w-full h-auto object-cover max-h-60 rounded cursor-pointer hover:opacity-90 transition-opacity"
                                onClick={() => window.open(m.attachment_url!, "_blank")}
                              />
                            ) : (
                              <a 
                                href={m.attachment_url} 
                                target="_blank" 
                                rel="noreferrer"
                                className={cn(
                                  "flex items-center gap-2.5 p-2.5 rounded-lg text-xs font-medium border transition-colors",
                                  isOutbound 
                                    ? "bg-black/20 hover:bg-black/30 border-primary-foreground/15 text-primary-foreground" 
                                    : "bg-[#182229] hover:bg-[#182229]/80 border-[#222e35] text-[#e9edef]"
                                )}
                              >
                                <FileText className="size-5 shrink-0 text-[#00a884]" />
                                <div className="truncate flex-1 min-w-0">
                                  <div className="font-semibold truncate">{m.attachment_name || "Document"}</div>
                                  <div className="text-[10px] opacity-60">Click to view/download</div>
                                </div>
                              </a>
                            )}
                          </div>
                        )}

                        
                        {/* Timestamp & Double Checkmarks aligned at bottom-right */}
                        <div className="flex items-center justify-end gap-1 mt-1 shrink-0 self-end absolute bottom-1 right-2 select-none">
                          <span className={cn(
                            "text-[10px] font-light",
                            isOutbound ? "text-[#e9edef]/60" : "text-[#8696a0]"
                          )}>
                            {formatMessageTime(m.created_at)}
                          </span>
                          {isOutbound && (
                            <span className="text-[#53bdeb] shrink-0">
                              <svg viewBox="0 0 16 15" width="15" height="14" fill="currentColor" className="size-3.5">
                                <path d="M15.01 3.3a.75.75 0 0 0-1.08.02L6.32 10.94 2.92 7.7a.75.75 0 1 0-1.04 1.08l3.96 3.77a.75.75 0 0 0 1.06-.02l8.13-8.16a.75.75 0 0 0-.02-1.07z"/>
                              </svg>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Interactive Options rendered OUTSIDE and BELOW the bubble, just like WhatsApp Web */}
                      {interactiveDetails && (
                        <div className="w-full max-w-[85%] sm:max-w-[65%] mt-1">
                          {interactiveDetails.type === "button" && interactiveDetails.options && interactiveDetails.options.length > 0 && (
                            <div className={cn(
                              "flex flex-col gap-1.5 w-full",
                              isOutbound ? "items-end" : "items-start"
                            )}>
                              {interactiveDetails.options.map((opt, oIdx) => (
                                <div
                                  key={oIdx}
                                  className="bg-[#202c33] hover:bg-[#2a3942] border border-[#222e35]/80 text-[#53bdeb] text-center font-semibold py-2 px-4 rounded-lg shadow-sm cursor-pointer transition-colors text-xs w-full sm:w-auto sm:min-w-[200px] max-w-xs"
                                >
                                  {opt}
                                </div>
                              ))}
                            </div>
                          )}

                          {interactiveDetails.type === "list" && (
                            <div className={cn(
                              "flex flex-col gap-1 w-full",
                              isOutbound ? "items-end" : "items-start"
                            )}>
                              {/* List Button */}
                              <div className="bg-[#202c33] border border-[#222e35]/80 rounded-lg shadow-sm py-2 px-4 text-xs font-semibold text-[#53bdeb] flex items-center justify-between w-full sm:w-[220px]">
                                <span className="flex items-center gap-1.5">
                                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" className="text-[#8696a0]">
                                    <path d="M4 6h16v2H4zm0 5h16v2H4zm0 5h16v2H4z"/>
                                  </svg>
                                  View Options
                                </span>
                              </div>
                              
                              {/* List Items shown below */}
                              {interactiveDetails.options && interactiveDetails.options.length > 0 && (
                                <div className="bg-[#1f2c34] border border-[#222e35] rounded-lg shadow-md divide-y divide-[#222e35]/40 overflow-hidden w-full sm:w-[220px] mt-1">
                                  {interactiveDetails.options.map((opt, oIdx) => (
                                    <div key={oIdx} className="py-2 px-3 text-[12px] text-[#e9edef] hover:bg-[#2a3942] transition-colors cursor-pointer">
                                      {opt}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </Fragment>
                );
              })}
                </div>
              </div>

          {/* Composer / Input Area */}
          <div className="bg-[#202c33] border-t border-[#222e35] p-2.5 flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-3.5 text-[#8696a0]">
              <Smile className="size-5.5 cursor-pointer hover:text-[#e9edef] transition-colors" />
              <Paperclip 
                className={cn(
                  "size-5 cursor-pointer hover:text-[#e9edef] transition-colors",
                  uploading && "animate-pulse pointer-events-none opacity-50"
                )}
                onClick={() => fileInputRef.current?.click()}
              />
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={handleFileChange} 
                disabled={uploading}
              />
            </div>
            
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder="Type a message..."
              className="bg-[#2a3942] border-none text-[#e9edef] placeholder:text-[#8696a0] focus-visible:ring-0 focus-visible:ring-offset-0 focus:ring-0 rounded-lg py-2 px-4 h-10 text-[14px] flex-1"
            />
            
            <Button
              size="icon"
              onClick={sendMessage}
              disabled={!draft.trim()}
              aria-label="Send message"
              className="bg-transparent hover:bg-transparent text-[#00a884] hover:text-[#00c298] disabled:text-[#8696a0]/30 disabled:bg-transparent shrink-0"
            >
              <Send className="size-5.5" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-col flex-1 items-center justify-center bg-[#222e35]/10 border-l border-[#222e35]/30">
          <EmptyState title="Select a conversation to start messaging" />
        </div>
      )}
    </div>
  );
}
