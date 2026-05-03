import { Request } from 'express';

export interface RequestMetadata {
  userAgent?: string;
  ipAddress?: string;
}

export interface UserResponse {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  isActive: boolean;
  emailVerified: boolean;
}

export interface AuthUser extends UserResponse {
  sessionId: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserResponse;
}

export interface AuthenticatedRequest extends Request {
  user: AuthUser;
}
