import { useEffect, useRef, useState } from "react";
import { Camera, ImageUp, QrCode, X } from "lucide-react";

export type QrScanResult = {
  raw: string;
  ticketCode?: string;
  phoneLast4?: string;
};

type BarcodeDetectorInstance = {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
};

function parseQrPayload(raw: string): QrScanResult {
  const trimmed = raw.trim();
  try {
    const url = new URL(trimmed);
    const ticket = url.searchParams.get("ticket") || url.searchParams.get("code") || undefined;
    const phone = url.searchParams.get("phone") || undefined;
    if (ticket) {
      return { raw: trimmed, ticketCode: ticket, phoneLast4: phone };
    }
  } catch {
    // Không phải URL, xử lý như mã phiếu trực tiếp
  }
  return { raw: trimmed, ticketCode: trimmed };
}

export default function QrScannerModal({
  open,
  onClose,
  onDetected,
  onManualFallback,
}: {
  open: boolean;
  onClose: () => void;
  onDetected: (result: QrScanResult) => void;
  onManualFallback: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    let timer: number | null = null;
    let stopped = false;

    async function start() {
      setCameraError(null);
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Trình duyệt không hỗ trợ bật camera. Bạn có thể chọn ảnh mã QR từ máy.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        const Detector = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorInstance })
          .BarcodeDetector;
        if (!Detector) {
          setCameraError("Trình duyệt chưa hỗ trợ quét QR tự động. Hãy chọn ảnh QR hoặc nhập mã thủ công.");
          return;
        }
        const detector = new Detector({ formats: ["qr_code"] });
        timer = window.setInterval(async () => {
          const video = videoRef.current;
          if (!video || video.readyState < 2) return;
          try {
            const codes = await detector.detect(video);
            const value = codes.find((c) => c.rawValue)?.rawValue;
            if (value) {
              onDetected(parseQrPayload(value));
            }
          } catch {
            // Bỏ qua frame lỗi
          }
        }, 300);
      } catch {
        setCameraError("Không thể truy cập camera. Vui lòng cấp quyền camera hoặc chọn ảnh QR từ máy.");
      }
    }

    void start();
    return () => {
      stopped = true;
      if (timer !== null) window.clearInterval(timer);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [open, onDetected]);

  async function handleImageUpload(file: File | undefined) {
    if (!file) return;
    setCameraError(null);
    const Detector = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorInstance })
      .BarcodeDetector;
    if (!Detector) {
      setCameraError("Trình duyệt chưa hỗ trợ đọc mã QR từ ảnh. Vui lòng nhập mã thủ công.");
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const detector = new Detector({ formats: ["qr_code"] });
      const codes = await detector.detect(bitmap);
      const value = codes.find((c) => c.rawValue)?.rawValue;
      if (!value) {
        setCameraError("Không tìm thấy mã QR hợp lệ trong ảnh.");
        return;
      }
      onDetected(parseQrPayload(value));
    } catch {
      setCameraError("Không thể đọc mã QR từ ảnh này.");
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-300 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-extrabold text-slate-900 text-base">
            <QrCode size={18} className="text-[#146c60]" />
            Quét mã QR Hộ chiếu / Biên nhận
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="aspect-square rounded-2xl bg-slate-900 relative overflow-hidden flex items-center justify-center">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-48 h-48 border-2 border-teal-400 rounded-2xl shadow-[0_0_0_9999px_rgba(2,6,23,0.45)]" />
          </div>
          {!cameraError && (
            <div className="absolute bottom-3 inset-x-3 text-center text-[11px] font-semibold text-white bg-slate-900/70 px-2.5 py-1 rounded-lg flex items-center justify-center gap-1.5">
              <Camera size={13} className="text-teal-300" />
              Đưa mã QR vào khung hình để quét tự động
            </div>
          )}
        </div>

        {cameraError && (
          <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {cameraError}
          </p>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void handleImageUpload(e.target.files?.[0])}
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="h-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ImageUp size={14} /> Chọn ảnh QR
          </button>
          <button
            type="button"
            onClick={onManualFallback}
            className="h-10 rounded-xl rh-btn-teal text-white font-bold text-xs cursor-pointer"
          >
            Nhập mã thủ công
          </button>
        </div>
      </div>
    </div>
  );
}
