import type { Playlist, Channel, EpgSource, Program } from './types';
export const MOCK_PLAYLISTS: Playlist[] = [
  { id: 'p1', name: 'Retro Vibes Live', createdAt: Date.now() },
  { id: 'p2', name: 'Synthwave Cinema', createdAt: Date.now() }
];
export const MOCK_CHANNELS: Channel[] = [
  { 
    id: 'c1', 
    playlistId: 'p1', 
    name: 'Cyberpunk 24/7', 
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', 
    groupTitle: 'Movies', 
    isFavorite: true 
  },
  { 
    id: 'c2', 
    playlistId: 'p1', 
    name: 'Neon Nights', 
    streamUrl: 'https://playertest.longtailvideo.com/adaptive/oceans/oceans.m3u8', 
    groupTitle: 'Entertainment', 
    isFavorite: false 
  },
  { 
    id: 'c3', 
    playlistId: 'p2', 
    name: 'Retro Archive', 
    streamUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8', 
    groupTitle: 'Documentary', 
    isFavorite: true 
  },
];
export const MOCK_EPG_SOURCES: EpgSource[] = [
  { id: 'e1', name: 'Global Guide', createdAt: Date.now() }
];
export const MOCK_PROGRAMS: Program[] = [
  {
    id: 'pr1',
    channelId: 'c1',
    title: 'Blade Runner (Redux)',
    description: 'A neo-noir science fiction masterpiece.',
    start: Date.now(),
    end: Date.now() + 7200000
  }
];