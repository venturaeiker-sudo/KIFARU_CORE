
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  LayoutDashboard, Zap, CheckCircle2, X, Fingerprint, Activity,
  Sparkles, Send, RefreshCw, Trash2, Eye,
  UserCheck, BrainCircuit, Dna, FileText,
  PlusCircle, Upload, Calendar, ScrollText, CalendarDays, ShieldEllipsis, UserCog, Verified,
  ShieldAlert, BarChart3, Target, Mic, MicOff, ShieldCheck, BookText, ChevronRight,
  History, Cpu, FileUp, DatabaseZap, FileSearch, Loader2, LogOut, MessageSquare, Info,
  FileSpreadsheet, FileType, Image as ImageIcon, File as LucideFile, AlertTriangle, ArrowRight,
  TrendingUp, Wallet, Binary, Layers, Search, Filter, Shield, Gavel, Radio, Play, ClipboardList,
  Crosshair, ListChecks, TrendingDown, Clock, ShieldQuestion, AlertCircle, Flag, Volume2, Ear,
  Binary as BinaryIcon, ChevronDown, ChevronUp, Mail, Pencil, Check, Calendar as CalendarIcon,
  SearchIcon, Globe, ChevronLeft, Building2, User, Settings2, ExternalLink
} from 'lucide-react';
import { View, Lead, Memorandum, HumanAgent, AppNotification, Message } from './types';
import { INITIAL_LEADS, INITIAL_AGENTS, PROJECT_DETAILS, NEURAL_NODES } from './constants';
import { callKifaruCoreStream, createAudioBlob, decodeAudioData, decode, encode } from './geminiService';
import { GoogleGenAI, GenerateContentResponse, Type, Modality, LiveServerMessage } from "@google/genai";
import { VoicePanel } from './components/VoicePanel';
import { db } from './firebase';
import { collection, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useCollectionData } from 'react-firebase-hooks/firestore';

// --- CONSTANTES DE GOBERNANZA ---
const DR_HOLIDAYS = ['2026-01-01', '2026-01-05', '2026-01-06', '2026-01-21', '2026-01-26', '2026-02-27', '2026-04-03', '2026-05-01', '2026-05-04', '2026-06-04', '2026-08-16', '2026-09-24', '2026-11-06', '2026-12-25'];
const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

