// Server is the data needed to render and order a Discord-style server.
export interface Server {
  id: string;
  name: string;
  iconDataUrl?: string;
  voiceChannels?: string[];
  sortOrder: number;
}
