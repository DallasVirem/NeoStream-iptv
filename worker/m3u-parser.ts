import type { Channel } from "@shared/types";
export function parseM3U(content: string, playlistId: string): Channel[] {
  const lines = content.split(/\r?\n/);
  const channels: Channel[] = [];
  let currentChannel: Partial<Channel> | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (line.startsWith("#EXTINF:")) {
      const info = line.substring(8);
      const nameMatch = info.match(/,(.*)$/);
      const logoMatch = info.match(/tvg-logo="([^"]*)"/);
      const groupMatch = info.match(/group-title="([^"]*)"/);
      const epgMatch = info.match(/tvg-id="([^"]*)"/);
      currentChannel = {
        id: crypto.randomUUID(),
        playlistId,
        name: nameMatch ? nameMatch[1].trim() : "Unknown Channel",
        logo: logoMatch ? logoMatch[1] : undefined,
        groupTitle: groupMatch ? groupMatch[1] : "General",
        epgId: epgMatch ? epgMatch[1] : undefined,
        isFavorite: false,
      };
    } else if (line.startsWith("http") && currentChannel) {
      currentChannel.streamUrl = line;
      channels.push(currentChannel as Channel);
      currentChannel = null;
    }
  }
  return channels;
}