// One text channel belongs to one server.
export interface ChannelItem {
  serverId: string;
  name: string;
  description: string;
  categoryId?: number | null;
}
