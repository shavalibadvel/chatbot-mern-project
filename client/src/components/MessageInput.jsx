import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useChat } from "../context/ChatContext.jsx";
import { setTyping } from "../firebase/chatService.js";
import { SendIcon, SmileIcon } from "./Icons.jsx";

const EMOJIS = ["😀", "😂", "😍", "😎", "🤔", "😢", "👍", "🙏", "👏", "🎉", "🔥", "❤️"];

export default function MessageInput({ roomId }) {
  const { user } = useAuth();
  const { send } = useChat();
  const [text, setText] = useState("");
  const [showEmojis, setShowEmojis] = useState(false);
  const isTyping = useRef(false);
  const timer = useRef(null);

  function stopTyping() {
    clearTimeout(timer.current);
    if (isTyping.current) {
      isTyping.current = false;
      setTyping(roomId, user._id, false);
    }
  }

  // Clear the indicator when leaving the room or logging out.
  useEffect(() => stopTyping, []);

  function handleChange(event) {
    const { value } = event.target;
    setText(value);
    if (!value) return stopTyping();
    if (!isTyping.current) {
      isTyping.current = true;
      setTyping(roomId, user._id, true);
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(stopTyping, 1500);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const message = text.trim();
    if (!message) return;
    send(message);
    setText("");
    setShowEmojis(false);
    stopTyping();
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      {showEmojis && (
        <div className="emoji-picker">
          {EMOJIS.map((emoji) => (
            <button key={emoji} type="button" onClick={() => setText((t) => t + emoji)}>
              {emoji}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        className="icon-button"
        onClick={() => setShowEmojis((s) => !s)}
        aria-label="Add emoji"
      >
        <SmileIcon />
      </button>
      <input
        id="message-input"
        autoComplete="off"
        maxLength={2000}
        placeholder="Type your message…"
        value={text}
        onChange={handleChange}
      />
      <button
        id="send-button"
        type="submit"
        className="primary"
        disabled={!text.trim()}
        aria-label="Send"
      >
        <SendIcon />
      </button>
    </form>
  );
}
