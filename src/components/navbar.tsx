import { useNavigate } from "react-router-dom";
import { Heart, MessageCircle, User, Settings, HelpCircle, PlusCircle } from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <nav className="w-full bg-white/80 backdrop-blur-md border-b border-pink-100 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        {/* Brand */}
        <div
          className="text-2xl font-extrabold text-pink-600 cursor-pointer tracking-wide"
          onClick={() => navigate("/dashboard")}
        >
          ADMIREᴱᴱ
        </div>

        {/* Navigation Buttons */}
        <div className="hidden md:flex items-center space-x-6">
          <button
            onClick={() => navigate("/feed")}
            className="flex items-center space-x-1 text-gray-700 hover:text-pink-600 font-medium transition"
          >
            <Heart className="w-5 h-5" />
            <span>Feed</span>
          </button>

          <button
            onClick={() => navigate("/share-mood")}
            className="flex items-center space-x-1 text-gray-700 hover:text-pink-600 font-medium transition"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Share Mood</span>
          </button>

          <button
            onClick={() => navigate("/profile")}
            className="flex items-center space-x-1 text-gray-700 hover:text-pink-600 font-medium transition"
          >
            <User className="w-5 h-5" />
            <span>My Profile</span>
          </button>

          <button
            onClick={() => navigate("/settings")}
            className="flex items-center space-x-1 text-gray-700 hover:text-pink-600 font-medium transition"
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </button>

          <button
            onClick={() => navigate("/help")}
            className="flex items-center space-x-1 text-gray-700 hover:text-pink-600 font-medium transition"
          >
            <HelpCircle className="w-5 h-5" />
            <span>Help</span>
          </button>

          <button
            onClick={() => navigate("/anonymous-chat")}
            className="flex items-center space-x-1 text-gray-700 hover:text-pink-600 font-medium transition"
          >
            <MessageCircle className="w-5 h-5" />
            <span>Anonymous Chat</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
