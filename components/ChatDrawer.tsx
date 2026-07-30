"use client";

import React, { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { X, Send, Loader2, MessageSquare, Smile } from "lucide-react";

interface Message {
  sender: "hr" | "seeker";
  text: string;
  timestamp: string;
}

interface ChatDrawerProps {
  applicationId: string | null;
  isOpen: boolean;
  onClose: () => void;
  currentUserRole: "hr" | "seeker";
  title: string; // Job Title
  subtitle: string; // Candidate Name or Recruiter Name
}

const EMOJI_LIST = [
  "👍", "❤️", "😊", "😂", "🎉", "🔥", 
  "🙌", "👏", "💼", "🚀", "💡", "✅", 
  "✨", "👋", "🙏", "💯", "⭐", "🤝", 
  "🎯", "😃", "🤔", "😎", "💬", "📞"
];

export default function ChatDrawer({
  applicationId,
  isOpen,
  onClose,
  currentUserRole,
  title,
  subtitle,
}: ChatDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const realtimeChannelRef = useRef<any>(null);

  // 1. Fetch chat history from Database
  const fetchChatHistory = async (showLoading = false) => {
    if (!applicationId) return;
    if (showLoading) setLoading(true);

    try {
      const { data, error } = await supabase
        .from("applications")
        .select("parsed_data")
        .eq("id", applicationId)
        .single();

      if (error) {
        console.error("Error fetching chat:", error.message);
      } else if (data) {
        const parsed = data.parsed_data || {};
        const chatHistory = parsed.chat_history || [];
        setMessages(chatHistory);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // 2. Setup Realtime Typing Broadcast & Chat Polling
  useEffect(() => {
    if (!isOpen || !applicationId) return;

    fetchChatHistory(true);

    // Subscribe to typing broadcast on Realtime channel
    const channel = supabase.channel(`chat_presence_${applicationId}`);
    realtimeChannelRef.current = channel;

    channel
      .on("broadcast", { event: "typing" }, (payload) => {
        if (payload?.payload?.sender !== currentUserRole) {
          setIsOtherTyping(Boolean(payload?.payload?.isTyping));
        }
      })
      .subscribe();

    const interval = setInterval(() => {
      fetchChatHistory(false);
    }, 4000);

    return () => {
      clearInterval(interval);
      if (realtimeChannelRef.current) {
        supabase.removeChannel(realtimeChannelRef.current);
      }
    };
  }, [applicationId, isOpen, currentUserRole]);

  // 3. Scroll to bottom when message log updates or typing state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOtherTyping]);

  // Handle typing broadcast emission
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);

    if (realtimeChannelRef.current) {
      realtimeChannelRef.current.send({
        type: "broadcast",
        event: "typing",
        payload: { sender: currentUserRole, isTyping: true },
      });
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (realtimeChannelRef.current) {
        realtimeChannelRef.current.send({
          type: "broadcast",
          event: "typing",
          payload: { sender: currentUserRole, isTyping: false },
        });
      }
    }, 2000);
  };

  // Insert Emoji into Message input
  const handleSelectEmoji = (emoji: string) => {
    setNewMessage((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  // 4. Send Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !applicationId || sending) return;

    const messageText = newMessage.trim();
    setNewMessage("");
    setShowEmojiPicker(false);
    setSending(true);

    // Stop typing broadcast
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    if (realtimeChannelRef.current) {
      realtimeChannelRef.current.send({
        type: "broadcast",
        event: "typing",
        payload: { sender: currentUserRole, isTyping: false },
      });
    }

    // Optimistically update local UI state
    const optimisticMsg: Message = {
      sender: currentUserRole,
      text: messageText,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      const { data, error: fetchErr } = await supabase
        .from("applications")
        .select("parsed_data")
        .eq("id", applicationId)
        .single();

      if (fetchErr) throw fetchErr;

      const parsed = data.parsed_data || {};
      const currentHistory = parsed.chat_history || [];
      const updatedHistory = [...currentHistory, optimisticMsg];

      // Update DB
      const { error: updateErr } = await supabase
        .from("applications")
        .update({
          parsed_data: {
            ...parsed,
            chat_history: updatedHistory,
          },
        })
        .eq("id", applicationId);

      if (updateErr) {
        console.error("Failed to save message:", updateErr.message);
      }
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-xs z-[60] transition-opacity"
        onClick={onClose}
      />

      {/* Floating Chat Window Card */}
      <div className="fixed bottom-4 right-4 z-[70] w-[calc(100%-2rem)] sm:w-[380px] h-[520px] bg-white dark:bg-zinc-900 shadow-2xl rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-950 rounded-tl-2xl">
          <div className="min-w-0 flex-1 flex items-center gap-3">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-650 dark:text-indigo-400 shrink-0">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate">{title}</h3>
              <p className="text-xs text-zinc-500 truncate mt-0.5">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-450 hover:bg-zinc-100 dark:hover:bg-zinc-850 hover:text-zinc-650 transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Chat History Panel */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50/50 dark:bg-zinc-900/50">
          {loading && messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
              <div className="h-12 w-12 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">No Messages Yet</h4>
              <p className="text-xs text-zinc-450 max-w-xs">
                Start the conversation with a candidate or recruiter about this position.
              </p>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isCurrentUser = msg.sender === currentUserRole;
              return (
                <div
                  key={index}
                  className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-xs transition-colors ${
                      isCurrentUser
                        ? "bg-indigo-600 text-white rounded-br-xs"
                        : "bg-white border border-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:border-zinc-700 dark:text-white rounded-bl-xs"
                    }`}
                  >
                    <p className="leading-relaxed break-words">{msg.text}</p>
                    <span
                      className={`block text-[9px] mt-1 text-right leading-none ${
                        isCurrentUser ? "text-indigo-200" : "text-zinc-450"
                      }`}
                    >
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              );
            })
          )}

          {/* Typing Indicator Animation */}
          {isOtherTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700 rounded-2xl rounded-bl-xs px-3.5 py-2 flex items-center gap-1.5 shadow-xs">
                <span className="text-xs font-semibold text-zinc-400 mr-1">typing</span>
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0ms]"></span>
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:150ms]"></span>
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:300ms]"></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Emoji Picker Popover */}
        {showEmojiPicker && (
          <div className="p-3 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-6 gap-2 shadow-lg animate-in fade-in duration-150">
            {EMOJI_LIST.map((emoji, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectEmoji(emoji)}
                className="text-lg p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center justify-center cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <form
          onSubmit={handleSendMessage}
          className="p-3.5 border-t border-zinc-150 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setShowEmojiPicker((prev) => !prev)}
            className={`p-2 rounded-xl text-zinc-400 hover:text-indigo-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer ${
              showEmojiPicker ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400" : ""
            }`}
            title="Add Emoji"
          >
            <Smile className="h-5 w-5" />
          </button>

          <input
            type="text"
            value={newMessage}
            onChange={handleInputChange}
            placeholder="Type a message..."
            className="flex-1 rounded-xl border border-zinc-300 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white py-2 px-3.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />

          <button
            type="submit"
            disabled={!newMessage.trim() || sending}
            className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
          >
            {sending ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
            ) : (
              <Send className="h-4.5 w-4.5" />
            )}
          </button>
        </form>
      </div>
    </>
  );
}
