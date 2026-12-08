import { useEffect, useRef, useState } from "react";

/**
 * Counts down from `seconds` while `running` is true.
 * Restarts from the full time whenever `resetKey` changes (e.g. a new question).
 * Calls `onExpire` once when it reaches zero. Stopping (running = false)
 * freezes the time left so it can still be shown.
 */
export function useCountdown(
  seconds: number,
  running: boolean,
  resetKey: unknown,
  onExpire: () => void
) {
  const total = seconds * 1000;
  const [msLeft, setMsLeft] = useState(total);

  // A new question shows the full time straight away (no flash of the old value).
  const [prevKey, setPrevKey] = useState(resetKey);
  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    setMsLeft(total);
  }

  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (!running) return;
    // Measured against a fixed end time, so slow ticks can't stretch the clock.
    const end = Date.now() + total;
    setMsLeft(total);
    const id = window.setInterval(() => {
      const left = end - Date.now();
      if (left <= 0) {
        window.clearInterval(id);
        setMsLeft(0);
        onExpireRef.current();
      } else {
        setMsLeft(left);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [running, resetKey, total]);

  return msLeft;
}
