// All Realtime Database reads and writes.
//   messages/{roomId}/{pushId} -> { content, senderId, timestamp }
//   typing/{roomId}/{userId}   -> { isTyping, timestamp }
//   status/{userId}            -> { online, lastSeen }
import {
  limitToLast,
  onDisconnect,
  onValue,
  push,
  query,
  ref,
  serverTimestamp,
  set,
} from "firebase/database";
import { db } from "./config.js";

const noop = () => {};

export function subscribeToMessages(roomId, onMessages, onError) {
  if (!db) return noop;
  return onValue(
    query(ref(db, `messages/${roomId}`), limitToLast(200)),
    (snapshot) => {
      const value = snapshot.val() || {};
      // Push keys sort chronologically.
      onMessages(
        Object.keys(value)
          .sort()
          .map((id) => ({ id, ...value[id] }))
      );
    },
    onError
  );
}

export function sendMessage(roomId, senderId, content) {
  if (!db) return Promise.reject(new Error("Firebase is not configured."));
  return set(push(ref(db, `messages/${roomId}`)), {
    content,
    senderId,
    timestamp: serverTimestamp(),
  });
}

export function setTyping(roomId, userId, isTyping) {
  if (!db) return;
  const typingRef = ref(db, `typing/${roomId}/${userId}`);
  const state = (value) => ({ isTyping: value, timestamp: serverTimestamp() });
  // Don't leave a stuck indicator if the tab closes mid-sentence.
  if (isTyping) onDisconnect(typingRef).set(state(false)).catch(noop);
  set(typingRef, state(isTyping)).catch(noop);
}

export function subscribeToTyping(roomId, onTyping) {
  if (!db) return noop;
  return onValue(
    ref(db, `typing/${roomId}`),
    (snapshot) =>
      onTyping(
        Object.entries(snapshot.val() || {})
          .filter(([, value]) => value?.isTyping)
          .map(([userId]) => userId)
      ),
    noop
  );
}

export function trackPresence(userId) {
  if (!db) return noop;
  const statusRef = ref(db, `status/${userId}`);
  const status = (online) => ({ online, lastSeen: serverTimestamp() });
  let stopped = false;

  const unsubscribe = onValue(ref(db, ".info/connected"), (snapshot) => {
    if (snapshot.val() !== true) return;
    onDisconnect(statusRef)
      .set(status(false))
      .then(() => (stopped ? null : set(statusRef, status(true))))
      .catch(noop);
  });

  return () => {
    stopped = true;
    unsubscribe();
    set(statusRef, status(false)).catch(noop);
  };
}

export function subscribeToStatus(userId, onStatus) {
  if (!db) return noop;
  return onValue(ref(db, `status/${userId}`), (snapshot) => onStatus(snapshot.val()), noop);
}
