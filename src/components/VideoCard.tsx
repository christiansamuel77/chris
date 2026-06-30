/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { Video } from "../types";

interface VideoCardProps {
  video: Video;
  onClick: () => void;
  key?: string;
}

// Utility to format views beautifully (e.g. 142385000 -> 142M, 650000 -> 650K)
export function formatViews(num: number): string {
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1).replace(/\.0$/, "") + "B";
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return num.toString();
}

export default function VideoCard({ video, onClick }: VideoCardProps) {
  const thumbnailUrl = `https://img.youtube.com/vi/${video.id}/mqdefault.jpg`;

  return (
    <div 
      onClick={onClick}
      className="group flex flex-col gap-3 cursor-pointer select-none transition-all active:scale-98"
      id={`video-card-${video.id}`}
    >
      {/* Thumbnail with hover overlays */}
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-sm transition-transform duration-300 group-hover:scale-102 group-hover:shadow-md">
        <img
          src={thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover group-hover:brightness-95 transition-all"
          onError={(e) => {
            // Fallback back up just in case img.youtube.com doesn't resolve for whatever reason
            (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=640&h=360&fit=crop`;
          }}
          referrerPolicy="no-referrer"
        />
        
        {/* Timestamp Overlay */}
        <span className="absolute bottom-2.5 right-2.5 bg-black/85 text-white font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md tracking-wider">
          {video.duration}
        </span>

        {/* Hover Red Progress bar effect */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-[40%] h-full bg-red-600"></div>
        </div>
      </div>

      {/* Details (Avatar, Title, Channel, Stats) */}
      <div className="flex gap-3 px-1">
        {/* Channel Avatar */}
        <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-zinc-800">
          <img
            src={video.channelAvatar}
            alt={video.channelName}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Text descriptions */}
        <div className="flex flex-col flex-1 min-w-0">
          <h3 className="font-sans font-semibold text-sm leading-snug text-zinc-100 group-hover:text-white line-clamp-2 transition-colors mb-1">
            {video.title}
          </h3>
          
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-sans hover:text-white transition-colors">
            <span>{video.channelName}</span>
            {video.views > 1000000 && (
              <CheckCircle2 className="w-3.5 h-3.5 text-zinc-400 fill-zinc-400" />
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-mono mt-0.5">
            <span>{formatViews(video.views)} views</span>
            <span className="text-[10px] text-zinc-600">•</span>
            <span>{video.uploadedAt}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
