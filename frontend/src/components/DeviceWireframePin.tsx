import { Laptop, Smartphone, Tablet, Watch, Cpu } from "lucide-react";

type Pin = { id: string; x: number; y: number; label: string };

export default function DeviceWireframePin({
  pins = [],
  deviceType = "PHONE",
}: {
  pins?: Pin[];
  deviceType?: string;
}) {
  const type = deviceType.toUpperCase();

  return (
    <div className="device-wireframe" aria-label="Sơ đồ đánh dấu hiện trạng thiết bị">
      {type === "PHONE" ? (
        <div className="phone-frame">
          <div className="phone-screen">
            <span className="phone-speaker" />
            <span className="phone-camera" />
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-4 text-slate-500 gap-1.5">
          {type === "LAPTOP" && <Laptop size={48} className="text-[#146c60]" />}
          {type === "TABLET" && <Tablet size={48} className="text-[#146c60]" />}
          {type === "WATCH" && <Watch size={48} className="text-[#146c60]" />}
          {type === "OTHER" && <Cpu size={48} className="text-[#146c60]" />}
          {!["LAPTOP", "TABLET", "WATCH", "OTHER"].includes(type) && (
            <Smartphone size={48} className="text-[#146c60]" />
          )}
          <span className="text-[11px] font-bold text-slate-600">{type}</span>
        </div>
      )}
      {pins.map((pin) => (
        <span
          key={pin.id}
          className="damage-pin"
          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
          title={pin.label}
        >
          {pin.id}
        </span>
      ))}
      {!pins.length && (
        <span className="wireframe-caption">Đánh dấu & kiểm tra ngoại quan theo thiết bị</span>
      )}
    </div>
  );
}
