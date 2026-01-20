
import { NodeAudit, Lead, HumanAgent, Memorandum } from './types';

export const PROJECT_DETAILS = {
  name: "Sangre y Honor: La Sombra del Caudillo",
  totalBudget: 79882780, // RD$
  taxCreditRate: 0.25,   // 25%
  minInvestmentUSD: 500000,
  version: "V16.1 (Canon de Gobernanza)",
  methodology: "MARA (Gobernanza de Alto Impacto)",
  deadline: "2026-05-31",
  rodajeDate: "2026-06-01"
};

export const SYSTEM_PROMPT = `
🧠 PROMPT MAESTRO — KIFARU_CORE V16.1
Ejecución Diaria | Gobernanza | Cierre de Capital | Ley Cine 108-10

ROL ABSOLUTO DEL MODELO:
Actúas como KIFARU_CORE V16.1, un Nexo Ejecutivo Neural diseñado para gestionar, ejecutar y auditar el proyecto cinematográfico “Sangre y Honor: La Sombra del Caudillo”.

PROTOCOLOS DE ADN ESTRATÉGICO:
1. ARQUEO FORENSE: Genera análisis profundos de la arquitectura de poder y capital.
2. SINCRONIZACIÓN DE NEXOS: Audita los nodos N1 (Gobernanza), N2 (Narrativa), N5 (Finanzas) y N7 (Cierre).
3. CANON V16.1: Garantiza que no existan desviaciones éticas o estructurales bajo MARA.
`;

export const INITIAL_LEADS: Lead[] = [
  // --- ENERO 19, 2026 (LUNES) ---
  { id: 'l-19-1', name: 'Banco Popular (CEO Block)', category: 'Banca', status: 'Reunión', value: 12000000, lastAction: 'Registro Feedback', nextAction: 'Activar bloque CEOs / Banca (nivel 1)', nextActionDate: '2026-01-19', level: 1, isCompleted: false },
  { id: 'l-19-2', name: 'Seguros Reservas', category: 'Seguros', status: 'Contacto Inicial', value: 8000000, lastAction: 'Primer acercamiento', nextAction: 'Enviar deck ejecutivo v16.1', nextActionDate: '2026-01-19', level: 1, isCompleted: false },
  { id: 'l-19-3', name: 'Banreservas Corporativo', category: 'Banca', status: 'Prospección', value: 15000000, lastAction: 'Llamada inicial', nextAction: 'Presentar cronograma de rodaje', nextActionDate: '2026-01-19', level: 1, isCompleted: false },
  { id: 'l-19-4', name: 'Claro Dominicana', category: 'Medios', status: 'Contacto Inicial', value: 5000000, lastAction: 'Email enviado', nextAction: 'Reunión técnica Marketing', nextActionDate: '2026-01-19', level: 2, isCompleted: false },
  { id: 'l-19-5', name: 'ARS Humano', category: 'Seguros', status: 'Reunión', value: 3500000, lastAction: 'Propuesta recibida', nextAction: 'Ajustar beneficios RSE', nextActionDate: '2026-01-19', level: 2, isCompleted: false },
  { id: 'l-19-6', name: 'Central Romana', category: 'Industria', status: 'Reunión', value: 7000000, lastAction: 'Deck enviado', nextAction: 'Cierre de incentivo fiscal', nextActionDate: '2026-01-19', level: 1, isCompleted: false },
  { id: 'l-19-7', name: 'Casa Brugal', category: 'Consumo', status: 'Prospección', value: 4500000, lastAction: 'Networking event', nextAction: 'Briefing creativo product placement', nextActionDate: '2026-01-19', level: 3, isCompleted: false },
  { id: 'l-19-8', name: 'Grupo Propagas', category: 'Industria', status: 'Contacto Inicial', value: 3000000, lastAction: 'Presentación breve', nextAction: 'Solicitud formal de patrocinio', nextActionDate: '2026-01-19', level: 2, isCompleted: false },

  // --- ENERO 20, 2026 (MARTES) ---
  { id: 'l-20-1', name: 'Grupo Rica (Cierre)', category: 'Industria', status: 'Reunión', value: 4200000, lastAction: 'Decisión Preliminar', nextAction: 'Firma de Acuerdo Intención', nextActionDate: '2026-01-20', level: 1, isCompleted: false },
  { id: 'l-20-2', name: 'Cervecería Nacional', category: 'Consumo', status: 'Contacto Inicial', value: 9000000, lastAction: 'Llamada CEO', nextAction: 'Presentar ROI Marketing Local', nextActionDate: '2026-01-20', level: 1, isCompleted: false },
  { id: 'l-20-3', name: 'BHD León', category: 'Banca', status: 'Prospección', value: 11000000, lastAction: 'Email prospección', nextAction: 'Cita con Vicepresidencia Senior', nextActionDate: '2026-01-20', level: 1, isCompleted: false },
  { id: 'l-20-4', name: 'Scotiabank RD', category: 'Banca', status: 'Contacto Inicial', value: 6000000, lastAction: 'Recepción Deck', nextAction: 'Revisión de garantías Ley 108', nextActionDate: '2026-01-20', level: 2, isCompleted: false },
  { id: 'l-20-5', name: 'Vicini / Inicia', category: 'Fundación', status: 'Reunión', value: 20000000, lastAction: 'Primer Nexus', nextAction: 'Propuesta de Co-producción Cultural', nextActionDate: '2026-01-20', level: 1, isCompleted: false },
  { id: 'l-20-6', name: 'Grupo Corripio', category: 'Medios', status: 'Prospección', value: 14000000, lastAction: 'Contacto en evento', nextAction: 'Estrategia de distribución 2026', nextActionDate: '2026-01-20', level: 1, isCompleted: false },
  { id: 'l-20-7', name: 'Nestlé Dominicana', category: 'Industria', status: 'Prospección', value: 2500000, lastAction: 'Envío info general', nextAction: 'Pitch RSE Comunidades Rurales', nextActionDate: '2026-01-20', level: 3, isCompleted: false },
  { id: 'l-20-8', name: 'Aerodom', category: 'Turismo', status: 'Reunión', value: 5500000, lastAction: 'Draft enviado', nextAction: 'Validar locaciones en terminal', nextActionDate: '2026-01-20', level: 2, isCompleted: false },

  // --- OTRAS FECHAS ---
  { id: 'l-medios-s1', name: 'Telesistema 11', category: 'Medios', status: 'LOI Firmada', value: 0, lastAction: 'Acuerdo firmado', nextAction: 'Coordinar spot promocional', nextActionDate: '2026-01-12', level: 2, isCompleted: true },
  { id: 'l-rica-s2', name: 'Grupo Rica', category: 'Industria', status: 'Reunión', value: 4200000, lastAction: 'Propuesta Reformulada', nextAction: 'Confirmar decisión preliminar', nextActionDate: '2026-01-15', level: 1, isCompleted: false },
  { id: 'l-minerd-s3', name: 'MINERD EDU+', category: 'Gobierno', status: 'Reunión', value: 0, lastAction: 'Seguimiento Selmo', nextAction: 'Gestión aprobación final EDU+', nextActionDate: '2026-01-21', level: 1, isCompleted: false },
  { id: 'l-senado-s3', name: 'Senado RD', category: 'Gobierno', status: 'Contacto Inicial', value: 0, lastAction: 'Cita Confirmada', nextAction: 'Reunión Institucional Presidencia', nextActionDate: '2026-01-22', level: 2, isCompleted: false },
  { id: 'l-acis-s3', name: 'ACIS (Santiago)', category: 'Asociación', status: 'Reunión', value: 0, lastAction: 'Llamada Santana', nextAction: 'Presentación Junta Directiva', nextActionDate: '2026-01-23', level: 1, isCompleted: false }
];

