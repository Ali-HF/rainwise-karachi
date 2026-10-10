import React, { useState } from "react";
import { MessageSquare, Send, Sparkles, Database, ChevronRight, X, Bot, User } from "lucide-react";
import { ChatMessage } from "@/lib/types";
import { sendChatMessage } from "@/lib/api";

interface ChatPanelProps {
  asOf: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ asOf, isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm RainWise, your Karachi weather assistant. Ask me anything about historical patterns, upcoming rainfall probabilities, or tailored clothing advice.",
      suggested_followups: [
        "How much rain fell in August?",
        "When was the hottest day in the dataset?",
        "Will it rain tomorrow in Karachi?",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (queryText?: string) => {
    const text = (queryText || input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { role: "user", content: text };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    setLoading(true);

    try {
      const response = await sendChatMessage(
        newHistory.map((m) => ({ role: m.role, content: m.content })),
        asOf
      );

      const assistantMsg: ChatMessage = {
        role: "assistant",
        content: response.answer,
        data_used: response.data_used,
        suggested_followups: response.suggested_followups,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I had trouble connecting to the weather reasoning engine. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col backdrop-blur-2xl">
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              RainWise Assistant
            </h3>
            <span className="text-[11px] text-sky-400">Grounded strictly in Karachi dataset</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs md:text-sm leading-relaxed shadow-sm ${
                m.role === "user"
                  ? "bg-sky-600 text-white rounded-br-none"
                  : "bg-slate-800/90 border border-slate-700/80 text-slate-200 rounded-bl-none"
              }`}
            >
              <p>{m.content}</p>

              {/* Data Used Chips */}
              {m.data_used && m.data_used.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-slate-700/60 flex flex-wrap gap-1.5">
                  {m.data_used.map((toolCall, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2 py-0.5 rounded-lg bg-sky-950/60 border border-sky-800/60 text-[10px] text-sky-300 font-mono flex items-center gap-1"
                    >
                      <Database className="w-2.5 h-2.5" />
                      Based on: {toolCall.tool}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Suggested Followups */}
            {m.suggested_followups && m.suggested_followups.length > 0 && idx === messages.length - 1 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {m.suggested_followups.map((fText, fIdx) => (
                  <button
                    key={fIdx}
                    onClick={() => handleSend(fText)}
                    className="text-[11px] px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 hover:text-sky-200 transition-all flex items-center gap-1"
                  >
                    <ChevronRight className="w-3 h-3 text-sky-400" />
                    {fText}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-400 p-2">
            <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-spin" />
            <span>Consulting dataset and weather facts...</span>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-slate-800 bg-slate-900/90 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          maxLength={500}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Karachi rainfall, heat or forecast..."
          className="flex-1 bg-slate-800/80 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs md:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-sky-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-white transition-all shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
