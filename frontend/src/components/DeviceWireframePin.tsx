type Pin = { id: string; x: number; y: number; label: string };

export default function DeviceWireframePin({ pins = [] }: { pins?: Pin[] }) {
  return (
    <div className="device-wireframe" aria-label="Sơ đồ đánh dấu hiện trạng thiết bị">
      <div className="phone-frame"><div className="phone-screen"><span className="phone-speaker" /><span className="phone-camera" /></div></div>
      {pins.map((pin) => <span key={pin.id} className="damage-pin" style={{ left: `${pin.x}%`, top: `${pin.y}%` }} title={pin.label}>{pin.id}</span>)}
      {!pins.length && <span className="wireframe-caption">Chọn vị trí để ghi nhận hiện trạng</span>}
    </div>
  );
}
