/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Menu, Search, Mic, Bell, Video as VideoIcon, Sparkles } from "lucide-react";

interface NavbarProps {
  onSearch: (query: string) => void;
  onUploadClick: () => void;
  onMenuToggle: () => void;
  onLogoClick: () => void;
  hasGeminiKey: boolean;
}

export default function Navbar({ onSearch, onUploadClick, onMenuToggle, onLogoClick, hasGeminiKey }: NavbarProps) {
  const [searchVal, setSearchVal] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  
  const notifications = [
    { id: 1, text: "Lofi Girl uploaded: coding beats for deep focus 💻🎵", time: "10m ago", read: false },
    { id: 2, text: "Scenic Relaxation went Live: Majestic mountains stream 🏔️", time: "1h ago", read: false },
    { id: 3, text: "KeebThack commented on your upload: \"Amazing custom setup!\"", time: "4h ago", read: true },
    { id: 4, text: "Gemini AI Video Copilot is fully configured and ready! Sparkles active.", time: "1d ago", read: true }
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchVal);
  };

  const clearSearch = () => {
    setSearchVal("");
    onSearch("");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 h-14 bg-[#0f0f0f]/95 backdrop-blur-md text-white flex items-center justify-between px-4 z-40 border-b border-zinc-900" id="youtube-navbar">
      {/* Left section: Hamburger Menu & Logo */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuToggle}
          className="hover:bg-zinc-800 p-2 rounded-full cursor-pointer transition-colors active:scale-95"
          id="sidebar-toggle"
        >
          <Menu className="w-5 h-5 text-white" />
        </button>

        <div 
          onClick={onLogoClick}
          className="flex items-center gap-1.5 cursor-pointer select-none active:scale-98 transition-transform"
          id="youtube-logo"
        >
          {/* Classic YouTube Red Play Logo */}
          <div className="relative bg-red-600 px-2.5 py-1 rounded-lg flex items-center justify-center">
            <div className="w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-l-[8px] border-l-white ml-0.5"></div>
          </div>
          <span className="font-sans font-bold text-xl tracking-tighter flex items-center">
            YouTube<sup className="text-[10px] text-zinc-400 font-normal ml-0.5">RE</sup>
          </span>
        </div>
      </div>

      {/* Middle section: Rounded Search Bar & Mic */}
      <form onSubmit={handleSearchSubmit} className="flex flex-1 max-w-2xl mx-4 items-center gap-3">
        <div className="flex flex-1 bg-[#121212] border border-zinc-800 rounded-full overflow-hidden focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition-all">
          <input
            type="text"
            placeholder="Search"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            className="flex-1 bg-transparent py-1.5 px-4 outline-none text-sm text-zinc-100 placeholder-zinc-500"
            id="search-input"
          />
          {searchVal && (
            <button 
              type="button" 
              onClick={clearSearch}
              className="px-3 text-zinc-400 hover:text-white text-xs cursor-pointer"
            >
              Clear
            </button>
          )}
          <button 
            type="submit" 
            className="bg-zinc-800 border-l border-zinc-800 hover:bg-zinc-700 px-6 py-1.5 flex items-center justify-center cursor-pointer transition-colors"
            id="search-submit-btn"
          >
            <Search className="w-4 h-4 text-zinc-300" />
          </button>
        </div>

        <button 
          type="button"
          onClick={() => {
            // A friendly simulated voice recognition trigger
            setSearchVal("relaxing lofi chill beats");
            onSearch("relaxing lofi chill beats");
          }}
          className="bg-zinc-900 hover:bg-zinc-800 p-2.5 rounded-full cursor-pointer transition-colors active:scale-95"
          title="Search with voice (Simulated)"
          id="navbar-mic-btn"
        >
          <Mic className="w-4 h-4 text-zinc-200" />
        </button>
      </form>

      {/* Right section: Create, Notification Feed, User Profile */}
      <div className="flex items-center gap-2 relative">
        {/* Gemini API Status Badge */}
        <div 
          className={`flex items-center gap-1.5 text-xs py-1 px-2.5 rounded-full border ${
            hasGeminiKey 
              ? "bg-purple-950/40 text-purple-300 border-purple-800" 
              : "bg-zinc-900/40 text-zinc-400 border-zinc-800"
          }`}
          title={hasGeminiKey ? "AI Copilot is Active!" : "AI Copilot key missing - falling back"}
        >
          <Sparkles className={`w-3.5 h-3.5 ${hasGeminiKey ? "text-purple-400 animate-pulse" : "text-zinc-500"}`} />
          <span className="hidden md:inline font-mono">AI Active</span>
        </div>

        <button 
          onClick={onUploadClick}
          className="hover:bg-zinc-800 p-2 rounded-full cursor-pointer transition-colors flex items-center gap-1.5 active:scale-95"
          title="Upload Video"
          id="navbar-upload-btn"
        >
          <VideoIcon className="w-5 h-5 text-zinc-100" />
        </button>

        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="hover:bg-zinc-800 p-2 rounded-full cursor-pointer transition-colors active:scale-95"
            title="Notifications"
            id="navbar-notification-btn"
          >
            <Bell className="w-5 h-5 text-zinc-100" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full"></span>
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2.5 w-80 bg-[#212121] text-white border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="p-3 border-b border-zinc-800 flex justify-between items-center bg-[#121212]">
                <span className="font-semibold text-sm">Notifications</span>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-zinc-800/60">
                {notifications.map((notif) => (
                  <div key={notif.id} className={`p-3 text-xs flex flex-col gap-1 hover:bg-zinc-800 cursor-pointer transition-colors ${!notif.read ? 'bg-zinc-800/20' : ''}`}>
                    <span className="text-zinc-200 font-sans">{notif.text}</span>
                    <span className="text-zinc-500 text-[10px] font-mono">{notif.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User profile avatar */}
        <div className="w-80 h-8 rounded-full overflow-hidden ml-1 border border-zinc-800 select-none cursor-pointer">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces"
            alt="User avatar"
            className="w-full h-full object-cover"
            id="navbar-user-avatar"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </nav>
  );
}
