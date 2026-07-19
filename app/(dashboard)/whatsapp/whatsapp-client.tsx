"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Bot, Headset, Search, ShoppingCart, Send } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format";
import type { ConversationMessage, ConversationWithMessages } from "@/services/whatsapp";
import { setConversationStatus } from "./actions";

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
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

  const filtered = useMemo(() => {
    if (!search) return conversations;
    return conversations.filter((c) =>
      c.distributor_name.toLowerCase().includes(search.toLowerCase())
    );
  }, [conversations, search]);

  const selected = conversations.find((c) => c.id === selectedId) ?? null;

  function updateStatus(id: string, status: "bot" | "human_active") {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
    startTransition(() => {
      setConversationStatus(id, status);
    });
  }

  function sendMessage() {
    if (!selected || !draft.trim()) return;
    const message: ConversationMessage = {
      id: `local-${Date.now()}`,
      direction: "outbound",
      body: draft.trim(),
      created_at: new Date().toISOString(),
    };
    setConversations((prev) =>
      prev.map((c) =>
        c.id === selected.id ? { ...c, messages: [...c.messages, message] } : c
      )
    );
    setDraft("");
  }

  if (conversations.length === 0) {
    return <EmptyState title="No conversations yet" />;
  }

  return (
    <div className="grid h-[calc(100svh-9.5rem)] grid-cols-1 overflow-hidden rounded-xl border md:grid-cols-[320px_1fr]">
      {/* Conversation list */}
      <div className="flex flex-col border-r">
        <div className="border-b p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search distributor..."
              className="pl-8"
            />
          </div>
        </div>
        <ScrollArea className="flex-1">
          {filtered.map((c) => {
            const lastMessage = c.messages[c.messages.length - 1];
            return (
              <button
                key={c.id}
                onClick={() => setSelectedId(c.id)}
                className={cn(
                  "flex w-full items-start gap-3 border-b px-3 py-3 text-left transition-colors hover:bg-muted/50",
                  selectedId === c.id && "bg-muted"
                )}
              >
                <Avatar className="size-9">
                  <AvatarFallback className="bg-primary/10 text-xs text-primary">
                    {initials(c.distributor_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium">
                      {c.distributor_name}
                    </p>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatDateTime(c.updated_at)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">
                    {lastMessage?.body ?? "No messages yet"}
                  </p>
                  <div className="mt-1">
                    {c.status === "bot" ? (
                      <Badge variant="secondary" className="gap-1 text-xs">
                        <Bot className="size-3" /> Bot
                      </Badge>
                    ) : (
                      <Badge className="gap-1 bg-blue-500/10 text-xs text-blue-600 dark:text-blue-400">
                        <Headset className="size-3" /> Human
                      </Badge>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </ScrollArea>
      </div>

      {/* Chat panel */}
      {selected ? (
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between gap-3 border-b p-3">
            <div className="flex items-center gap-3">
              <Avatar className="size-9">
                <AvatarFallback className="bg-primary/10 text-xs text-primary">
                  {initials(selected.distributor_name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{selected.distributor_name}</p>
                <p className="text-xs text-muted-foreground">
                  +{selected.whatsapp_number}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/orders">
                  <ShoppingCart className="size-4" />
                  Open Order
                </Link>
              </Button>
              {selected.status === "bot" ? (
                <Button size="sm" onClick={() => updateStatus(selected.id, "human_active")}>
                  Take Over
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateStatus(selected.id, "bot")}
                >
                  Return to Bot
                </Button>
              )}
            </div>
          </div>

          <ScrollArea className="flex-1 bg-muted/20 p-4">
            <div className="flex flex-col gap-2">
              {selected.messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "max-w-[75%] rounded-2xl px-3 py-2 text-sm",
                    m.direction === "outbound"
                      ? "self-end bg-primary text-primary-foreground"
                      : "self-start bg-background"
                  )}
                >
                  <p>{m.body}</p>
                  <p
                    className={cn(
                      "mt-1 text-[10px]",
                      m.direction === "outbound"
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    )}
                  >
                    {formatDateTime(m.created_at)}
                  </p>
                </div>
              ))}
            </div>
          </ScrollArea>

          <div className="flex items-center gap-2 border-t p-3">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder={
                selected.status === "bot"
                  ? "Take over the conversation to reply"
                  : "Type a message..."
              }
              disabled={selected.status === "bot"}
            />
            <Button
              size="icon"
              onClick={sendMessage}
              disabled={selected.status === "bot" || !draft.trim()}
              aria-label="Send message"
            >
              <Send className="size-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center">
          <EmptyState title="Select a conversation" />
        </div>
      )}
    </div>
  );
}
