// Interfaces describe the shape of objects TypeScript expects.
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarDataUrl?: string | null;
}
