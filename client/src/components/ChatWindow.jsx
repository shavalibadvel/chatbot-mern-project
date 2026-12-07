import { useAuth } from "../context/AuthContext.jsx";
import { getOtherUser, useChat } from "../context/ChatContext.jsx";
import usePresence from "../utils/usePresence.js";
import Avatar from "./Avatar.jsx";
import { ChatIcon } from "./Icons.jsx";
import MessageInput from "./MessageInput.jsx";
import MessageList from "./MessageList.jsx";

export default function ChatWindow() {
  const { user } = useAuth();
  const { activeRoom, selectRoom, otherIsTyping, error } = useChat();
  const other = activeRoom ? getOtherUser(activeRoom, user._id) : null;
  const presence = usePresence(other?._id);

  return (
    <section id="chat-window" className="chat-window">
      {error && (
        <p className="banner" role="alert">
          {error}
        </p>
      )}
      {!activeRoom ? (
        <div className="empty centered">
          <span className="empty-badge">
            <ChatIcon size={30} />
          </span>
          <h2>No chat selected</h2>
          <p>Select a conversation from the sidebar or start a new chat to begin messaging</p>
        </div>
      ) : (
        <>
          <header className="chat-header">
            <button
              type="button"
              className="icon-button back-button"
              onClick={() => selectRoom(null)}
              aria-label="Back to chats"
            >
              ←
            </button>
            <Avatar user={other} online={presence.online} />
            <div className="list-text">
              <strong>{other.fullName}</strong>
              <small className={otherIsTyping ? "typing" : undefined}>
                {otherIsTyping ? "typing…" : presence.label}
              </small>
            </div>
          </header>
          <MessageList />
          {/* key resets the draft and typing state when switching rooms */}
          <MessageInput key={activeRoom._id} roomId={activeRoom._id} />
        </>
      )}
    </section>
  );
}
