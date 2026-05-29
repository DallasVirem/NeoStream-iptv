import { Hono } from "hono";
import type { Env } from './core-utils';
import { PlaylistEntity, ChannelEntity } from "./entities";
import { parseM3U } from "./m3u-parser";
import { ok, bad, notFound, isStr } from './core-utils';
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  // PLAYLISTS
  app.get('/api/playlists', async (c) => {
    const page = await PlaylistEntity.list(c.env);
    return ok(c, page);
  });
  app.post('/api/playlists', async (c) => {
    const { name, url, content } = (await c.req.json()) as { name: string; url?: string; content?: string };
    let m3uContent = content || "";
    if (url && !content) {
      try {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error("Failed to fetch M3U");
        m3uContent = await resp.text();
      } catch (e) {
        return bad(c, "Could not fetch M3U from URL");
      }
    }
    if (!m3uContent) return bad(c, "M3U content required");
    const playlistId = crypto.randomUUID();
    const channels = parseM3U(m3uContent, playlistId);
    if (channels.length === 0) return bad(c, "No valid channels found in M3U");
    const playlist = await PlaylistEntity.create(c.env, {
      id: playlistId,
      name: name || "New Playlist",
      url,
      createdAt: Date.now(),
      channelCount: channels.length
    });
    // Create channels in batches
    await Promise.all(channels.map(ch => ChannelEntity.create(c.env, ch)));
    return ok(c, playlist);
  });
  app.delete('/api/playlists/:id', async (c) => {
    const id = c.req.param('id');
    const deleted = await PlaylistEntity.delete(c.env, id);
    if (deleted) {
      await ChannelEntity.deleteByPlaylist(c.env, id);
    }
    return ok(c, { id, deleted });
  });
  // CHANNELS
  app.get('/api/channels', async (c) => {
    const playlistId = c.req.query('playlistId');
    if (playlistId) {
      const channels = await ChannelEntity.listByPlaylist(c.env, playlistId);
      return ok(c, { items: channels, next: null });
    }
    const page = await ChannelEntity.list(c.env, null, 500);
    return ok(c, page);
  });
  app.post('/api/channels/:id/favorite', async (c) => {
    const id = c.req.param('id');
    const channel = new ChannelEntity(c.env, id);
    if (!await channel.exists()) return notFound(c, "Channel not found");
    const state = await channel.getState();
    const updated = await channel.mutate(s => ({ ...s, isFavorite: !s.isFavorite }));
    return ok(c, updated);
  });
}