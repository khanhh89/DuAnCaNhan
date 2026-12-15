import { PointerEvent, useRef } from "react";

export default function ESignaturePad({ onChange }: { onChange?: (signature: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const context = canvas.getContext("2d");
    if (!context) return;
    if (drawing.current) {
      context.lineTo(event.clientX - bounds.left, event.clientY - bounds.top);
      context.stroke();
      onChange?.(canvas.toDataURL("image/png"));
    } else {
      context.beginPath();
      context.moveTo(event.clientX - bounds.left, event.clientY - bounds.top);
    }
  }

  return <canvas ref={canvasRef} className="signature-pad" width={560} height={180}
    onPointerDown={(event) => { drawing.current = true; event.currentTarget.setPointerCapture(event.pointerId); point(event); }}
    onPointerMove={point}
    onPointerUp={() => { drawing.current = false; }} />;
}
