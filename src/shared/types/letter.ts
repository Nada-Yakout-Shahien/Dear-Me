export interface Letter {
  id: string;
  title: string;
  content: string;
  delivery_date: string;
  created_at: string;
  opened_at?: string;
  status: 'scheduled' | 'locked' | 'ready' | 'opened';
  is_encrypted: boolean;
  encrypted_content?: string;
  attachments?: Attachment[];
  tags?: string[];
  theme?: string;
  font?: string;
}

export interface Attachment {
  id: string;
  letter_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  is_encrypted: boolean;
  created_at: string;
}

export interface LetterFilter {
  status?: Letter['status'][];
  search?: string;
  tags?: string[];
  from_date?: string;
  to_date?: string;
}

export interface Theme {
  id: string;
  name: string;
  primary_color: string;
  secondary_color: string;
  background_color: string;
  text_color: string;
  accent_color: string;
  font_family?: string;
  is_custom?: boolean;
}

export interface Settings {
  theme_id: string;
  font_size: 'small' | 'medium' | 'large';
  auto_backup: boolean;
  backup_frequency: 'daily' | 'weekly' | 'monthly';
  notifications_enabled: boolean;
  sound_enabled: boolean;
  language: string;
  rtl_enabled: boolean;
  encryption_default: boolean;
  auto_lock_minutes: number;
}

export interface BackupData {
  version: string;
  created_at: string;
  letters: Letter[];
  attachments: Attachment[];
  settings: Settings;
  themes: Theme[];
}

export interface EncryptionResult {
  encrypted: string;
  iv: string;
  salt: string;
  tag: string;
  algorithm: string;
  iterations: number;
}

export interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  sound?: boolean;
  urgency?: 'low' | 'normal' | 'critical';
}

export interface ExportOptions {
  format: 'pdf' | 'json' | 'html';
  include_attachments: boolean;
  password_protect?: boolean;
}

export interface ScheduleOptions {
  letter_id: string;
  check_time: string;
  notification_sent: boolean;
  retry_count: number;
}

export interface User {
  id: string;
  name?: string;
  pin_hash?: string;
  security_questions?: SecurityQuestion[];
  created_at: string;
  last_login?: string;
  failed_attempts: number;
  locked_until?: string;
}

export interface SecurityQuestion {
  id: string;
  question: string;
  answer_hash: string;
}

export type APIResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
};
