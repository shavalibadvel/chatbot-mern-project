import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client.js";
import { db } from "../firebase/config.js";
import {
  sendMessage,
  subscribeToMessages,
  subscribeToTyping,
  trackPresence,
} from "../firebase/chatService.js";
import { useAuth } from "./AuthContext.jsx";

const ChatContext = createContext(null);
export const useChat = () => useContext(ChatContext);

const NOT_CONFIGURED = "Firebase is not configured. Add your keys to .env and restart.";

export function getOtherUser(room, myId) {
  const other = room.users?.find((u) => (u?._id ?? u) !== myId);
  if (other && typeof other === "object") return other;
  // The backend returned bare ids: populate `users` to show names.
  return { _id: other, fullName: "Unknown user", username: "" };
}

export function ChatProvider({ children }) {
  const { user, clearSession } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [history, setHistory] = useState({ roomId: null, messages: [] });
  const [typing, setTypingUsers] = useState({ roomId: null, userIds: [] });
  const [error, setError] = useState(db ? "" : NOT_CONFIGURED);

  useEffect(() => trackPresence(user._id), [user._id]);

  useEffect(() => {
    let cancelled = false;
    api
      .userRooms()
      .then((fetched) => {
        if (cancelled) return;
        // Keep any room opened while this request was in flight.
        setRooms((current) => [
          ...current,
          ...(fetched || []).filter((r) => !current.some((c) => c._id === r._id)),
        ]);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401) clearSession();
        else setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setRoomsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user._id, clearSession]);

  useEffect(() => {
    if (!activeRoomId) return undefined;
    const stopMessages = subscribeToMessages(
      activeRoomId,
      (messages) => setHistory({ roomId: activeRoomId, messages }),
      () => setError("Could not load messages. Check your Realtime Database rules.")
    );
    const stopTyping = subscribeToTyping(activeRoomId, (userIds) =>
      setTypingUsers({ roomId: activeRoomId, userIds })
    );
    return () => {
      stopMessages();
      stopTyping();
    };
  }, [activeRoomId]);

  const openChatWith = useCallback(
    async (otherUser) => {
      const room = await api.initRoom(otherUser._id);
      // We already know both users, even if /init returns only their ids.
      const fullRoom = { ...room, users: [user, otherUser] };
      setRooms((current) => [fullRoom, ...current.filter((r) => r._id !== room._id)]);
      setActiveRoomId(room._id);
    },
    [user]
  );

  const send = useCallback(
    (text) => {
      sendMessage(activeRoomId, user._id, text)
        .then(() => setError(""))
        .catch((err) => setError(db ? `Message not sent: ${err.message}` : NOT_CONFIGURED));
    },
    [activeRoomId, user._id]
  );

  const value = useMemo(() => {
    const activeRoom = rooms.find((r) => r._id === activeRoomId) || null;
    return {
      rooms,
      roomsLoading,
      activeRoom,
      selectRoom: setActiveRoomId,
      openChatWith,
      messages: history.roomId === activeRoomId ? history.messages : [],
      otherIsTyping:
        typing.roomId === activeRoomId && typing.userIds.some((id) => id !== user._id),
      send,
      error,
    };
  }, [rooms, roomsLoading, activeRoomId, openChatWith, history, typing, user._id, send, error]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
