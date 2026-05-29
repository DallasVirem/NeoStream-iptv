export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface Playlist {
  id: string;
  name: string;
  url?: string;
  fileContent?: string;
  createdAt: number;
}
export interface Channel {
  id: string;
  playlistId: string;
  name: string;
  streamUrl: string;
  logo?: string;
  groupTitle?: string;
  epgId?: string;
  isFavorite: boolean;
}
export interface EpgSource {
  id: string;
  name: string;
  url?: string;
  fileContent?: string;
  createdAt: number;
}
export interface Program {
  id: string;
  channelId: string;
  title: string;
  description?: string;
  start: number; // epoch ms
  end: number;   // epoch ms
}
// User-related (Legacy from template but kept for structure)
export interface User {
  id: string;
  name: string;
}