import { useState } from "react";
import ChatWindow from "../components/ChatWindow.jsx";
import SearchModal from "../components/SearchModal.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { ChatProvider, useChat } from "../context/ChatContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function ChatScreen() {
  const { activeRoom } = useChat();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div id="chat-layout" className={activeRoom ? "chat-layout has-active" : "chat-layout"}>
      <Sidebar onNewChat={() => setSearchOpen(true)} />
      <ChatWindow />
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </div>
  );
}

export default function Chat() {
  const { user } = useAuth();
  return (
    <ChatProvider key={user._id}>
      <ChatScreen />
    </ChatProvider>
  );
}
