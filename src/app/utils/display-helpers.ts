import { MemberItem } from '../models/member.model';

export function initialsFromName(name: string | null | undefined) {
  return name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') ?? '';
}

export function memberInitials(member: MemberItem | null | undefined) {
  return initialsFromName(member?.name) || '?';
}

export function memberAvatarClass(member: MemberItem | null | undefined) {
  if (!member) {
    return 'bg-zinc-500';
  }

  const avatarClasses = ['bg-yellow-400', 'bg-indigo-400', 'bg-amber-400', 'bg-zinc-500', 'bg-rose-400'];
  const charTotal = [...member.id].reduce((total, char) => total + char.charCodeAt(0), 0);

  return avatarClasses[charTotal % avatarClasses.length];
}

export function serverInitials(serverName: string) {
  const words = serverName
    .split(/\s+/)
    .map((word) => word.replace(/[^a-zA-Z0-9]/g, ''))
    .filter(Boolean);

  if (words.length === 0) {
    return 's';
  }

  if (words.length === 1) {
    return words[0].slice(0, 2);
  }

  return words.slice(0, 2).map((word) => word[0]).join('');
}
