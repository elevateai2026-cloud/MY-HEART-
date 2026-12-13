import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("moniverseToken");
    localStorage.removeItem("moniverseYearSlug");
    navigate("/", { replace: true });
  };

  return (
    <button
      onClick={handleLogout}
      className="fixed right-4 top-4 z-[999] flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3.5 py-2 text-xs uppercase tracking-[0.18em] text-white/60 backdrop-blur-xl transition hover:border-pink-300/30 hover:text-pink-100"
    >
      <LogOut className="h-3.5 w-3.5" />
      Logout
    </button>
  );
}