import { Hono } from "hono";
import type { Env } from './core-utils';
import { PlaylistEntity, ChannelEntity, EpgSourceEntity, ProgramEntity } from "./entities";
import { parseM3U } from "./m3u-parser";
import { parseXMLTV } from "./epg-parser";
import { ok, bad, notFound } from './core-utils';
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
    await Promise.all(channels.map(ch => ChannelEntity.create(c.env, ch)));
    return ok(c, playlist);
  });
  app.delete('/api/playlists/:id', async (c) => {
    const id = c.req.param('id');
    const deleted = await PlaylistEntity.delete(c.env, id);
    if (deleted) await ChannelEntity.deleteByPlaylist(c.env, id);
    return ok(c, { id, deleted });
  });
  // EPG SOURCES
  app.get('/api/epg-sources', async (c) => {
    const page = await EpgSourceEntity.list(c.env);
    return ok(c, page);
  });
  app.post('/api/epg-sources', async (c) => {
    const { name, url, content } = (await c.req.json()) as { name: string; url?: string; content?: string };
    let xmlContent = content || "";
    if (url && !content) {
      try {
        const resp = await fetch(url);
        xmlContent = await resp.text();
      } catch (e) {
        return bad(c, "Could not fetch EPG");
      }
    }
    const sourceId = crypto.randomUUID();
    const programs = parseXMLTV(xmlContent);
    const source = await EpgSourceEntity.create(c.env, {
      id: sourceId,
      name: name || "EPG Source",
      url,
      createdAt: Date.now()
    });
    // For performance, we save programs individually (or could batch if core-utils allowed)
    await Promise.all(programs.map(p => ProgramEntity.create(c.env, p)));
    return ok(c, source);
  });
  app.delete('/api/epg-sources/:id', async (c) => {
    const id = c.req.param('id');
    const deleted = await EpgSourceEntity.delete(c.env, id);
    return ok(c, { id, deleted });
  });
  // CHANNELS
  app.get('/api/channels', async (c) => {
    const page = await ChannelEntity.list(c.env, null, 1000);
    return ok(c, page);
  });
  app.post('/api/channels/:id/favorite', async (c) => {
    const id = c.req.param('id');
    const inst = new ChannelEntity(c.env, id);
    if (!await inst.exists()) return notFound(c);
    const updated = await inst.mutate(s => ({ ...s, isFavorite: !s.isFavorite }));
    return ok(c, updated);
  });
  app.get('/api/channels/:id/programs', async (c) => {
    const id = c.req.param('id');
    const channel = new ChannelEntity(c.env, id);
    if (!await channel.exists()) return notFound(c);
    const state = await channel.getState();
    const programs = await ProgramEntity.listByChannel(c.env, state.epgId || state.name);
    return ok(c, programs);
  });
}