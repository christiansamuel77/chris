/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Home, Compass, History, ThumbsUp, Video, Heart, Sparkles } from "lucide-react";
import { PageType } from "../types";

interface SidebarProps {
  activePage: PageType;
  onPageChange: (page: PageType) => void;
  isExpanded: boolean;
}

export default function Sidebar({ activePage, onPageChange, isExpanded }: SidebarProps) {
  const menuItems = [
    { id: "home" as PageType, label: "Home", icon: Home },
    { id: "shorts" as PageType, label: "Shorts", icon: Compass },
    { id: "subscriptions" as PageType, label: "Subscriptions", icon: Heart },
  ];

  const libraryItems = [
    { id: "history" as PageType, label: "History", icon: History },
    { id: "your-videos" as PageType, label: "Your Videos", icon: Video },
    { id: "liked" as PageType, label: "Liked Videos", icon: ThumbsUp },
  ];

  if (isExpanded) {
    return (
      <aside className="fixed top-14 left-0 bottom-0 w-60 bg-[#0f0f0f] text-white p-3 flex flex-col gap-5 overflow-y-auto z-30 border-r border-zinc-900 select-none" id="sidebar-expanded">
        {/* Main navigation */}
        <div className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`flex items-center gap-5 w-full py-2.5 px-4 rounded-xl text-sm transition-all cursor-pointer font-sans ${
                  isActive 
                    ? "bg-zinc-800 font-medium text-white" 
                    : "hover:bg-zinc-900 text-zinc-300 hover:text-white"
                }`}
                id={`sidebar-item-${item.id}`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-red-500' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="h-[1px] bg-zinc-800/80 mx-2"></div>

        {/* Library section */}
        <div className="flex flex-col gap-1">
          <span className="text-zinc-400 text-xs font-semibold px-4 mb-2 tracking-wider uppercase font-mono">You</span>
          {libraryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={`flex items-center gap-5 w-full py-2.5 px-4 rounded-xl text-sm transition-all cursor-pointer font-sans ${
                  isActive 
                    ? "bg-zinc-800 font-medium text-white" 
                    : "hover:bg-zinc-900 text-zinc-300 hover:text-white"
                }`}
                id={`sidebar-item-${item.id}`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-red-500' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="h-[1px] bg-zinc-800/80 mx-2"></div>

        {/* Extra promotional area for AI */}
        <div className="bg-gradient-to-br from-purple-950/20 to-zinc-900 border border-purple-900/30 rounded-2xl p-4 mx-2 mt-auto text-center flex flex-col items-center gap-2">
          <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
          <span className="text-xs font-semibold text-purple-300 font-mono">AI Video Copilot</span>
          <span className="text-[11px] text-zinc-400 leading-relaxed font-sans">
            Start playing any video to activate instant summarize, ask, or analyze options!
          </span>
        </div>
      </aside>
    );
  }

  // Collapsed Sidebar (Compact icon strip)
  return (
    <aside className="fixed top-14 left-0 bottom-0 w-[72px] bg-[#0f0f0f] text-white py-4 px-1 flex flex-col gap-4 overflow-y-auto z-30 border-r border-zinc-900 select-none items-center" id="sidebar-collapsed">
      {[...menuItems, ...libraryItems].map((item) => {
        const Icon = item.icon;
        const isActive = activePage === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onPageChange(item.id)}
            className={`flex flex-col items-center gap-1.5 w-full py-3 rounded-lg transition-all cursor-pointer ${
              isActive 
                ? "text-white bg-zinc-800/40" 
                : "text-zinc-400 hover:text-white hover:bg-zinc-900/40"
            }`}
            title={item.label}
            id={`sidebar-collapsed-item-${item.id}`}
          >
            <Icon className={`w-5 h-5 ${isActive ? 'text-red-500' : ''}`} />
            <span className="text-[10px] font-sans truncate w-full text-center px-1">{item.label}</span>
          </button>
        );
      })}
    </aside>
  );
}
