export type Role = 'USER' | 'ADMIN' | 'SUPER_ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type PreferredLanguage = 'BN' | 'EN';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';
export type OtpPurpose = 'REGISTRATION' | 'LOGIN';

export interface UserProfile {
  userId: string;
  fullName: string;
  profilePhotoUrl: string | null;
  dateOfBirth: string | null;
  gender: Gender | null;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  phone: string;
  phoneVerifiedAt: string | null;
  role: Role;
  status: UserStatus;
  preferredLanguage: PreferredLanguage;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  profile: UserProfile | null;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  error?: { code: string };
}

export interface OtpRequestData {
  challengeId: string;
}

export interface VerifyData {
  user: User;
}

export interface ProfileUpdateInput {
  fullName: string;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  profilePhotoUrl?: string | null;
  preferredLanguage?: PreferredLanguage | null;
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message?: string) {
    super(message || code);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}
