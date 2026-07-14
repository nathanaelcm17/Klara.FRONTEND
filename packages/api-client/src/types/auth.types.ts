export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  role: string;
  permissions: string[];
  branchId: string | null;
  avatarUrl?: string;
}

export interface LoginDto {
  tenantSlug: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}
