"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { createClient } from "@/utils/supabase/client";

type ConversationItem = {
  id: string;
  doctorId: string;
  doctorName: string;
  latestBody: string;
  lastMessageAt: string | null;
  updatedAt: string | null;
};

type MessageItem = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string | null;
  optimistic?: boolean;
};

type DoctorOption = {
  id: string;
  fullName: string;
};

type FailedMessagePayload = {
  conversationId: string;
  body: string;
};

const MAX_MESSAGE_LENGTH = 4000;

function normalizeMessageBody(value: string) {
  return value.trim();
}

function shortenBody(value: string) {
  if (value.length <= 90) return value;
  return `${value.slice(0, 87)}...`;
}

function formatRelativeTime(value: string | null) {
  if (!value) return "";

  const timestamp = new Date(value).getTime();
  if (!Number.isFinite(timestamp)) return "";

  const now = Date.now();
  const seconds = Math.max(Math.floor((now - timestamp) / 1000), 0);
  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatThreadTime(value: string | null) {
  if (!value) return "";

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function resolveDoctorName(raw: unknown) {
  if (typeof raw !== "string") return "Doctor";
  const normalized = raw.trim();
  return normalized.length > 0 ? normalized : "Doctor";
}

export default function UserDoctorChatWorkspace({
  userId,
  initialDoctorId = null,
}: {
  userId: string;
  initialDoctorId?: string | null;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [conversationItems, setConversationItems] = useState<ConversationItem[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [conversationLoadError, setConversationLoadError] = useState<string | null>(null);

  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageValidationError, setMessageValidationError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [failedMessagePayload, setFailedMessagePayload] = useState<FailedMessagePayload | null>(null);

  const [messageInput, setMessageInput] = useState("");

  const [doctorOptions, setDoctorOptions] = useState<DoctorOption[]>([]);
  const [showStartModal, setShowStartModal] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [startMessage, setStartMessage] = useState("");
  const [startError, setStartError] = useState<string | null>(null);
  const [startingConversation, setStartingConversation] = useState(false);
  const hasAppliedInitialDoctorSelection = useRef(false);

  const selectedConversation =
    conversationItems.find((item) => item.id === selectedConversationId) ?? null;

  const loadDoctorOptions = useCallback(async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name")
      .eq("role", "doctor")
      .order("full_name", { ascending: true });

    if (error) {
      console.error("Failed to load doctors for chat:", error.message);
      return;
    }

    const rows = (Array.isArray(data) ? data : []) as Array<{ id: string; full_name: string | null }>;
    const mapped = rows.map((row) => ({
      id: row.id,
      fullName: resolveDoctorName(row.full_name),
    }));
    setDoctorOptions(mapped);
  }, [supabase]);

  const loadConversations = useCallback(
    async (preserveSelection: boolean) => {
      const { data, error } = await supabase
        .from("doctor_user_conversations")
        .select("id, doctor_id, user_id, created_at, updated_at, last_message_at")
        .eq("user_id", userId)
        .order("last_message_at", { ascending: false, nullsFirst: false })
        .order("updated_at", { ascending: false });

      if (error) {
        console.error("Failed to load conversations:", error.message);
        setConversationLoadError("Could not load conversations right now.");
        return;
      }

      setConversationLoadError(null);

      const conversationRows = (Array.isArray(data) ? data : []) as Array<{
        id: string;
        doctor_id: string;
        last_message_at: string | null;
        updated_at: string | null;
      }>;

      if (conversationRows.length === 0) {
        setConversationItems([]);
        setSelectedConversationId(null);
        return;
      }

      const doctorIds = Array.from(
        new Set(conversationRows.map((row) => row.doctor_id).filter(Boolean)),
      );
      const conversationIds = conversationRows.map((row) => row.id);

      const [doctorsRes, previewsRes] = await Promise.all([
        doctorIds.length > 0
          ? supabase.from("profiles").select("id, full_name").in("id", doctorIds)
          : Promise.resolve({ data: [], error: null }),
        conversationIds.length > 0
          ? supabase
              .from("doctor_user_messages")
              .select("id, conversation_id, body, created_at")
              .in("conversation_id", conversationIds)
              .order("created_at", { ascending: false })
          : Promise.resolve({ data: [], error: null }),
      ]);

      if (doctorsRes.error) {
        console.error("Failed to load doctor names for conversations:", doctorsRes.error.message);
      }

      if (previewsRes.error) {
        console.error("Failed to load latest message previews:", previewsRes.error.message);
      }

      const doctorRows = (Array.isArray(doctorsRes.data) ? doctorsRes.data : []) as Array<{
        id: string;
        full_name: string | null;
      }>;
      const doctorMap = new Map(doctorRows.map((row) => [row.id, resolveDoctorName(row.full_name)]));

      const previewRows = (Array.isArray(previewsRes.data) ? previewsRes.data : []) as Array<{
        conversation_id: string;
        body: string | null;
        created_at: string | null;
      }>;
      const previewMap = new Map<string, { body: string; createdAt: string | null }>();
      for (const preview of previewRows) {
        if (!previewMap.has(preview.conversation_id)) {
          previewMap.set(preview.conversation_id, {
            body: normalizeMessageBody(preview.body ?? ""),
            createdAt: preview.created_at,
          });
        }
      }

      const mappedConversations: ConversationItem[] = conversationRows.map((row) => {
        const preview = previewMap.get(row.id);
        return {
          id: row.id,
          doctorId: row.doctor_id,
          doctorName: doctorMap.get(row.doctor_id) ?? "Doctor",
          latestBody: preview ? shortenBody(preview.body) : "No messages yet",
          lastMessageAt: row.last_message_at ?? preview?.createdAt ?? null,
          updatedAt: row.updated_at ?? null,
        };
      });

      setConversationItems(mappedConversations);
      setSelectedConversationId((current) => {
        if (preserveSelection && current && mappedConversations.some((item) => item.id === current)) {
          return current;
        }

        return mappedConversations[0]?.id ?? null;
      });
    },
    [supabase, userId],
  );

  const loadMessages = useCallback(
    async (conversationId: string, showLoader: boolean) => {
      if (!conversationId) {
        setMessages([]);
        return;
      }

      if (showLoader) {
        setLoadingMessages(true);
      }

      const { data, error } = await supabase
        .from("doctor_user_messages")
        .select("id, conversation_id, sender_id, body, created_at")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (showLoader) {
        setLoadingMessages(false);
      }

      if (error) {
        console.error("Failed to load thread messages:", error.message);
        return;
      }

      const rows = (Array.isArray(data) ? data : []) as Array<{
        id: string;
        conversation_id: string;
        sender_id: string;
        body: string;
        created_at: string | null;
      }>;
      setMessages(
        rows.map((row) => ({
          id: row.id,
          conversationId: row.conversation_id,
          senderId: row.sender_id,
          body: row.body,
          createdAt: row.created_at,
        })),
      );
    },
    [supabase],
  );

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      setLoadingConversations(true);
      await Promise.all([loadDoctorOptions(), loadConversations(false)]);
      if (mounted) {
        setLoadingConversations(false);
      }
    };

    void bootstrap();

    return () => {
      mounted = false;
    };
  }, [loadConversations, loadDoctorOptions]);

  useEffect(() => {
    if (!selectedConversationId) return;

    const timer = window.setTimeout(() => {
      void loadMessages(selectedConversationId, true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [loadMessages, selectedConversationId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void loadConversations(true);
      if (selectedConversationId) {
        void loadMessages(selectedConversationId, false);
      }
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [loadConversations, loadMessages, selectedConversationId]);

  useEffect(() => {
    if (hasAppliedInitialDoctorSelection.current) return;
    if (!initialDoctorId) {
      hasAppliedInitialDoctorSelection.current = true;
      return;
    }

    if (loadingConversations) {
      return;
    }

    const matchingConversation = conversationItems.find(
      (conversation) => conversation.doctorId === initialDoctorId,
    );

    if (matchingConversation) {
      hasAppliedInitialDoctorSelection.current = true;
      const timer = window.setTimeout(() => {
        setSelectedConversationId(matchingConversation.id);
        setShowStartModal(false);
      }, 0);
      return () => {
        window.clearTimeout(timer);
      };
    }

    if (doctorOptions.length === 0) {
      return;
    }

    const doctorExists = doctorOptions.some((doctor) => doctor.id === initialDoctorId);
    if (!doctorExists) {
      hasAppliedInitialDoctorSelection.current = true;
      const timer = window.setTimeout(() => {
        setStartError("Selected doctor is not available.");
      }, 0);
      return () => {
        window.clearTimeout(timer);
      };
    }

    hasAppliedInitialDoctorSelection.current = true;
    const timer = window.setTimeout(() => {
      setSelectedDoctorId(initialDoctorId);
      setShowStartModal(true);
    }, 0);
    return () => {
      window.clearTimeout(timer);
    };
  }, [conversationItems, doctorOptions, initialDoctorId, loadingConversations]);

  const sendMessageToConversation = useCallback(
    async (conversationId: string, rawBody: string, source: "thread" | "start") => {
      const normalizedBody = normalizeMessageBody(rawBody);
      if (!normalizedBody) {
        if (source === "thread") {
          setMessageValidationError("Message cannot be empty.");
        } else {
          setStartError("Message cannot be empty.");
        }
        return false;
      }

      if (normalizedBody.length > MAX_MESSAGE_LENGTH) {
        if (source === "thread") {
          setMessageValidationError(`Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
        } else {
          setStartError(`Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
        }
        return false;
      }

      if (source === "thread") {
        setMessageValidationError(null);
      } else {
        setStartError(null);
      }

      setSendingMessage(true);
      setSendError(null);

      const optimisticId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const optimisticMessage: MessageItem = {
        id: optimisticId,
        conversationId,
        senderId: userId,
        body: normalizedBody,
        createdAt: new Date().toISOString(),
        optimistic: true,
      };
      setMessages((current) => [...current, optimisticMessage]);

      const { error } = await supabase.from("doctor_user_messages").insert({
        conversation_id: conversationId,
        sender_id: userId,
        body: normalizedBody,
      });

      if (error) {
        console.error("Failed to send message:", error.message);
        setSendingMessage(false);
        setMessages((current) => current.filter((item) => item.id !== optimisticId));
        setSendError("Message failed to send. Try again.");
        setFailedMessagePayload({ conversationId, body: normalizedBody });
        if (source === "thread") {
          setMessageInput(normalizedBody);
        }
        return false;
      }

      const nowIso = new Date().toISOString();
      await supabase
        .from("doctor_user_conversations")
        .update({
          last_message_at: nowIso,
          updated_at: nowIso,
        })
        .eq("id", conversationId)
        .eq("user_id", userId);

      setFailedMessagePayload(null);
      setSendingMessage(false);

      await Promise.all([loadConversations(true), loadMessages(conversationId, false)]);
      return true;
    },
    [loadConversations, loadMessages, supabase, userId],
  );

  async function handleThreadSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedConversationId || sendingMessage) {
      return;
    }

    const bodyToSend = messageInput;
    setMessageInput("");
    const sent = await sendMessageToConversation(selectedConversationId, bodyToSend, "thread");
    if (!sent) {
      return;
    }
  }

  async function handleStartConversationSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const doctorId = selectedDoctorId.trim();
    if (!doctorId || !doctorOptions.some((option) => option.id === doctorId)) {
      setStartError("Please choose a valid doctor.");
      return;
    }

    const firstMessage = normalizeMessageBody(startMessage);
    if (!firstMessage) {
      setStartError("Please enter your first message.");
      return;
    }

    if (firstMessage.length > MAX_MESSAGE_LENGTH) {
      setStartError(`Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
      return;
    }

    setStartError(null);
    setStartingConversation(true);

    let conversationId =
      conversationItems.find((conversation) => conversation.doctorId === doctorId)?.id ?? null;

    if (!conversationId) {
      const { data: existingData, error: existingError } = await supabase
        .from("doctor_user_conversations")
        .select("id")
        .eq("doctor_id", doctorId)
        .eq("user_id", userId)
        .maybeSingle();

      if (existingError && existingError.code !== "PGRST116") {
        console.error("Failed to check existing conversation:", existingError.message);
        setStartError("Could not start this conversation. Please try again.");
        setStartingConversation(false);
        return;
      }

      conversationId = (existingData as { id: string } | null)?.id ?? null;
    }

    if (!conversationId) {
      const nowIso = new Date().toISOString();
      const { data: createdData, error: createdError } = await supabase
        .from("doctor_user_conversations")
        .insert({
          doctor_id: doctorId,
          user_id: userId,
          last_message_at: nowIso,
          updated_at: nowIso,
        })
        .select("id")
        .single();

      if (createdError) {
        console.error("Failed to create doctor-user conversation:", createdError.message);
        setStartError("Could not start this conversation. Please try again.");
        setStartingConversation(false);
        return;
      }

      conversationId = (createdData as { id: string }).id;
    }

    setSelectedConversationId(conversationId);
    const sent = await sendMessageToConversation(conversationId, firstMessage, "start");
    setStartingConversation(false);

    if (!sent) {
      return;
    }

    setShowStartModal(false);
    setSelectedDoctorId("");
    setStartMessage("");
  }

  const threadInputLength = messageInput.length;

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="rounded-[1.4rem] bg-white/90 p-4 shadow-[0_20px_45px_-35px_rgba(19,52,97,0.45)] ring-1 ring-white/70 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-[#2f4c83]">Conversations</h2>
            <button
              type="button"
              onClick={() => setShowStartModal(true)}
              className="inline-flex h-9 items-center justify-center rounded-full bg-[#7bb2c1] px-3 text-xs font-semibold text-black transition hover:bg-[#6ca2b4]"
            >
              Start New
            </button>
          </div>

          {conversationLoadError ? (
            <p className="mt-3 rounded-lg border border-[#f2ccd3] bg-[#fff2f5] px-3 py-2 text-xs font-medium text-[#9b4154]">
              {conversationLoadError}
            </p>
          ) : null}

          <div className="mt-4 space-y-2">
            {loadingConversations ? (
              <p className="rounded-lg bg-[#f5f8fd] px-3 py-5 text-center text-sm text-[#6780a6]">
                Loading conversations...
              </p>
            ) : conversationItems.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#d4deea] bg-[#f7fbff] px-4 py-6 text-center">
                <p className="text-sm font-semibold text-[#3a5788]">No conversations yet</p>
                <p className="mt-1 text-xs text-[#63779c]">Start a new conversation with a doctor.</p>
                <button
                  type="button"
                  onClick={() => setShowStartModal(true)}
                  className="mt-3 inline-flex h-9 items-center justify-center rounded-full bg-[#f2a5b8] px-4 text-xs font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
                >
                  Start new conversation
                </button>
              </div>
            ) : (
              conversationItems.map((conversation) => {
                const isSelected = selectedConversationId === conversation.id;
                return (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => {
                      setSelectedConversationId(conversation.id);
                      setMessageValidationError(null);
                    }}
                    className={[
                      "block w-full rounded-xl border px-3 py-3 text-left transition",
                      isSelected
                        ? "border-[#8db7d8] bg-[#ebf5ff]"
                        : "border-[#e2e9f3] bg-white hover:border-[#c5d5ea] hover:bg-[#f8fbff]",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#2f4c83]">
                        {conversation.doctorName}
                      </p>
                      <span className="shrink-0 text-[11px] text-[#7890b3]">
                        {formatRelativeTime(conversation.lastMessageAt)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[#5f7498]">{conversation.latestBody}</p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <section className="flex min-h-[540px] flex-col rounded-[1.4rem] bg-white/90 shadow-[0_20px_45px_-35px_rgba(19,52,97,0.45)] ring-1 ring-white/70">
          {selectedConversation ? (
            <>
              <header className="flex items-center justify-between gap-3 border-b border-[#e6edf7] px-5 py-4">
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-[#2f4c83]">
                    {selectedConversation.doctorName}
                  </h3>
                  <p className="text-xs text-[#647ca1]">
                    Last activity {formatRelativeTime(selectedConversation.lastMessageAt) || "recently"}
                  </p>
                </div>
              </header>

              <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
                {loadingMessages ? (
                  <p className="rounded-lg bg-[#f5f8fd] px-3 py-5 text-center text-sm text-[#6780a6]">
                    Loading messages...
                  </p>
                ) : messages.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#d4deea] bg-[#f7fbff] px-4 py-6 text-center">
                    <p className="text-sm font-semibold text-[#3a5788]">No messages yet</p>
                    <p className="mt-1 text-xs text-[#63779c]">
                      Send your first message to start this conversation.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((message) => {
                      const outbound = message.senderId === userId;
                      return (
                        <div
                          key={message.id}
                          className={outbound ? "flex justify-end" : "flex justify-start"}
                        >
                          <div
                            className={[
                              "max-w-[82%] rounded-2xl px-4 py-2 shadow-[0_8px_20px_-16px_rgba(26,55,98,0.5)]",
                              outbound
                                ? "bg-[#7bb2c1] text-[#11314d]"
                                : "border border-[#e2e9f3] bg-white text-[#2d446f]",
                            ].join(" ")}
                          >
                            <p className="whitespace-pre-wrap text-sm leading-6">{message.body}</p>
                            <p
                              className={[
                                "mt-1 text-[11px]",
                                outbound ? "text-[#1a4e66]" : "text-[#7890b3]",
                              ].join(" ")}
                            >
                              {formatThreadTime(message.createdAt)}
                              {message.optimistic ? " • Sending..." : ""}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {sendError ? (
                <div className="mx-4 mb-3 rounded-lg border border-[#f2ccd3] bg-[#fff2f5] px-3 py-2 text-xs text-[#9b4154] sm:mx-5">
                  <div className="flex items-center justify-between gap-2">
                    <span>{sendError}</span>
                    {failedMessagePayload?.conversationId === selectedConversation.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (!failedMessagePayload) return;
                          void sendMessageToConversation(
                            failedMessagePayload.conversationId,
                            failedMessagePayload.body,
                            "thread",
                          );
                        }}
                        className="inline-flex h-7 items-center justify-center rounded-full bg-[#f2a5b8] px-3 text-[11px] font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
                      >
                        Retry
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <form onSubmit={handleThreadSubmit} className="border-t border-[#e6edf7] px-4 py-3 sm:px-5">
                <label htmlFor="thread-message" className="sr-only">
                  Message
                </label>
                <textarea
                  id="thread-message"
                  value={messageInput}
                  onChange={(event) => setMessageInput(event.target.value)}
                  rows={2}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Type your message..."
                  className="w-full rounded-xl border border-[#d2dce9] bg-white px-3 py-2 text-sm text-[#23395f] placeholder:text-[#8191aa]"
                />
                <div className="mt-2 flex items-center justify-between gap-3">
                  <div className="min-h-5 text-xs text-[#7890b3]">
                    {messageValidationError ? (
                      <span className="font-medium text-[#9b4154]">{messageValidationError}</span>
                    ) : (
                      `${threadInputLength}/${MAX_MESSAGE_LENGTH}`
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={sendingMessage}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-[#8ecff1] px-5 text-sm font-semibold text-[#21406f] transition hover:bg-[#81c2e4] disabled:cursor-not-allowed disabled:bg-[#dceaf3] disabled:text-[#7a8da5]"
                  >
                    {sendingMessage ? "Sending..." : "Send"}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <h3 className="text-xl font-bold tracking-tight text-[#2f4c83]">Select a conversation</h3>
              <p className="mt-1 max-w-md text-sm text-[#5a7096]">
                Choose an existing thread from the left panel or start a new conversation with a doctor.
              </p>
              <button
                type="button"
                onClick={() => setShowStartModal(true)}
                className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-[#f2a5b8] px-6 text-sm font-semibold text-[#21406f] transition hover:bg-[#ec96ac]"
              >
                Start new conversation
              </button>
            </div>
          )}
        </section>
      </div>

      {showStartModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2942]/45 p-3 sm:p-5">
          <div className="w-full max-w-xl rounded-[1.5rem] border border-white/65 bg-white shadow-[0_28px_70px_-28px_rgba(16,46,90,0.45)]">
            <header className="flex items-center justify-between gap-3 border-b border-[#e6edf7] px-5 py-4">
              <h3 className="text-lg font-bold tracking-tight text-[#2f4c83]">Start New Conversation</h3>
              <button
                type="button"
                onClick={() => {
                  setShowStartModal(false);
                  setStartError(null);
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#edf4fb] text-[#5a7298] transition hover:bg-[#e2ecf7]"
                aria-label="Close start conversation modal"
              >
                ×
              </button>
            </header>

            <form onSubmit={handleStartConversationSubmit} className="space-y-4 px-5 py-5">
              <div>
                <label htmlFor="start-doctor" className="mb-1 block text-sm font-semibold text-[#36507d]">
                  Doctor
                </label>
                <select
                  id="start-doctor"
                  value={selectedDoctorId}
                  onChange={(event) => setSelectedDoctorId(event.target.value)}
                  className="h-11 w-full rounded-lg border border-[#d2dce9] bg-white px-3 text-sm text-[#23395f]"
                >
                  <option value="">Select a doctor</option>
                  {doctorOptions.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="start-message" className="mb-1 block text-sm font-semibold text-[#36507d]">
                  First message
                </label>
                <textarea
                  id="start-message"
                  value={startMessage}
                  onChange={(event) => setStartMessage(event.target.value)}
                  rows={4}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="Write your message..."
                  className="w-full rounded-lg border border-[#d2dce9] bg-white px-3 py-2 text-sm text-[#23395f] placeholder:text-[#8191aa]"
                />
                <p className="mt-1 text-right text-xs text-[#7890b3]">
                  {startMessage.length}/{MAX_MESSAGE_LENGTH}
                </p>
              </div>

              {startError ? (
                <p className="rounded-lg border border-[#f2ccd3] bg-[#fff2f5] px-3 py-2 text-sm font-medium text-[#9b4154]">
                  {startError}
                </p>
              ) : null}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowStartModal(false);
                    setStartError(null);
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-[#dfd4f4] px-5 text-sm font-semibold text-[#4b3b88] transition hover:bg-[#d4c7ef]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={startingConversation}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-[#7bb2c1] px-5 text-sm font-semibold text-black transition hover:bg-[#6ca2b4] disabled:cursor-not-allowed disabled:bg-[#dceaf3] disabled:text-[#7a8da5]"
                >
                  {startingConversation ? "Starting..." : "Start Conversation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
