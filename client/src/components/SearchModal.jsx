import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useChat } from "../context/ChatContext.jsx";
import Avatar from "./Avatar.jsx";

export default function SearchModal({ onClose }) {
  const { user } = useAuth();
  const { openChatWith } = useChat();
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState({ term: "", users: [] });
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);

  const query = term.trim();

  // Debounced search; stale requests are aborted.
  useEffect(() => {
    setError("");
    if (!query) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const users = await api.searchUsers(query, controller.signal);
        setSearch({ term: query, users: (users || []).filter((u) => u._id !== user._id) });
      } catch (err) {
        if (err.name === "AbortError") return;
        setSearch({ term: query, users: [] });
        // Some backends answer 404 when nothing matches.
        if (err.status !== 404) setError(err.message);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, user._id]);

  async function handleSelect(otherUser) {
    setOpening(true);
    try {
      await openChatWith(otherUser);
      onClose();
    } catch (err) {
      setError(err.message);
      setOpening(false);
    }
  }

  const ready = query && search.term === query;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label="Find people to chat">
        <header className="modal-header">
          <h2>Find People to Chat</h2>
          <button
            id="close-search"
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </header>
        <div className="modal-body">
          <input
            id="search-input"
            autoFocus
            placeholder="Search by username or email"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          {error && <p className="error">{error}</p>}
          {query && !ready && <p className="muted">Searching…</p>}
          {ready && !error && search.users.length === 0 && <p className="muted">No users found</p>}
          {ready && (
            <ul className="list">
              {search.users.map((result) => (
                <li key={result._id}>
                  <button
                    type="button"
                    id={`user-result-${result._id}`}
                    className="list-item"
                    disabled={opening}
                    onClick={() => handleSelect(result)}
                  >
                    <Avatar user={result} />
                    <span className="list-text">
                      <strong>{result.fullName}</strong>
                      <small>@{result.username}</small>
                      <small>{result.email}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
