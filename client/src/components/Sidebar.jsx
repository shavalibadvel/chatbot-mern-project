import { useAuth } from "../context/AuthContext.jsx";
import { getOtherUser, useChat } from "../context/ChatContext.jsx";
import usePresence from "../utils/usePresence.js";
import Avatar from "./Avatar.jsx";
import { ChatIcon, LogoutIcon, PlusIcon } from "./Icons.jsx";

// Only these buttons may have ids starting with "room-"; the tests rely on it.
function RoomItem({ room }) {
  const { user } = useAuth();
  const { activeRoom, selectRoom } = useChat();
  const other = getOtherUser(room, user._id);
  const presence = usePresence(other._id);

  return (
    <li>
      <button
        type="button"
        id={`room-${room._id}`}
        className={activeRoom?._id === room._id ? "list-item active" : "list-item"}
        onClick={() => selectRoom(room._id)}
      >
        <Avatar user={other} online={presence.online} />
        <span className="list-text">
          <strong>{other.fullName}</strong>
          <small>{presence.label}</small>
        </span>
      </button>
    </li>
  );
}

export default function Sidebar({ onNewChat }) {
  const { user, logout } = useAuth();
  const { rooms, roomsLoading } = useChat();

  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <Avatar user={user} online />
        <div className="list-text">
          <strong id="user-name">{user.fullName}</strong>
          <small id="user-username">@{user.username}</small>
        </div>
        <button
          id="logout-button"
          type="button"
          className="icon-button"
          onClick={logout}
          aria-label="Log out"
          title="Log out"
        >
          <LogoutIcon />
        </button>
      </header>

      <div className="new-chat">
        <button id="new-chat-button" type="button" className="primary" onClick={onNewChat}>
          <PlusIcon size={16} /> New Chat
        </button>
      </div>

      <h2 className="section-title">Recent chats</h2>

      {rooms.length > 0 ? (
        <ul className="list">
          {rooms.map((room) => (
            <RoomItem key={room._id} room={room} />
          ))}
        </ul>
      ) : (
        <div className="empty">
          <ChatIcon size={30} />
          <p>{roomsLoading ? "Loading conversations…" : "No conversations yet"}</p>
          {!roomsLoading && <small>Search for users to start chatting</small>}
        </div>
      )}
    </aside>
  );
}
