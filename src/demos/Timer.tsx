import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const show = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/** CountDown: keeps time by the clock, so a busy or hidden tab never makes it late. */
export function Timer() {
  const [total, setTotal] = useState(300);
  const [left, setLeft] = useState(300);
  const [running, setRunning] = useState(false);
  const end = useRef(0);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const now = Math.max(0, (end.current - Date.now()) / 1000);
      setLeft(now);
      if (now <= 0) setRunning(false);
    };
    const timer = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => (clearInterval(timer), document.removeEventListener("visibilitychange", tick));
  }, [running]);

  const set = (minutes: number) => {
    setRunning(false);
    setTotal(minutes * 60);
    setLeft(minutes * 60);
  };
  const go = () => {
    if (running) return setRunning(false);
    const from = left > 0 ? left : total;
    end.current = Date.now() + from * 1000;
    setLeft(from);
    setRunning(true);
  };
  const done = left <= 0;

  return (
    <div className="timer" data-done={done || undefined}>
      <p className="timer__time" role="timer" aria-label={`${show(Math.ceil(left))} left`}>
        {show(Math.ceil(left))}
      </p>
      <div className="timer__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${left / total})` }} />
      </div>
      <ToggleGroup aria-label="Set the time" className="timer__choices" value={[String(total / 60)]} onValueChange={(v) => v[0] && set(Number(v[0]))}>
        {[1, 5, 10].map((m) => (
          <ToggleGroupItem key={m} value={String(m)} variant="outline" className="timer__choice">
            {m} min
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="timer__buttons">
        <Button onClick={go}>{running ? "Pause" : left < total && !done ? "Resume" : "Start"}</Button>
        <Button variant="link" onClick={() => set(total / 60)}>
          Reset
        </Button>
        <p role="status">{done ? "Time is up." : ""}</p>
      </div>
    </div>
  );
}
