/**
 * Type definitions for EMMA-ROBOT application
 */

export interface KaggleCredentials {
  username: string;
  password: string;
}

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
}

export interface HubSpotContact {
  email: string;
  firstname?: string;
  lastname?: string;
  phone?: string;
  company?: string;
  website?: string;
  [key: string]: string | undefined;
}

export interface CSVRow {
  [key: string]: string | number | boolean;
}

export interface DownloadResult {
  success: boolean;
  filePath?: string;
  error?: string;
}

export interface ImportResult {
  success: boolean;
  recordsProcessed: number;
  recordsInserted: number;
  recordsFailed: number;
  errors?: string[];
}

export interface HubSpotResult {
  success: boolean;
  contactsCreated: number;
  contactsFailed: number;
  errors?: string[];
}
