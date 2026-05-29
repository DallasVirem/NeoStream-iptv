import { IndexedEntity, Index } from "./core-utils";
import type { Playlist, Channel } from "@shared/types";
export class PlaylistEntity extends IndexedEntity<Playlist> {
  static readonly entityName = "playlist";
  static readonly indexName = "playlists";
  static readonly initialState: Playlist = {
    id: "",
    name: "",
    createdAt: 0,
    channelCount: 0
  };
}
export class ChannelEntity extends IndexedEntity<Channel> {
  static readonly entityName = "channel";
  static readonly indexName = "channels";
  static readonly initialState: Channel = {
    id: "",
    playlistId: "",
    name: "",
    streamUrl: "",
    isFavorite: false
  };
  static async listByPlaylist(env: any, playlistId: string): Promise<Channel[]> {
    const all = await this.list(env, null, 1000); // Simple pagination bypass for now
    return all.items.filter(c => c.playlistId === playlistId);
  }
  static async deleteByPlaylist(env: any, playlistId: string): Promise<number> {
    const all = await this.list(env, null, 1000);
    const toDelete = all.items.filter(c => c.playlistId === playlistId).map(c => c.id);
    if (toDelete.length === 0) return 0;
    return await this.deleteMany(env, toDelete);
  }
}