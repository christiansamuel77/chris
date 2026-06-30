/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ThumbsUp, ThumbsDown, MessageCircle, Share2, ChevronUp, ChevronDown, Check, Disc2, Heart } from "lucide-react";
import { Short } from "../types";
import { INITIAL_SHORTS } from "../data/mockData";
import { formatViews } from "./VideoCard";

interface ShortsPlayerProps {
  shorts: Short[];
}

export default function ShortsPlayer({ shorts = INITIAL_SHORTS }: ShortsPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [likesState, setLikesState] = useState<{ [id: string]: { liked: boolean, count: number } }>(
    shorts.reduce((acc, short) => {
      acc[short.id] = { liked: false, count: short.likes };
      return acc;
    }, {} as any)
  );
  const [dislikesState, setDislikesState] = useState<{ [id: string]: boolean }>({});
  const [subscribesState, setSubscribesState] = useState<{ [channel: string]: boolean }>({});
  
  // Comments overlay
  const [showComments, setShowComments] = useState(false);
  const [shortComments, setShortComments] = useState<{ [id: string]: string[] }>({
    "DPH7Wn_XNfo": [
      "Wait, where is this waterfall located? It is absolutely majestic!",
      "ASMR of nature is the best.",
      "Beautiful cinematography!"
    ],
    "fM13oN23oDo": [
      "What midi keyboard is that? Looks very slick.",
      "The beat is pure fire! Dropping it on Spotify soon?",
      "Saved this video immediately!"
    ],
    "L_uX10W_a90": [
      "Matcha lattes are my jam. Trying this tomorrow!",
      "Looks so creamy and delicious.",
      "The ASMR whisking is so satisfying."
    ],
    "X0e3g5-W0co": [
      "Kyoto is on my bucket list. Simply gorgeous.",
      "Walking in rain in Japan looks so therapeutic.",
      "Peaceful vibe."
    ]
  });
  const [newCommentInput, setNewCommentInput] = useState("");

  const currentShort = shorts[currentIndex];
  if (!currentShort) return <div className="text-white p-10">No Shorts found.</div>;

  const currentLikes = likesState[currentShort.id] || { liked: false, count: currentShort.likes };
  const currentDisliked = dislikesState[currentShort.id] || false;
  const isSubscribed = subscribesState[currentShort.channelName] || false;

  const handleNextShort = () => {
    if (currentIndex < shorts.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowComments(false);
    }
  };

  const handlePrevShort = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowComments(false);
    }
  };

  const toggleLike = () => {
    const isL = currentLikes.liked;
    setLikesState({
      ...likesState,
      [currentShort.id]: {
        liked: !isL,
        count: isL ? currentLikes.count - 1 : currentLikes.count + 1
      }
    });
    if (currentDisliked) {
      setDislikesState({ ...dislikesState, [currentShort.id]: false });
    }
  };

  const toggleDislike = () => {
    setDislikesState({
      ...dislikesState,
      [currentShort.id]: !currentDisliked
    });
    if (currentLikes.liked) {
      setLikesState({
        ...likesState,
        [currentShort.id]: {
          liked: false,
          count: currentLikes.count - 1
        }
      });
    }
  };

  const toggleSubscribe = () => {
    setSubscribesState({
      ...subscribesState,
      [currentShort.channelName]: !isSubscribed
    });
  };

  const handleShare = () => {
    const url = `${window.location.origin}/shorts?v=${currentShort.id}`;
    navigator.clipboard.writeText(url);
    alert("Short link copied to clipboard!");
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentInput.trim()) return;

    const updatedComments = [newCommentInput.trim(), ...(shortComments[currentShort.id] || [])];
    setShortComments({
      ...shortComments,
      [currentShort.id]: updatedComments
    });
    setNewCommentInput("");
  };

  return (
    <div className="flex-1 overflow-hidden flex flex-col md:flex-row items-center justify-center bg-[#000000] py-4 px-4 relative select-none" id="shorts-player-view">
      {/* Immersive Mobile-framed Shorts Viewport */}
      <div className="relative w-full max-w-[340px] md:max-w-[360px] aspect-[9/16] bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-800 flex items-center justify-center shadow-2xl">
        <iframe
          src={`https://www.youtube.com/embed/${currentShort.id}?autoplay=1&mute=0&loop=1&playlist=${currentShort.id}&controls=0&modestbranding=1`}
          title={currentShort.title}
          className="absolute inset-0 w-full h-full border-0 object-cover scale-[1.35]" // Scales embedded player to simulate full bleed
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          id="shorts-iframe"
        ></iframe>

        {/* Vertical control buttons for NEXT / PREVIOUS (mobile screen taps) */}
        <div className="absolute top-4 left-4 z-20 flex gap-2">
          <button 
            disabled={currentIndex === 0}
            onClick={handlePrevShort}
            className="bg-black/60 hover:bg-black/80 disabled:opacity-30 p-2 rounded-full cursor-pointer transition-colors border border-zinc-800/40 text-white"
            title="Previous Short"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button 
            disabled={currentIndex === shorts.length - 1}
            onClick={handleNextShort}
            className="bg-black/60 hover:bg-black/80 disabled:opacity-30 p-2 rounded-full cursor-pointer transition-colors border border-zinc-800/40 text-white"
            title="Next Short"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>

        {/* BOTTOM METADATA OVERLAY (Channel Info, Title Description) */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10 flex flex-col gap-3 text-white">
          {/* Channel metadata */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-800">
              <img src={currentShort.channelAvatar} alt={currentShort.channelName} className="w-full h-full object-cover" />
            </div>
            <span className="font-bold text-sm tracking-tight">{currentShort.channelName}</span>
            <button
              onClick={toggleSubscribe}
              className={`py-1 px-3 rounded-full text-[10px] font-semibold select-none cursor-pointer transition-all ${
                isSubscribed 
                  ? "bg-zinc-800 text-zinc-300 border border-zinc-700" 
                  : "bg-red-600 hover:bg-red-700 text-white"
              }`}
            >
              {isSubscribed ? "Subscribed" : "Subscribe"}
            </button>
          </div>

          {/* Description Title */}
          <p className="text-xs font-sans leading-relaxed line-clamp-2 pr-4">{currentShort.title}</p>

          {/* Audio Ticker Track */}
          <div className="flex items-center gap-2 text-[10px] text-zinc-300 font-mono">
            <Disc2 className="w-3.5 h-3.5 animate-spin text-red-500" />
            <span className="truncate">Original Audio - {currentShort.channelName}</span>
          </div>
        </div>

        {/* RIGHT FLOATING FLOOD BUTTONS BAR (On mobile inside frame, on Desktop beside frame) */}
        <div className="absolute right-3 bottom-20 flex flex-col items-center gap-4 z-20 text-white">
          {/* Like */}
          <div className="flex flex-col items-center gap-1">
            <button 
              onClick={toggleLike}
              className={`p-3 rounded-full hover:scale-105 transition-transform cursor-pointer ${
                currentLikes.liked ? "bg-red-600 text-white" : "bg-black/60 backdrop-blur-md text-zinc-200 hover:bg-black/80"
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-bold tracking-tight">{formatViews(currentLikes.count)}</span>
          </div>

          {/* Dislike */}
          <div className="flex flex-col items-center gap-1">
            <button 
              onClick={toggleDislike}
              className={`p-3 rounded-full hover:scale-105 transition-transform cursor-pointer ${
                currentDisliked ? "bg-zinc-700 text-red-400" : "bg-black/60 backdrop-blur-md text-zinc-200 hover:bg-black/80"
              }`}
            >
              <ThumbsDown className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-bold tracking-tight">Dislike</span>
          </div>

          {/* Comments */}
          <div className="flex flex-col items-center gap-1">
            <button 
              onClick={() => setShowComments(!showComments)}
              className={`p-3 rounded-full hover:scale-105 transition-transform cursor-pointer ${
                showComments ? "bg-[#3ea6ff] text-black" : "bg-black/60 backdrop-blur-md text-zinc-200 hover:bg-black/80"
              }`}
            >
              <MessageCircle className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-bold tracking-tight">{(shortComments[currentShort.id] || []).length + currentShort.commentsCount}</span>
          </div>

          {/* Share */}
          <div className="flex flex-col items-center gap-1">
            <button 
              onClick={handleShare}
              className="bg-black/60 backdrop-blur-md p-3 rounded-full text-zinc-200 hover:bg-black/80 hover:scale-105 transition-transform cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-bold tracking-tight">Share</span>
          </div>
        </div>

        {/* COMMENTS BOTTOM SHEET DRAWER OVERLAY */}
        {showComments && (
          <div className="absolute inset-x-0 bottom-0 top-[40%] bg-[#1a1a1a] rounded-t-2xl border-t border-zinc-800 z-30 p-4 flex flex-col gap-3 text-white transition-transform duration-300 transform translate-y-0" id="shorts-comments-panel">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-800/60">
              <span className="text-xs font-bold font-sans">Comments</span>
              <button 
                onClick={() => setShowComments(false)}
                className="text-xs font-semibold text-zinc-400 hover:text-white cursor-pointer px-2"
              >
                Close
              </button>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 py-1" id="shorts-comments-list">
              {(shortComments[currentShort.id] || []).map((cmt, idx) => (
                <div key={idx} className="bg-zinc-900/60 p-2 rounded-xl border border-zinc-900 text-xs space-y-1">
                  <div className="flex items-center justify-between text-zinc-400 text-[10px] font-mono">
                    <span>@User_{idx + 10}</span>
                    <span>Just now</span>
                  </div>
                  <p className="text-zinc-200 leading-snug">{cmt}</p>
                </div>
              ))}
              <div className="bg-zinc-900/40 p-2 rounded-xl border border-zinc-900 text-xs text-zinc-400">
                @KeebGuru: Beautiful, thanks for sharing this short clip!
              </div>
            </div>

            {/* Post comment input */}
            <form onSubmit={handleAddComment} className="flex gap-2 pt-1 border-t border-zinc-800/60">
              <input
                type="text"
                placeholder="Add a comment..."
                value={newCommentInput}
                onChange={(e) => setNewCommentInput(e.target.value)}
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg py-1 px-3 text-xs focus:outline-none focus:border-red-600 text-white placeholder-zinc-500"
              />
              <button
                type="submit"
                disabled={!newCommentInput.trim()}
                className="bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 p-1.5 rounded-lg text-white cursor-pointer transition-colors"
              >
                Post
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Desktop side navigation helper panel */}
      <div className="hidden lg:flex flex-col gap-4 max-w-[200px] ml-10 p-5 bg-zinc-900 border border-zinc-800 rounded-2xl text-white font-sans text-xs space-y-2">
        <h4 className="font-bold flex items-center gap-1.5 text-red-500">
          <Heart className="w-4 h-4 fill-red-500 text-red-500" />
          Shorts Mode
        </h4>
        <p className="text-zinc-400 leading-relaxed text-[11px]">
          Enjoy immersive vertical micro-loops. Navigate through different clips by using the arrow dials in the player header!
        </p>
        <div className="flex flex-col gap-2 pt-2">
          <button 
            disabled={currentIndex === 0}
            onClick={handlePrevShort}
            className="w-full py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg cursor-pointer font-bold select-none text-center"
          >
            Previous
          </button>
          <button 
            disabled={currentIndex === shorts.length - 1}
            onClick={handleNextShort}
            className="w-full py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg cursor-pointer font-bold select-none text-center"
          >
            Next Short
          </button>
        </div>
      </div>
    </div>
  );
}
