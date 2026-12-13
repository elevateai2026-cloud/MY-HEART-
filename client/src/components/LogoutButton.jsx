import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

export default function LogoutButton({ inline = false }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("moniverseToken");
    localStorage.removeItem("moniverseYearSlug");
    navigate("/", { replace: true });
  };

  return (
    <button
      onClick={handleLogout}
      className={`${inline ? "relative min-h-9" : "fixed right-4 top-4 z-[999]"} flex items-center gap-1.5 rounded-full border border-white/10 bg-black/30 px-2.5 py-2 text-xs uppercase tracking-[0.11em] text-white/70 backdrop-blur-xl transition hover:border-pink-300/30 hover:text-pink-100 sm:gap-2 sm:px-3.5`}
    >
      <LogOut className="h-3.5 w-3.5" />
      Logout
    </button>
  );
}