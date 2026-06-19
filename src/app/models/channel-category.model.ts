export type ChannelCategoryKind = 'information' | 'text' | 'voice';

export interface ChannelCategoryItem {
  id: number;
  serverId: string;
  name: string;
  kind: ChannelCategoryKind;
  sortOrder: number;
  isDeleted: boolean;
}
