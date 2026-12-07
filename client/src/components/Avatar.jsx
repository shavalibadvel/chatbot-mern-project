import { useState } from "react";

export default function Avatar({ user, online }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const name = user.fullName || user.username || "?";
  const src =
    user.avatar ||
    `https://avatar.iran.liara.run/username?username=${encodeURIComponent(name)}`;

  return (
    <span className="avatar">
      {failedSrc === src ? (
        <span className="avatar-initials">{name.slice(0, 2).toUpperCase()}</span>
      ) : (
        <img src={src} alt="" onError={() => setFailedSrc(src)} />
      )}
      {online && <span className="online-dot" title="Online" />}
    </span>
  );
}
