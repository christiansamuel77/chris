/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import VideoCard from "./VideoCard";
import { Video } from "../types";
import { CATEGORIES } from "../data/mockData";
import { Sparkles, PlayCircle } from "lucide-react";

interface VideoGridProps {
  videos: Video[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onVideoClick: (video: Video) => void;
  searchQuery: string;
}

export default function VideoGrid({
  videos,
  selectedCategory,
  onSelectCategory,
  onVideoClick,
  searchQuery,
}: VideoGridProps) {
  // Filter based on Category and Search Query
  const filteredVideos = videos.filter((video) => {
    const matchesCategory =
      selectedCategory === "All" ||
      video.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.channelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6" id="video-grid-container">
      {/* Category Pills Slider */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none select-none sticky top-14 bg-[#0f0f0f] z-10 py-2">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`py-1.5 px-4 rounded-xl text-xs font-semibold cursor-pointer transition-all flex-shrink-0 active:scale-95 ${
                isActive
                  ? "bg-white text-black font-bold"
                  : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
              }`}
              id={`category-pill-${cat}`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Videos Layout Grid */}
      {filteredVideos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10" id="video-grid">
          {filteredVideos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onClick={() => onVideoClick(video)}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center py-20 text-center gap-4 max-w-md mx-auto" id="video-grid-empty">
          <PlayCircle className="w-16 h-16 text-zinc-700 animate-pulse" />
          <div className="space-y-1">
            <h3 className="font-sans font-bold text-lg text-zinc-200">No videos found</h3>
            <p className="text-sm text-zinc-500 font-sans leading-relaxed">
              We couldn't find any videos matching "{searchQuery || selectedCategory}". Add some custom YouTube URLs using the Create/Upload button above to customize your feed!
            </p>
          </div>
          <button
            onClick={() => {
              onSelectCategory("All");
            }}
            className="mt-2 text-xs font-semibold bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white px-4 py-2 rounded-xl cursor-pointer transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
