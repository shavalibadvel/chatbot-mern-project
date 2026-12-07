import { useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useChat } from "../context/ChatContext.jsx";
import { formatTime } from "../utils/format.js";
import { ChatIcon } from "./Icons.jsx";

export default function MessageList() {
  const { user } = useAuth();
  const { messages, otherIsTyping } = useChat();
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    list.scrollTop = list.scrollHeight;
  }, [messages, otherIsTyping]);

  return (
    <div className="messages" ref={listRef}>
      {messages.length === 0 && (
        <div className="empty-card">
          <span className="empty-badge">
            <ChatIcon />
          </span>
          <strong>No messages yet</strong>
          <small>Send a message to start the conversation</small>
        </div>
      )}
      {messages.map((message) => (
        <div
          key={message.id}
          className={message.senderId === user._id ? "bubble own" : "bubble"}
        >
          <span className="bubble-text">{message.content}</span>
          <time>{formatTime(message.timestamp)}</time>
        </div>
      ))}
      {otherIsTyping && <div className="bubble typing">typing…</div>}
    </div>
  );
}
