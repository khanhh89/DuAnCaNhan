import { Link, Outlet } from "react-router-dom";
import { QrCode } from "lucide-react";

export default function PublicLayout() {
  return (
    <>
      <header className="public-header">
        <Link className="brand" to="/">
          <span className="brand-mark"><QrCode size={20} /></span> RepairHub
        </Link>
        <nav className="public-nav">
          <Link to="/tra-cuu">Tra cứu sửa chữa</Link>
          <Link className="button button-primary button-small" to="/login">Đăng nhập</Link>
        </nav>
      </header>
      <Outlet />
    </>
  );
}
