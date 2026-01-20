
export interface ActivityLog {
  id: string;
  date: string;
  type: 'Llamada' | 'Email' | 'Reunión' | 'Documento' | 'Nota';
  description: string;
  outcome?: string;
}

export interface Lead {
  id: string;
  name: string;
  category: LeadCategory;
  status: 'Prospección' | 'Contacto Inicial' | 'Reunión' | 'LOI Firmada' | 'Cerrado';
  level: 1 | 2 | 3;
  value?: number;
  lastAction: string;
  nextAction: string;
  nextActionDate: string;
  lastContactDate?: string;
  activities?: ActivityLog[];
  isCompleted?: boolean;
  profileInfo?: string; 
  proposalDrafted?: boolean;
  managementResult?: string;
}

export type LeadCategory = 
  | 'Banca' 
  | 'Seguros' 
  | 'Fundación' 
  | 'RSE' 
  | 'Individual' 
  | 'Gobierno' 
  | 'Construcción' 
  | 'Turismo' 
  | 'Industria' 
  | 'Medios' 
  | 'Asociación' 
  | 'Consumo';

export interface AppNotification {
  id: string;
  timestamp: string;
  type: 'info' | 'alert' | 'success';
  title: string;
  message: string;
  read: boolean;
}

export interface HumanAgent {
  id: string;
  name: string;
  role: string;
  department: string;
  linkStatus: 'Estable' | 'Validando' | 'Abortado' | 'Offline';
  accessLevel: number;
  presenceScore: number;
  lastSync: string;
  bio?: string;
}

export interface NodeAudit {
  id: string;
  name: string;
  status: 'Certificado' | 'En Pruebas' | 'Optimizado';
  trainStatus: 'Idle' | 'Syncing' | 'Auditing' | 'Optimized';
  reliability: number;
  lastCorrection: string;
  capabilities: string[];
}

export interface Memorandum {
  id: string;
  date: string;
  title: string;
  content: string;
  category: 'Operativo' | 'Estratégico' | 'Forense';
}

export interface Message {
  role: 'user' | 'model';
  content: string;
}

export type View = 'dashboard' | 'agenda' | 'strategy' | 'archive' | 'risks' | 'voice-call' | 'ingestion' | 'proposals';
