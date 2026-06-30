/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Video {
  id: string; // This can be a standard YouTube Video ID (e.g. "dQw4w9WgXcQ") or local uuid
  title: string;
  description: string;
  channelName: string;
  channelAvatar: string;
  views: number;
  uploadedAt: string;
  duration: string;
  category: string;
  likes: number;
  dislikes: number;
  subscribers: string;
  isCustom?: boolean; // For videos uploaded by the user
}

export interface Short {
  id: string; // YouTube Video ID suitable for vertical layout
  title: string;
  channelName: string;
  channelAvatar: string;
  likes: number;
  commentsCount: number;
}

export interface Comment {
  id: string;
  author: string;
  authorAvatar: string;
  text: string;
  timestamp: string;
  likes: number;
  isLiked?: boolean;
}

export interface Channel {
  name: string;
  avatar: string;
  subscribers: string;
  isSubscribed: boolean;
}

export interface HistoryItem {
  videoId: string;
  watchedAt: string;
}

export type PageType = "home" | "watch" | "shorts" | "subscriptions" | "history" | "liked" | "your-videos";
