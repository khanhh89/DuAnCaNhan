export default function SlaCountdown({ minutes }: { minutes: number }) {
  const overdue = minutes < 0;
  const hours = Math.floor(Math.abs(minutes) / 60);
  const mins = Math.abs(minutes) % 60;
  return <span className={`sla-countdown${overdue ? " overdue" : ""}`}>{overdue ? "Quá hạn " : "Còn "}{hours > 0 ? `${hours}g ` : ""}{mins}p</span>;
}
