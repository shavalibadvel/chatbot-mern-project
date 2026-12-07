export function formatTime(timestamp) {
  if (!timestamp) return "";
  return new Date(timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatPresence(status) {
  if (!status) return "Offline";
  if (status.online) return "Online";
  const minutes = Math.floor((Date.now() - status.lastSeen) / 60000);
  if (!Number.isFinite(minutes)) return "Offline";
  if (minutes < 1) return "Last seen just now";
  if (minutes < 60) return `Last seen ${minutes} min ago`;
  if (minutes < 1440) return `Last seen ${Math.floor(minutes / 60)} h ago`;
  return `Last seen ${new Date(status.lastSeen).toLocaleDateString()}`;
}
