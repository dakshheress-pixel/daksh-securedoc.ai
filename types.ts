
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  password?: string; // For demo purposes
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  securityScore: number; // 0-100
}

export enum FileType {
  PDF = 'PDF',
  DOCX = 'DOCX',
  IMAGE = 'IMAGE',
  SPREADSHEET = 'XLSX',
  UNKNOWN = 'UNKNOWN'
}

export interface DocFile {
  id: string;
  name: string;
  type: FileType;
  size: number; // in bytes
  updatedAt: string;
  uploadedBy: string;
  folderId: string | null; // null means root
  tags: string[];
  isEncrypted: boolean;
  version: number;
  sharedWith: string[]; // user emails
  aiSummary?: string;
  content?: string; // For demo purposes (base64 or text)
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: 'UPLOAD' | 'DELETE' | 'VIEW' | 'LOGIN' | 'SHARE' | 'UPDATE' | 'SECURITY';
  details: string;
  userId: string;
  timestamp: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isVerifying2FA: boolean;
}
