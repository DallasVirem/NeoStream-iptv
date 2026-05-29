import { IndexedEntity, Index } from "./core-utils";
import type { Playlist, Channel, EpgSource, Program } from "@shared/types";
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
export class EpgSourceEntity extends IndexedEntity<EpgSource> {
  static readonly entityName = "epg-source";
  static readonly indexName = "epg-sources";
  static readonly initialState: EpgSource = {
    id: "",
    name: "",
    createdAt: 0
  };
}
export class ProgramEntity extends IndexedEntity<Program> {
  static readonly entityName = "program";
  static readonly indexName = "programs";
  static readonly initialState: Program = {
    id: "",
    channelId: "",
    title: "",
    start: 0,
    end: 0
  };
  static async listByChannel(env: any, channelId: string): Promise<Program[]> {
    const all = await this.list(env, null, 1000);
    return all.items.filter(p => p.channelId === channelId);
  }
  static async deleteByChannel(env: any, channelId: string): Promise<number> {
    const all = await this.list(env, null, 1000);
    const ids = all.items.filter(p => p.channelId === channelId).map(p => p.id);
    return await this.deleteMany(env, ids);
  }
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
    const all = await this.list(env, null, 1000);
    return all.items.filter(c => c.playlistId === playlistId);
  }
  static async deleteByPlaylist(env: any, playlistId: string): Promise<number> {
    const all = await this.list(env, null, 1000);
    const toDelete = all.items.filter(c => c.playlistId === playlistId).map(c => c.id);
    if (toDelete.length === 0) return 0;
    return await this.deleteMany(env, toDelete);
  }
}