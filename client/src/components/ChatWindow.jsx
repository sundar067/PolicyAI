import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Plus, MessageSquare } from "lucide-react";

import api from "../services/api";
import MessageBubble from "./MessageBubble";

const starterQuestions = [
  "When must travel expense claims be submitted?",
  "What does the policy say about missing receipts?",
  "Are travel expense exceptions automatically approved?",
];

export default function ChatWindow() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatId, setChatId] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const endRef = useRef(null);

  // Load previous conversations
  async function loadHistory() {
    try {
      const { data } = await api.get("/chat/history");
      setHistory(data.chats || []);
    } catch {
      // Keep the chat available if history cannot be loaded
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  // Scroll to the latest message
  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // Send a question to the assistant
  async function send(text = question) {
    const q = text.trim();

    if (!q || loading) return;

    setQuestion("");
    setError("");

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: q,
        createdAt: new Date(),
      },
    ]);

    setLoading(true);

    try {
      const { data } = await api.post("/chat/ask", {
        question: q,
        chatId,
      });

      setChatId(data.chatId);

      setMessages((prev) => [
        ...prev,
        {
          ...data.message,
          role: "assistant",
        },
      ]);

      loadHistory();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not get an answer.",
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I could not process that request. Please try again.",
          citations: [],
          warnings: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  // Save message feedback
  async function feedback(message, rating) {
    try {
      await api.post("/chat/feedback", {
        chatId,
        messageId: message._id,
        rating,
      });
    } catch {
      setError("Feedback could not be saved.");
    }
  }

  // Start a new conversation
  function newChat() {
    setChatId(null);
    setMessages([]);
    setError("");
  }

  // Open an existing conversation
  async function openChat(id) {
    try {
      const { data } = await api.get("/chat/history");

      const chat = data.chats.find((c) => c._id === id);

      if (chat) {
        setChatId(id);
        setMessages(chat.messages || []);
      }
    } catch {
      // Keep the current conversation unchanged
    }
  }

  return (
    <div className="chat-layout">
      {/* Conversation History */}
      <aside className="chat-history panel">
        <button className="button primary full-width" onClick={newChat}>
          <Plus size={16} />
          New conversation
        </button>

        <div className="history-label">RECENT CONVERSATIONS</div>

        {history.map((chat) => (
          <button
            className={`history-item ${chat._id === chatId ? "selected" : ""}`}
            key={chat._id}
            onClick={() => openChat(chat._id)}
          >
            <MessageSquare size={15} />

            <span>{chat.title}</span>
          </button>
        ))}

        {!history.length && (
          <p className="muted tiny">Your conversations will appear here.</p>
        )}
      </aside>

      {/* Main Chat Area */}
      <section className="chat-main panel">
        {/* Chat Header */}
        <div className="chat-top">
          <div className="bot-mark">
            <Sparkles size={18} />
          </div>

          <div>
            <b>PolicyAI Assistant</b>
            <small>Answers grounded in your approved documents</small>
          </div>

          <span className="online-dot">Evidence-first</span>
        </div>

        {/* Chat Messages */}
        <div className="chat-messages">
          {!messages.length && (
            <div className="chat-welcome">
              <div className="welcome-icon">
                <Sparkles size={25} />
              </div>

              <h2>Ask your policies anything.</h2>

              <p>
                Get clear answers with traceable source references from your
                uploaded policy documents.
              </p>

              <div className="suggestion-grid">
                {starterQuestions.map((q) => (
                  <button key={q} onClick={() => send(q)}>
                    {q}
                    <span>↗</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <MessageBubble
              key={message._id || index}
              message={message}
              onFeedback={message.role === "assistant" ? feedback : null}
            />
          ))}

          {loading && (
            <div className="typing">
              <span></span>
              <span></span>
              <span></span>
              Searching policy evidence...
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Error Message */}
        {error && <div className="alert error">{error}</div>}

        {/* Message Input */}
        <div className="chat-composer">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Ask a question about your policies..."
            rows={2}
          />

          <button
            className="send-button"
            onClick={() => send()}
            disabled={loading || !question.trim()}
          >
            <Send size={17} />
          </button>

          <small>
            AI can make mistakes. Verify important policy decisions against the
            cited source.
          </small>
        </div>
      </section>
    </div>
  );
}