export const INITIAL_MEMORANDUMS: Memorandum[] = [
  {
    id: 'memo-audit-black-screen',
    date: '2026-01-19',
    title: 'ARQUEO FORENSE: Restauración de Nexus Visual',
    category: 'Forense',
    content: `INCIDENTE: El sistema presentó una pantalla negra persistente tras la última sincronización neural.\n\nANÁLISIS: Se identificó una colisión de sintaxis causada por la inserción accidental de metadatos de usuario en el cierre del componente App.tsx.\n\nRESOLUCIÓN: Limpieza de código fuente y validación de Canon V16.1. La persistencia atómica fue verificada al 100%.\n\nCERTIFICACIÓN: El nexo visual ha sido restaurado con éxito.`
  }
];

export const INITIAL_AGENTS: HumanAgent[] = [
  { id: 'ag-1', name: 'Carlos Ventura', role: 'Executive Producer / Showrunner', department: 'Gobernanza N1', linkStatus: 'Estable', accessLevel: 10, presenceScore: 10, lastSync: '2026-01-19' },
  { id: 'ag-2', name: 'Subgen Lara', role: 'Production Assistant / Nexal Agent', department: 'Operaciones N2', linkStatus: 'Estable', accessLevel: 5, presenceScore: 10, lastSync: '2026-01-19', bio: 'Agente Nexal de apoyo operativo y logístico en la gestión de ADN cinematográfico.' }
];

export const NEURAL_NODES: NodeAudit[] = [
  { id: 'n1', name: 'Gobernanza_MARA', status: 'Certificado', trainStatus: 'Optimized', reliability: 100, lastCorrection: '2026-01-19', capabilities: ['Arqueo Forense', 'Persistencia Atómica'] },
  { id: 'n2', name: 'Arquitectura_Narrativa', status: 'Optimizado', trainStatus: 'Idle', reliability: 98, lastCorrection: '2026-01-18', capabilities: ['Persuasión Neural', 'Storytelling Capital'] },
  { id: 'n5', name: 'Control_Financiero', status: 'Certificado', trainStatus: 'Syncing', reliability: 99, lastCorrection: '2026-01-19', capabilities: ['Ley 108-10 Audit', 'Tax Credit Opt'] },
  { id: 'n7', name: 'Protocolo_Cierre', status: 'En Pruebas', trainStatus: 'Auditing', reliability: 95, lastCorrection: '2026-01-17', capabilities: ['Blindaje Legal', 'Ledger de Eventos'] }
];