// --- HELPERS ESTRATÉGICOS ---
const isWorkDay = (dateStr: string) => {
  const date = new Date(dateStr + 'T00:00:00');
  const day = date.getDay();
  if (day === 0 || day === 6) return false;
  if (DR_HOLIDAYS.includes(dateStr)) return false;
  return true;
};
const formatToISO = (year: number, month: number, day: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const KifaruLogo = ({ className = "w-12 h-12" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className}>
    <circle cx="50" cy="50" r="48" fill="none" stroke="#dc2626" strokeWidth="1" opacity="0.2" />
    <path d="M20,50 Q50,20 80,50 Q50,80 20,50" fill="none" stroke="#dc2626" strokeWidth="2" />
    <circle cx="50" cy="50" r="5" fill="#dc2626" className="animate-pulse" />
  </svg>
);

const SectionHeader = ({ title, subtitle, badge }: { title: string, subtitle: string, badge?: string }) => (
  <div className="mb-12">
    <div className="flex items-center space-x-3 mb-4">
      <span className="h-[1px] w-8 bg-red-700"></span>
      <p className="text-red-700 text-[10px] font-black uppercase tracking-[0.6em]">{subtitle}</p>
      {badge && <span className="bg-red-950/30 text-red-500 text-[8px] px-2 py-0.5 rounded border border-red-900/50 uppercase font-black tracking-widest">{badge}</span>}
    </div>
    <h2 className="text-6xl font-bold font-serif italic text-white tracking-tighter leading-none">{title}</h2>
  </div>
);

const EditLeadModal = ({ lead, onSave, onClose }: { lead: Lead, onSave: (l: Lead) => void, onClose: () => void }) => {
  const [formData, setFormData] = useState<Lead>({ ...lead });
  return (
    <div className="fixed inset-0 z-[1100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-8 animate-in fade-in duration-300">
      <div className="w-full max-w-2xl glass rounded-[4rem] border-zinc-800 p-16 shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-center mb-12">
          <h3 className="text-4xl font-serif italic text-white">Editar Misión de Gobernanza</h3>
          <button onClick={onClose} className="p-4 bg-zinc-950 rounded-full text-zinc-500 hover:text-white transition-all"><X className="w-6 h-6" /></button>
        </div>
        <div className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Nombre del Lead</label>
            <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full bg-black border border-zinc-900 rounded-2xl py-4 px-6 text-white outline-none focus:border-red-600 transition-all" />
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Categoría</label>
              <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value as any })} className="w-full bg-black border border-zinc-900 rounded-2xl py-4 px-6 text-white outline-none focus:border-red-600 transition-all">
                {['Banca', 'Seguros', 'Fundación', 'RSE', 'Individual', 'Gobierno', 'Construcción', 'Turismo', 'Industria', 'Medios', 'Asociación', 'Consumo'].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Valor RD$</label>
              <input type="number" value={formData.value} onChange={e => setFormData({ ...formData, value: Number(e.target.value) })} className="w-full bg-black border border-zinc-900 rounded-2xl py-4 px-6 text-white outline-none focus:border-red-600 transition-all" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Próxima Acción Crítica</label>
            <textarea value={formData.nextAction} onChange={e => setFormData({ ...formData, nextAction: e.target.value })} className="w-full h-24 bg-black border border-zinc-900 rounded-2xl py-4 px-6 text-white outline-none focus:border-red-600 transition-all resize-none" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Resultado de la Gestión Inmediata</label>
            <textarea value={formData.managementResult || ''} onChange={e => setFormData({ ...formData, managementResult: e.target.value })} placeholder="Describa el resultado de la gestión ejecutada..." className="w-full h-32 bg-black border border-emerald-900/30 rounded-2xl py-4 px-6 text-white outline-none focus:border-emerald-500 transition-all resize-none shadow-inner" />
          </div>
        </div>
        <div className="mt-12 flex gap-6">
          <button onClick={onClose} className="flex-1 py-6 bg-zinc-950 text-white rounded-full font-black uppercase tracking-widest hover:bg-zinc-900 transition-all">Cancelar</button>
          <button onClick={() => { onSave(formData); onClose(); }} className="flex-1 py-6 bg-emerald-600 text-black rounded-full font-black uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-xl">Guardar Gestión Forense</button>
        </div>
      </div>
    </div>
  );
};

