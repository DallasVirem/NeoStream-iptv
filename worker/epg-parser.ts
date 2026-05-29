import type { Program } from "@shared/types";
export function parseXMLTV(xml: string): Program[] {
  const programs: Program[] = [];
  // Use regex to find <programme> blocks to avoid massive DOM parsing in memory
  const progRegex = /<programme[^>]*start="([^"]*)"[^>]*stop="([^"]*)"[^>]*channel="([^"]*)">([\s\S]*?)<\/programme>/g;
  let match;
  while ((match = progRegex.exec(xml)) !== null) {
    const [_, startStr, stopStr, channelId, content] = match;
    // Extract title
    const titleMatch = content.match(/<title[^>]*>([^<]*)<\/title>/);
    const descMatch = content.match(/<desc[^>]*>([^<]*)<\/desc>/);
    if (titleMatch) {
      programs.push({
        id: crypto.randomUUID(),
        channelId: channelId, // This might need mapping to our internal Channel ID later
        title: titleMatch[1],
        description: descMatch ? descMatch[1] : undefined,
        start: parseXMLTVDate(startStr),
        end: parseXMLTVDate(stopStr),
      });
    }
  }
  return programs;
}
function parseXMLTVDate(dateStr: string): number {
  // Format: YYYYMMDDHHMMSS +HHMM
  const y = dateStr.substring(0, 4);
  const m = dateStr.substring(4, 6);
  const d = dateStr.substring(6, 8);
  const hh = dateStr.substring(8, 10);
  const mm = dateStr.substring(10, 12);
  const ss = dateStr.substring(12, 14);
  // Basic ISO conversion for Date.parse
  const iso = `${y}-${m}-${d}T${hh}:${mm}:${ss}`;
  return new Date(iso).getTime();
}