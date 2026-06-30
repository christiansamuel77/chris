/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { X, Youtube, Video as VideoIcon } from "lucide-react";
import { Video } from "../types";

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (video: Video) => void;
}

export default function CreateModal({ isOpen, onClose, onSave }: CreateModalProps) {
  const [urlOrId, setUrlOrId] = useState("");
  const [title, setTitle] = useState("");
  const [channelName, setChannelName] = useState("");
  const [category, setCategory] = useState("All");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("10:00");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  // Function to extract YouTube Video ID from standard YouTube links
  const extractVideoId = (input: string) => {
    const trimmed = input.trim();
    if (trimmed.length === 11) return trimmed; // already an ID

    try {
      const url = new URL(trimmed);
      if (url.hostname === "youtu.be") {
        return url.pathname.slice(1);
      }
      if (url.hostname.includes("youtube.com")) {
        const videoId = url.searchParams.get("v");
        if (videoId) return videoId;
        
        // Handle short URLs or embed URLs: /embed/ID or /shorts/ID
        const pathParts = url.pathname.split("/");
        if (pathParts.includes("shorts")) {
          return pathParts[pathParts.indexOf("shorts") + 1];
        }
        if (pathParts.includes("embed")) {
          return pathParts[pathParts.indexOf("embed") + 1];
        }
      }
    } catch (e) {
      // Not a valid URL, fallback to raw input
    }
    return trimmed;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const videoId = extractVideoId(urlOrId);
    if (!videoId || videoId.length !== 11) {
      setError("Please enter a valid 11-character YouTube Video ID or full video URL.");
      return;
    }

    if (!title.trim()) {
      setError("Please provide a video title.");
      return;
    }

    if (!channelName.trim()) {
      setError("Please enter a channel name.");
      return;
    }

    const newVideo: Video = {
      id: videoId,
      title: title.trim(),
      description: description.trim() || "No description provided for this user-uploaded video.",
      channelName: channelName.trim(),
      channelAvatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop`,
      views: Math.floor(Math.random() * 1000) + 1, // Start with small random views
      uploadedAt: "Just now",
      duration: duration.trim() || "05:00",
      category: category === "All" ? "DIY" : category,
      likes: 0,
      dislikes: 0,
      subscribers: "1",
      isCustom: true
    };

    onSave(newVideo);
    // Reset form
    setUrlOrId("");
    setTitle("");
    setChannelName("");
    setCategory("All");
    setDescription("");
    setDuration("10:00");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in" id="upload-modal-container">
      <div className="bg-[#212121] text-white rounded-xl w-full max-w-md overflow-hidden border border-zinc-800 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <VideoIcon className="text-red-600 w-5 h-5" id="upload-icon-modal" />
            <span className="font-semibold text-lg">Upload custom video</span>
          </div>
          <button 
            onClick={onClose}
            className="hover:bg-zinc-800 p-1.5 rounded-full transition-all text-zinc-400 hover:text-white"
            id="close-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="bg-red-900/40 text-red-400 text-xs p-3 rounded-md border border-red-800">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">YouTube URL or Video ID *</label>
            <input
              type="text"
              required
              placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ"
              value={urlOrId}
              onChange={(e) => setUrlOrId(e.target.value)}
              className="w-full bg-[#121212] border border-zinc-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 placeholder-zinc-500"
              id="video-url-input"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Video Title *</label>
            <input
              type="text"
              required
              placeholder="Enter catch-phrase, titles, etc."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#121212] border border-zinc-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 placeholder-zinc-500"
              id="video-title-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Channel Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. MyChannel"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                className="w-full bg-[#121212] border border-zinc-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 placeholder-zinc-500"
                id="channel-name-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Duration</label>
              <input
                type="text"
                placeholder="e.g. 12:45"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-[#121212] border border-zinc-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 placeholder-zinc-500"
                id="duration-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#121212] border border-zinc-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 text-zinc-300"
              id="category-select"
            >
              <option value="All">All Categories</option>
              <option value="Music">Music</option>
              <option value="Tech">Tech</option>
              <option value="Nature">Nature</option>
              <option value="Space">Space</option>
              <option value="Gaming">Gaming</option>
              <option value="Lofi">Lofi</option>
              <option value="DIY">DIY</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Video Description</label>
            <textarea
              placeholder="What is this video about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-[#121212] border border-zinc-800 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 placeholder-zinc-500 resize-none"
              id="description-input"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 font-semibold py-2.5 rounded-lg text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 mt-2 shadow-md"
            id="submit-video-btn"
          >
            <Youtube className="w-4 h-4" />
            Add to Feed
          </button>
        </form>
      </div>
    </div>
  );
}