const MonthlyCalendar = ({ selectedDate, onSelectDate, leads }: { selectedDate: string, onSelectDate: (d: string) => void, leads: Lead[] }) => {
  const [currYear, setCurrYear] = useState(2026);
  const [currMonth, setCurrMonth] = useState(0);
  const daysInMonth = new Date(currYear, currMonth + 1, 0).getDate();
  const firstDay = new Date(currYear, currMonth, 1).getDay();
  const handlePrevMonth = () => { if (currMonth === 0) { setCurrMonth(11); setCurrYear(currYear - 1); } else { setCurrMonth(currMonth - 1); } };
  const handleNextMonth = () => { if (currMonth === 11) { setCurrMonth(0); setCurrYear(currYear + 1); } else { setCurrMonth(currMonth + 1); } };
  return (
    <div className="glass p-10 rounded-[3rem] border-zinc-900 shadow-2xl">
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-6">
          <CalendarIcon className="w-8 h-8 text-red-600" />
          <h4 className="text-3xl font-serif italic text-white">{MONTHS[currMonth]} {currYear}</h4>
        </div>
        <div className="flex gap-4">
          <button onClick={handlePrevMonth} className="p-4 bg-zinc-950 rounded-full border border-zinc-900 hover:border-red-600 transition-all text-zinc-500 hover:text-white"><ChevronLeft className="w-6 h-6" /></button>
          <button onClick={handleNextMonth} className="p-4 bg-zinc-950 rounded-full border border-zinc-900 hover:border-red-600 transition-all text-zinc-500 hover:text-white"><ChevronRight className="w-6 h-6" /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-4 mb-4">{['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'].map(day => (<div key={day} className="text-center text-[10px] font-black text-zinc-700 tracking-widest py-2 uppercase">{day}</div>))}</div>
      <div className="grid grid-cols-7 gap-4">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = formatToISO(currYear, currMonth, day);
          const isSelected = selectedDate === dateStr;
          const hasLeads = leads.filter(l => l.nextActionDate === dateStr).length > 0;
          return (
            <button key={day} onClick={() => onSelectDate(dateStr)} className={`relative h-24 rounded-2xl border transition-all flex flex-col items-center justify-center ${isSelected ? 'bg-red-600 border-red-500 text-black scale-105 z-10' : hasLeads ? 'bg-zinc-900 border-zinc-800 text-white' : isWorkDay(dateStr) ? 'bg-black border-zinc-900 text-zinc-500' : 'bg-zinc-950/20 border-transparent text-zinc-800 opacity-20'}`}>
              <span className="text-xl font-bold font-mono">{day}</span>
              {hasLeads && <div className={`w-1 h-1 rounded-full mt-2 ${isSelected ? 'bg-black' : 'bg-red-600'}`} />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const DataIngestionView = ({ onIngestParts, isProcessing, setProcessingStatus, processingStatus, addNotification }: any) => {
  const [textInput, setTextInput] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSync = async () => {
    if (isProcessing) return;
    setProcessingStatus('Iniciando Arqueo Forense N1...');
    try {
      const parts: any[] = [];
      if (textInput.trim()) parts.push({ text: `ADN OPERATIVO:\n${textInput}` });

      for (const file of selectedFiles) {
        const mimeType = file.type || 'application/octet-stream';
        if (mimeType.startsWith('image/') || mimeType === 'application/pdf') {
          const base64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.readAsDataURL(file);
          });
          parts.push({ inlineData: { data: base64, mimeType } });
        } else {
          const text = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.readAsText(file);
          });
          parts.push({ text: `ADN (${file.name}):\n${text}` });
        }
      }

      if (parts.length > 0) { await onIngestParts(parts); setTextInput(''); setSelectedFiles([]); }
      else { addNotification('Datos Insuficientes', 'Por favor cargue ADN para procesar.', 'alert'); }
    } catch (e: any) { addNotification('Fallo Forense N1', e.message, 'alert'); }
  };

  return (
    <div className="p-20 max-w-7xl mx-auto animate-in fade-in duration-700">
      <SectionHeader title="Ingesta ADN" subtitle="Sincronización Multimodal" badge="Capa N1" />
      <div className="glass p-16 rounded-[4rem] border-zinc-900 shadow-2xl relative overflow-hidden">
        <h4 className="text-4xl font-serif italic text-white mb-10">Inyector de Protocolos</h4>
        <textarea value={textInput} onChange={e => setTextInput(e.target.value)} placeholder="Pegue aquí el ADN operativo..." className="w-full h-64 bg-black/50 border border-zinc-900 rounded-[3rem] p-12 text-zinc-300 font-serif italic text-lg mb-12 resize-none outline-none focus:border-red-600 transition-all" />
        <div className="flex gap-8">
          <button onClick={() => fileInputRef.current?.click()} className="bg-zinc-950 text-white border border-zinc-900 py-10 px-16 rounded-[3rem] font-black uppercase tracking-widest hover:border-red-600 transition-all flex items-center gap-8 shadow-xl"><FileUp className="w-10 h-10 text-red-600" /> Cargar ADN</button>
          <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))} />
          <button onClick={handleSync} disabled={isProcessing || (textInput.trim() === '' && selectedFiles.length === 0)} className="flex-1 bg-red-600 text-black py-10 rounded-[3rem] font-black uppercase tracking-[0.3em] hover:bg-red-500 transition-all flex items-center justify-center gap-8 disabled:opacity-30">
            {isProcessing ? <RefreshCw className="w-10 h-10 animate-spin" /> : <DatabaseZap className="w-10 h-10" />} {isProcessing ? "Arqueando ADN..." : "Iniciar Arqueo Forense"}
          </button>
        </div>
        {selectedFiles.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-4">
            {selectedFiles.map((f, i) => (
              <div key={i} className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-[10px] text-zinc-400 font-bold flex items-center gap-2">
                <LucideFile className="w-3 h-3" /> {f.name}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ProposalsView = ({ leads, addNotification, initialSelectedLead = null }: { leads: Lead[], addNotification: any, initialSelectedLead?: Lead | null }) => {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(initialSelectedLead);
  const [draft, setDraft] = useState('');
  const [isProfiling, setIsProfiling] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);
  const performProfilingAndDraft = async (lead: Lead) => {
    setSelectedLead(lead); setIsProfiling(true); setDraft('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const profilingResponse = await ai.models.generateContent({ model: 'gemini-3-pro-preview', contents: `Analiza el perfil comercial de "${lead.name}" en RD.`, config: { tools: [{ googleSearch: {} }] } });
      setIsProfiling(false); setIsDrafting(true);
      const draftResponse = await ai.models.generateContent({ model: 'gemini-3-pro-preview', contents: `Redacta propuesta comercial para "${lead.name}". Contexto: ${profilingResponse.text}`, config: { thinkingConfig: { thinkingBudget: 8000 } } });
      setDraft(draftResponse.text || "");
    } catch (e: any) { addNotification('Error N7', e.message, 'alert'); } finally { setIsProfiling(false); setIsDrafting(false); }
  };
  useEffect(() => { if (initialSelectedLead) performProfilingAndDraft(initialSelectedLead); }, [initialSelectedLead]);
  return (
    <div className="p-20 max-w-7xl mx-auto animate-in fade-in duration-700">
      <SectionHeader title="Fábrica de Propuestas" subtitle="Redacción Fluida" badge="Cierre N7" />
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-12 items-start">
        <div className="glass p-10 rounded-[3rem] border-zinc-900 space-y-6 max-h-[700px] overflow-y-auto custom-scrollbar">
          {leads.map(lead => (
            <button key={lead.id} onClick={() => performProfilingAndDraft(lead)} className={`w-full p-6 rounded-3xl border transition-all text-left flex justify-between items-center ${selectedLead?.id === lead.id ? 'bg-red-600/10 border-red-600 shadow-xl' : 'bg-zinc-950/40 border-zinc-900 hover:border-zinc-700'}`}>
              <div><p className="text-white font-bold text-lg mb-1">{lead.name}</p><p className="text-[10px] uppercase text-zinc-500 font-black tracking-widest">{lead.category}</p></div>
              <ChevronRight className={`w-5 h-5 transition-transform ${selectedLead?.id === lead.id ? 'text-red-600 translate-x-2' : 'text-zinc-800'}`} />
            </button>
          ))}
        </div>
        <div className="glass p-12 rounded-[4rem] border-zinc-900 min-h-[700px] flex flex-col relative overflow-hidden">
          {isProfiling || isDrafting ? (
            <div className="flex-1 flex flex-col items-center justify-center"><Loader2 className="w-16 h-16 text-red-600 animate-spin mb-4" /><p className="text-white font-serif italic text-2xl">{isProfiling ? "Arqueando Perfil..." : "Redactando Propuesta..."}</p></div>
          ) : draft ? (
            <div className="flex-1 flex flex-col animate-in fade-in duration-500">
              <div className="flex justify-between items-center mb-10 pb-6 border-b border-zinc-900"><h3 className="text-4xl font-serif italic text-white">{selectedLead?.name}</h3><button onClick={() => setDraft('')} className="p-4 bg-zinc-950 rounded-full text-zinc-600 hover:text-white"><X className="w-6 h-6" /></button></div>
              <div className="flex-1 p-10 bg-black/60 border border-zinc-900 rounded-[3rem] mb-12 overflow-y-auto font-serif text-xl italic text-zinc-300 leading-relaxed shadow-inner"><pre className="whitespace-pre-wrap">{draft}</pre></div>
              <button onClick={() => { addNotification('Propuesta Enviada', 'Cierre N7 exitoso.', 'success'); setDraft(''); setSelectedLead(null); }} className="w-full bg-red-600 text-black py-10 rounded-full text-lg font-black uppercase tracking-[0.4em] hover:bg-red-500 flex items-center justify-center gap-8 shadow-2xl"><Send className="w-8 h-8" /> Inyectar a CRM</button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center opacity-30"><Sparkles className="w-32 h-32 text-zinc-800 mb-12" /><p className="text-3xl font-serif italic text-zinc-700 max-w-md text-center">Inicie el arqueo de perfil para generar su propuesta.</p></div>
          )}
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [activeAgent, setActiveAgent] = useState<HumanAgent | null>(null);
  const [corporateName, setCorporateName] = useState('Sangre y Honor: Corporativo');
  const [projectLogo, setProjectLogo] = useState<string | null>(null);
  const [view, setView] = useState<View>('dashboard');

  // Real-time Firestore sync
  const [leadsData, loadingLeads, errorLeads] = useCollectionData(collection(db, 'leads'));
  const leads = useMemo(() => {
    if (loadingLeads || !leadsData) return INITIAL_LEADS;
    if (errorLeads) {
      console.error("Firestore Error:", errorLeads);
      return INITIAL_LEADS;
    }
    return (leadsData as Lead[]).filter(l => l && l.id);
  }, [leadsData, loadingLeads, errorLeads]);

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [selectedDate, setSelectedDate] = useState('2026-01-19');
  const [agendaSearch, setAgendaSearch] = useState('');
  const [showVoicePanel, setShowVoicePanel] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);
  const [proposalLead, setProposalLead] = useState<Lead | null>(null);

  const addNotification = (title: string, message: string, type: 'info' | 'alert' | 'success' = 'info') => {
    setNotifications(prev => [{ id: `n-${Date.now()}`, timestamp: new Date().toLocaleTimeString(), type, title, message, read: false }, ...prev].slice(0, 5));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProjectLogo(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleIngestParts = async (parts: any[]) => {
    setIsSyncing(true); setProcessingStatus("Arqueo Forense Canon V16.1...");
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const systemInstruction = `Actúa como KIFARU_CORE N1 (Canon V16.1). Sincroniza Agenda Diaria: Enero 2026. FORMATO JSON: Array de { "type": "lead", "data": { "name": string, "category": string, "value": number, "status": string, "nextAction": string, "nextActionDate": "YYYY-MM-DD" } }.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview', contents: { parts },
        config: { systemInstruction, responseMimeType: "application/json", responseSchema: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { type: { type: Type.STRING }, data: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, category: { type: Type.STRING }, value: { type: Type.NUMBER }, status: { type: Type.STRING }, nextAction: { type: Type.STRING }, nextActionDate: { type: Type.STRING } }, required: ["name", "category", "nextAction", "nextActionDate"] } }, required: ["type", "data"] } } }
      });
      const newLeads: Lead[] = JSON.parse(response.text || '[]').map((r: any) => ({ id: `l-${Date.now()}-${Math.random()}`, ...r.data, level: 1, lastAction: "Arqueo Forense N1", isCompleted: false }));
      if (newLeads.length > 0) {
        // Save each new lead to Firestore
        for (const lead of newLeads) {
          await setDoc(doc(db, 'leads', lead.id), lead);
        }
        addNotification('Sincronización Exitosa', `${newLeads.length} misiones inyectadas.`, 'success');
        setView('agenda');
      }
    } catch (e: any) { addNotification('Fallo Forense N1', e.message, 'alert'); } finally { setIsSyncing(false); setProcessingStatus(""); }
  };

  const handleUpdateProjectSettings = (settings: any) => {
    if (settings.corporateName) setCorporateName(settings.corporateName);
    addNotification('Ajustes Globales', 'Parámetros del proyecto actualizados por comando vocal.', 'info');
  };

  const currentLeads = useMemo(() => {
    if (!Array.isArray(leads)) return [];
    return leads
      .filter(l => l && l.nextActionDate === selectedDate)
      .filter(l => l.name && l.name.toLowerCase().includes(agendaSearch.toLowerCase()))
      .sort((a, b) => (a.isCompleted === b.isCompleted ? 0 : a.isCompleted ? 1 : -1));
  }, [leads, selectedDate, agendaSearch]);

  const totalCapital = useMemo(() => {
    if (!Array.isArray(leads)) return 0;
    return leads.reduce((a, c) => a + (Number(c.value) || 0), 0);
  }, [leads]);

  if (!activeAgent) {
    return (
      <div className="fixed inset-0 z-[1000] bg-black flex items-center justify-center p-8 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(220,38,38,0.15),transparent_70%)]" />
        <div className="max-w-2xl w-full text-center relative z-10 animate-in fade-in zoom-in duration-1000">
          <KifaruLogo className="w-56 h-56 mx-auto mb-16 drop-shadow-[0_0_70px_rgba(220,38,38,0.7)]" />
          <h1 className="text-7xl font-black text-white tracking-[0.6em] font-serif italic mb-4 uppercase">KIFARU</h1>
          <p className="text-[12px] font-black text-red-600 uppercase tracking-[1.2em] mb-24">Acceso Orquestador :: V16.1</p>
          <div className="space-y-6">
            {INITIAL_AGENTS.map(agent => (
              <button key={agent.id} onClick={() => setActiveAgent(agent)} className="w-full glass p-10 rounded-[3rem] border-zinc-800 hover:border-red-600 transition-all group flex items-center justify-between shadow-2xl">
                <div className="text-left"><p className="text-[12px] font-black text-red-600 uppercase tracking-widest mb-2">{agent.role}</p><h3 className="text-3xl font-serif italic text-white group-hover:text-red-500 transition-colors">{agent.name}</h3></div>
                <ChevronRight className="w-8 h-8 text-zinc-800 group-hover:text-red-600" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-200 antialiased flex flex-col lg:flex-row h-screen overflow-hidden">
      <aside className="w-full lg:w-96 bg-[#070707] border-r border-zinc-900 lg:h-screen flex flex-col z-50 shadow-2xl">
        <div className="p-10 border-b border-zinc-900 flex flex-col items-center relative group">
          <label className="cursor-pointer group relative mb-8">
            <input type="file" className="hidden" onChange={handleLogoUpload} accept="image/*" />
            {projectLogo ? <img src={projectLogo} className="w-32 h-32 rounded-3xl object-cover border-2 border-zinc-800 group-hover:border-red-600 shadow-2xl" /> : <div className="w-32 h-32 rounded-3xl bg-zinc-950 border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center group-hover:border-red-600 transition-all"><Upload className="w-8 h-8 text-zinc-800 group-hover:text-red-600" /><span className="text-[8px] font-black uppercase text-zinc-800 mt-2">Logo</span></div>}
          </label>
          <input value={corporateName} onChange={e => setCorporateName(e.target.value)} className="bg-transparent text-center text-2xl font-black text-white tracking-widest font-serif italic mb-2 uppercase outline-none focus:text-red-600 w-full" />
          <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.8em]">ORCHESTRATOR</p>
          <Settings2 className="absolute top-10 right-10 w-4 h-4 text-zinc-800 hover:text-white cursor-pointer" />
        </div>
        <div className="px-8 py-6 bg-zinc-950/40 border-b border-zinc-900 flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-600/10 border border-red-900/30 flex items-center justify-center"><User className="w-6 h-6 text-red-600" /></div>
            <div><p className="text-[8px] font-black text-zinc-600 uppercase tracking-widest">Agente Humano</p><p className="text-sm font-bold text-zinc-200">{activeAgent.name}</p></div>
          </div>
          <LogOut onClick={() => setActiveAgent(null)} className="w-5 h-5 text-zinc-800 hover:text-red-600 cursor-pointer opacity-0 group-hover:opacity-100 transition-all" />
        </div>
        <nav className="flex-1 overflow-y-auto py-12 px-6 space-y-4 custom-scrollbar">
          {[{ id: 'dashboard', icon: LayoutDashboard, label: 'Mando Central' }, { id: 'agenda', icon: Crosshair, label: 'Agenda Diaria' }, { id: 'proposals', icon: Mail, label: 'Propuestas' }, { id: 'ingestion', icon: DatabaseZap, label: 'Ingesta ADN' }].map(item => (
            <button key={item.id} onClick={() => { setView(item.id as any); setProposalLead(null); }} className={`w-full flex items-center px-10 py-6 text-[12px] font-black uppercase tracking-widest transition-all rounded-[2rem] relative ${view === item.id ? 'bg-red-600/10 text-white shadow-[0_0_15px_rgba(220,38,38,0.1)]' : 'text-zinc-600 hover:text-zinc-300 hover:bg-zinc-950'}`}>
              <item.icon className={`w-6 h-6 mr-6 ${view === item.id ? 'text-red-600' : 'text-zinc-800'}`} />
              {item.label}
              {view === item.id && <div className="absolute left-0 h-10 w-1.5 bg-red-600 rounded-r-full" />}
            </button>
          ))}
        </nav>
        <div className="p-10 border-t border-zinc-900 bg-black/40"><button onClick={() => setShowVoicePanel(true)} className="w-full flex items-center justify-center gap-4 p-8 bg-red-600 text-black rounded-[2rem] text-[12px] font-black uppercase tracking-[0.2em] hover:bg-red-500 shadow-xl transition-all active:scale-95"><Mic className="w-5 h-5" /> Canal Vocal N1</button></div>
      </aside>
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-[#020202] relative">
        <header className="h-32 glass border-b border-zinc-900 flex items-center justify-between px-20 z-40">
          <div className="flex items-center gap-10"><ShieldEllipsis className="w-8 h-8 text-red-600 animate-pulse" /><div><h2 className="text-3xl font-black text-white tracking-[0.4em] uppercase font-serif italic">{PROJECT_DETAILS.name}</h2><p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest mt-2">Canon V16.1 :: 2026</p></div></div>
          <div className="text-right glass p-6 rounded-2xl border-zinc-800 shadow-xl"><p className="text-[10px] text-zinc-700 font-black uppercase mb-1">Pipeline RD$</p><p className="text-3xl font-mono text-white font-bold">{totalCapital.toLocaleString()}</p></div>
        </header>
        <main className="flex-1 overflow-y-auto custom-scrollbar bg-[radial-gradient(circle_at_50%_0%,rgba(220,38,38,0.05),transparent_50%)]">
          {view === 'dashboard' && (
            <div className="p-20 max-w-7xl mx-auto animate-in fade-in duration-700">
              <SectionHeader title="Mando Central" subtitle="Estatus de Gobernanza" badge="Live" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-20">
                <div className="glass p-12 rounded-[4rem] border-zinc-900 shadow-2xl group hover:border-red-900/50 transition-all"><BarChart3 className="w-10 h-10 text-red-500 mb-8" /><p className="text-[12px] font-black text-zinc-500 uppercase tracking-widest mb-3">Comprometido</p><p className="text-5xl font-serif italic text-white">RD$ {(totalCapital / 1000000).toFixed(1)}M</p></div>
                <div className="glass p-12 rounded-[4rem] border-zinc-900 shadow-2xl group hover:border-red-900/50 transition-all"><Target className="w-10 h-10 text-red-500 mb-8" /><p className="text-[12px] font-black text-zinc-500 uppercase tracking-widest mb-3">Meta</p><p className="text-5xl font-serif italic text-white">RD$ {(PROJECT_DETAILS.totalBudget / 1000000).toFixed(1)}M</p></div>
                <div className="glass p-12 rounded-[4rem] border-zinc-900 shadow-2xl group hover:border-red-900/50 transition-all"><Activity className="w-10 h-10 text-red-500 mb-8" /><p className="text-[12px] font-black text-zinc-500 uppercase tracking-widest mb-3">Activas</p><p className="text-5xl font-serif italic text-white">{leads.length}</p></div>
              </div>
            </div>
          )}
          {view === 'agenda' && (
            <div className="p-20 max-w-7xl mx-auto animate-in fade-in duration-700">
              <SectionHeader title="Agenda Ejecutiva" subtitle="Cronograma" badge="MARA" />
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_450px] gap-12 mb-20 items-start">
                <MonthlyCalendar selectedDate={selectedDate} onSelectDate={setSelectedDate} leads={leads} />
                <div className="glass p-10 rounded-[3rem] border-zinc-900 h-full"><h4 className="text-2xl font-serif italic text-white mb-8 flex items-center gap-4"><SearchIcon className="w-6 h-6 text-red-600" /> Buscador</h4><input value={agendaSearch} onChange={e => setAgendaSearch(e.target.value)} placeholder="Filtrar lead..." className="w-full bg-black/60 border border-zinc-800 rounded-full py-6 px-10 text-white outline-none focus:border-red-600 transition-all shadow-inner" /></div>
              </div>
              <div className="space-y-8">
                {currentLeads.length > 0 ? currentLeads.map(lead => (
                  <div key={lead.id} className={`glass p-10 rounded-[3.5rem] border transition-all flex flex-col group/card shadow-xl relative overflow-hidden ${lead.isCompleted ? 'border-emerald-900/30 opacity-60' : 'border-zinc-900 hover:border-red-600'}`}>
                    <div className="flex flex-col lg:flex-row justify-between items-center w-full">
                      <div className="flex gap-10 items-center mb-6 lg:mb-0 w-full lg:w-1/3"><div className={`p-8 rounded-[2rem] border ${lead.isCompleted ? 'bg-emerald-600/10 text-emerald-500 border-emerald-900/50' : 'bg-red-600/10 text-red-600 border-red-950'}`}>{lead.isCompleted ? <Check className="w-10 h-10" /> : <Zap className="w-10 h-10" />}</div><div><h4 className={`text-4xl font-serif italic mb-2 ${lead.isCompleted ? 'text-zinc-600' : 'text-white'}`}>{lead.name}</h4><div className="flex items-center gap-4"><span className="text-[12px] text-red-600 font-black uppercase tracking-widest">{lead.category}</span></div></div></div>
                      <div className="flex-1 lg:mx-16 p-10 bg-black/60 border border-zinc-900 rounded-[3rem] w-full mb-6 lg:mb-0 relative">
                        <div className="flex justify-between items-start mb-4"><p className="text-[12px] text-zinc-600 font-black uppercase tracking-[0.4em]">Gestión</p><div className="flex gap-4"><button onClick={() => setEditingLead(lead)} className="p-3 bg-zinc-900 rounded-lg text-zinc-500 hover:text-white transition-all active:scale-90"><Pencil className="w-4 h-4" /></button><button onClick={() => setExpandedLeadId(expandedLeadId === lead.id ? null : lead.id)} className="p-3 bg-zinc-900 rounded-lg text-zinc-500 hover:text-white transition-all active:scale-90"><Info className="w-4 h-4" /></button></div></div>
                        <p className={`text-2xl font-serif italic ${lead.isCompleted ? 'text-zinc-600' : 'text-zinc-300'}`}>{lead.nextAction}</p>
                        {expandedLeadId === lead.id && lead.managementResult && (<div className="mt-8 pt-8 border-t border-zinc-900 animate-in slide-in-from-top-4"><p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Resultado</p><p className="text-white font-serif italic">{lead.managementResult}</p></div>)}
                      </div>
                      <button onClick={async () => {
                        await updateDoc(doc(db, 'leads', lead.id), { isCompleted: !lead.isCompleted });
                      }} className={`p-10 rounded-full border transition-all shadow-xl ${lead.isCompleted ? 'bg-emerald-600 border-emerald-500 text-black' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white'}`}><CheckCircle2 className="w-10 h-10" /></button>
                    </div>
                  </div>
                )) : <div className="p-40 border-2 border-dashed border-zinc-900 rounded-[5rem] text-center opacity-30 flex flex-col items-center"><CalendarDays className="w-24 h-24 mb-10 text-zinc-800" /><p className="text-4xl font-serif italic text-zinc-700">Sin misiones sincronizadas.</p></div>}
              </div>
            </div>
          )}
          {view === 'proposals' && <ProposalsView leads={leads} addNotification={addNotification} initialSelectedLead={proposalLead} />}
          {view === 'ingestion' && <DataIngestionView onIngestParts={handleIngestParts} isProcessing={isSyncing} setProcessingStatus={setProcessingStatus} processingStatus={processingStatus} addNotification={addNotification} />}
        </main>
      </div>
      {showVoicePanel && <VoicePanel
        leads={leads}
        onNavigate={setView}
        activeAgent={activeAgent}
        onUpdateAgent={setActiveAgent}
        onUpdateProjectSettings={handleUpdateProjectSettings}
        onPerformForensicInquest={handleIngestParts}
        onClose={() => setShowVoicePanel(false)}
      />}
      {editingLead && <EditLeadModal lead={editingLead} onSave={async (updated) => {
        await setDoc(doc(db, 'leads', updated.id), updated);
        setEditingLead(null);
      }} onClose={() => setEditingLead(null)} />}
    </div>
  );
};
export default App;
