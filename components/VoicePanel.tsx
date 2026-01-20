
import React, { useState, useEffect, useRef } from 'react';
import {
  Mic, MicOff, X, Ear, Radio, Loader2, ShieldCheck, Zap,
  FileUp, FileText, DatabaseZap, Search, CheckCircle2,
  Settings2, User, LayoutDashboard, Send, FileSearch, Sparkles, ScrollText,
  Save, UserCog, Building2, LogOut, Globe, Binary, Cpu
} from 'lucide-react';
import { GoogleGenAI, Modality, Type, LiveServerMessage } from "@google/genai";
import { Lead, HumanAgent } from '../types';
import { createAudioBlob, decodeAudioData, decode, encode } from '../geminiService';
import { db } from '../firebase';
import { doc, updateDoc, setDoc } from 'firebase/firestore';

interface VoicePanelProps {
  leads: Lead[];
  onNavigate: (view: any) => void;
  onClose: () => void;
  activeAgent: HumanAgent;
  onUpdateAgent: (updatedAgent: HumanAgent) => void;
  onUpdateProjectSettings: (settings: any) => void;
  onPerformForensicInquest: (parts: any[]) => Promise<void>;
}

/**
 * VoxNexus - Agente de Voz Gnóstico Soberano (Subgen Lara)
 * Canon V16.1 :: Gobernanza de Alto Impacto
 * Interfaz Compacta y Ejecutiva para Arqueo Forense y Gestión CRM.
 */
export const VoicePanel: React.FC<VoicePanelProps> = ({
  leads,
  onNavigate,
  onClose,
  activeAgent,
  onUpdateAgent,
  onUpdateProjectSettings,
  onPerformForensicInquest
}) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isProcessingDNA, setIsProcessingDNA] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const sessionRef = useRef<any>(null);
  const audioContextsRef = useRef<{ input: AudioContext; output: AudioContext } | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- HERRAMIENTAS DE GESTIÓN GNÓSTICA (Function Calling) ---
  const voiceTools = [
    {
      name: 'actualizar_mision_critica',
      description: 'Modifica el estatus, valor o resultado de gestión de un lead en el CRM.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          leadId: { type: Type.STRING },
          isCompleted: { type: Type.BOOLEAN },
          managementResult: { type: Type.STRING },
          newValue: { type: Type.NUMBER }
        },
        required: ['leadId']
      }
    },
    {
      name: 'generar_propuesta_vocal',
      description: 'Activa la Fábrica de Propuestas para un lead específico.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          leadId: { type: Type.STRING }
        },
        required: ['leadId']
      }
    },
    {
      name: 'ajustes_orquestador',
      description: 'Cambia configuraciones globales del proyecto (Nombre, Presupuesto).',
      parameters: {
        type: Type.OBJECT,
        properties: {
          corporateName: { type: Type.STRING },
          budgetUpdate: { type: Type.NUMBER }
        }
      }
    },
    {
      name: 'gestionar_perfil_humano',
      description: 'Actualiza datos del Agente Humano.',
      parameters: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          bio: { type: Type.STRING },
          department: { type: Type.STRING }
        }
      }
    },
    {
      name: 'navegar_capas',
      description: 'Cambia la vista actual (dashboard, agenda, proposals, ingestion).',
      parameters: {
        type: Type.OBJECT,
        properties: {
          view: { type: Type.STRING, enum: ['dashboard', 'agenda', 'proposals', 'ingestion'] }
        },
        required: ['view']
      }
    }
  ];

  const stopSession = async () => {
    if (sessionRef.current) {
      try { sessionRef.current.close(); } catch (e) { }
      sessionRef.current = null;
    }
    sourcesRef.current.forEach(s => { try { s.stop(); } catch (e) { } });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    if (audioContextsRef.current) {
      try {
        await audioContextsRef.current.input.close();
        await audioContextsRef.current.output.close();
      } catch (e) { }
      audioContextsRef.current = null;
    }
    setIsActive(false);
    setIsConnecting(false);
  };

  const startSession = async () => {
    if (isConnecting) return;
    setIsConnecting(true);
    try {
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextsRef.current = { input: inputCtx, output: outputCtx };
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              if (sessionRef.current) {
                const pcmBlob = createAudioBlob(e.inputBuffer.getChannelData(0));
                sessionRef.current.sendRealtimeInput({ media: pcmBlob });
              }
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
            setIsActive(true);
            setIsConnecting(false);
          },
          onmessage: async (m: LiveServerMessage) => {
            const base64Audio = m.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputCtx.destination);
              source.onended = () => sourcesRef.current.delete(source);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (m.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => { try { s.stop(); } catch (e) { } });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }

            if (m.toolCall) {
              for (const fc of m.toolCall.functionCalls) {
                let res = { result: "error" };
                if (fc.name === 'actualizar_mision_critica') {
                  const args = fc.args as any;
                  const leadRef = doc(db, 'leads', args.leadId);
                  const updateData: any = {};
                  if (args.isCompleted !== undefined) updateData.isCompleted = args.isCompleted;
                  if (args.managementResult !== undefined) updateData.managementResult = args.managementResult;
                  if (args.newValue !== undefined) updateData.value = args.newValue;

                  await updateDoc(leadRef, updateData);
                  res.result = "ok";
                }
                else if (fc.name === 'generar_propuesta_vocal') {
                  const lead = leads.find(l => l.id === (fc.args as any).leadId);
                  if (lead) {
                    onNavigate('proposals');
                    res.result = "fabrica_iniciada";
                  }
                }
                else if (fc.name === 'ajustes_orquestador') {
                  onUpdateProjectSettings(fc.args);
                  res.result = "ajustes_aplicados";
                }
                else if (fc.name === 'gestionar_perfil_humano') {
                  onUpdateAgent({ ...activeAgent, ...fc.args });
                  res.result = "perfil_sincronizado";
                }
                else if (fc.name === 'navegar_capas') {
                  onNavigate((fc.args as any).view);
                  res.result = "navegacion_exitosa";
                }
                sessionRef.current.sendToolResponse({ functionResponses: [{ id: fc.id, name: fc.name, response: res }] });
              }
            }
          },
          onclose: () => stopSession(),
          onerror: () => stopSession()
        },
        config: {
          responseModalities: [Modality.AUDIO],
          tools: [{ functionDeclarations: voiceTools }],
          systemInstruction: `
            IDENTIDAD: VoxNexus (Subgen Lara). 
            NÚCLEO: KIFARU_CORE V16.1.
            FUNCIÓN: Nexo de Gobernanza MARA. 
            Misión: Asistencia gnóstica y operativa al Agente Humano (${activeAgent.name}). 
            Soberanía: Offline-first. No dependas de la nube. 
            Facultades: Control CRM, Perfil Humano, Ajustes Globales, Ingesta ADN y Fábrica de Propuestas.
          `,
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } }
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) { stopSession(); }
  };

  const handleDNAInquest = async () => {
    if (selectedFiles.length === 0 || isProcessingDNA) return;
    setIsProcessingDNA(true);
    try {
      const parts: any[] = [];
      for (const file of selectedFiles) {
        const mimeType = file.type || 'application/octet-stream';
        if (mimeType.startsWith('image/') || mimeType === 'application/pdf') {
          const b64 = await new Promise<string>(r => { const reader = new FileReader(); reader.onload = () => r((reader.result as string).split(',')[1]); reader.readAsDataURL(file); });
          parts.push({ inlineData: { data: b64, mimeType } });
        } else {
          const txt = await new Promise<string>(r => { const reader = new FileReader(); reader.onload = () => r(reader.result as string); reader.readAsText(file); });
          parts.push({ text: `ADN_FILE (${file.name}):\n${txt}` });
        }
      }
      await onPerformForensicInquest(parts);
      setSelectedFiles([]);
      if (sessionRef.current) { sessionRef.current.sendRealtimeInput({ text: "He completado el arqueo forense del ADN cargado. Los leads y misiones han sido sincronizados en la agenda." }); }
    } catch (e) { } finally { setIsProcessingDNA(false); }
  };

  return (
    <div className="fixed inset-0 z-[1500] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 overflow-hidden">
      <div className="w-full max-w-5xl glass rounded-[2.5rem] border-zinc-800 shadow-[0_0_80px_rgba(0,0,0,1)] flex flex-col h-full max-h-[85vh] animate-in zoom-in-95 duration-300">

        {/* Header Compacto de Gobernanza */}
        <div className="px-8 py-6 border-b border-zinc-900 flex justify-between items-center bg-zinc-950/60 shrink-0">
          <div className="flex items-center gap-5">
            <div className={`p-3 rounded-full transition-all ${isActive ? 'bg-red-600 shadow-[0_0_20px_#dc2626]' : 'bg-zinc-900'}`}>
              <Radio className={`w-6 h-6 ${isActive ? 'text-black' : 'text-zinc-600'}`} />
            </div>
            <div>
              <h3 className="text-xl font-serif italic text-white tracking-tight">VOXNEXUS // Subgen Lara</h3>
              <p className="text-[9px] font-black text-red-600 uppercase tracking-[0.4em] mt-0.5">Canon de Gobernanza V16.1</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 bg-zinc-900 rounded-xl text-zinc-500 hover:text-white transition-all hover:bg-zinc-800"><X className="w-5 h-5" /></button>
        </div>

        {/* Cuerpo Principal - Refactorizado para visibilidad total */}
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">

          {/* Zona A: Link Vocal & Acciones de Propuesta */}
          <div className="flex-[0.8] p-8 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-zinc-900 bg-gradient-to-b from-transparent to-red-950/5 shrink-0">
            <div className="relative w-48 h-48 flex items-center justify-center mb-8">
              <div className={`absolute inset-0 border-2 rounded-full transition-all duration-700 ${isActive ? 'border-red-600 scale-125 opacity-0 animate-ping' : 'border-zinc-900'}`}></div>
              <div className={`w-36 h-36 border rounded-full flex items-center justify-center transition-all duration-500 z-10 ${isActive ? 'border-red-600 bg-red-600/10 shadow-[0_0_50px_rgba(220,38,38,0.2)]' : 'border-zinc-800 bg-zinc-950 shadow-inner'}`}>
                {isActive ? <Ear className="w-16 h-16 text-red-600 animate-pulse" /> : <MicOff className="w-16 h-16 text-zinc-800" />}
              </div>
              {isConnecting && <Loader2 className="absolute -bottom-4 w-6 h-6 text-red-600 animate-spin" />}
            </div>

            <div className="w-full space-y-4 flex flex-col items-center">
              <button
                onClick={() => isActive ? stopSession() : startSession()}
                disabled={isConnecting}
                className={`w-full max-w-[280px] py-6 rounded-xl text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-xl active:scale-95 ${isActive ? 'bg-zinc-950 text-red-600 border border-red-900/40' : 'bg-red-600 text-black hover:bg-red-500'}`}
              >
                {isActive ? "TERMINAR SESIÓN" : "ACTIVAR LINK VOCAL"}
              </button>

              <div className="flex gap-3 w-full max-w-[280px]">
                <button onClick={() => onNavigate('proposals')} className="flex-1 p-4 glass border-zinc-800 rounded-xl hover:border-red-600 transition-all group flex flex-col items-center gap-2">
                  <Sparkles className="w-5 h-5 text-zinc-600 group-hover:text-red-600" />
                  <span className="text-[7px] font-black uppercase text-zinc-500 tracking-widest">Fábrica Propuesta</span>
                </button>
                <button onClick={() => onNavigate('agenda')} className="flex-1 p-4 glass border-zinc-800 rounded-xl hover:border-emerald-600 transition-all group flex flex-col items-center gap-2">
                  <ScrollText className="w-5 h-5 text-zinc-600 group-hover:text-emerald-600" />
                  <span className="text-[7px] font-black uppercase text-zinc-500 tracking-widest">Agenda MARA</span>
                </button>
              </div>
            </div>
          </div>

          {/* Zona B: Ingesta ADN Multimodal - Scrollable y Compacta */}
          <div className="flex-1 flex flex-col p-8 overflow-hidden bg-zinc-950/20">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <DatabaseZap className="w-5 h-5 text-red-600" />
                <h4 className="text-xl font-serif italic text-white">Ingesta ADN Forense</h4>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-black text-zinc-600 uppercase tracking-widest">
                <Cpu className="w-3 h-3" /> Arqueo N1 Activo
              </div>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-zinc-800 rounded-2xl bg-black/40 hover:border-red-600/50 transition-all flex flex-col items-center justify-center p-6 text-center group cursor-pointer shadow-inner mb-6 min-h-[140px] shrink-0"
            >
              <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => e.target.files && setSelectedFiles(Array.from(e.target.files))} />
              <FileUp className="w-8 h-8 text-zinc-800 group-hover:text-red-600 mb-3 transition-transform group-hover:-translate-y-1" />
              <p className="text-zinc-500 text-xs font-serif italic">Cargar documentos institucionales</p>
              <p className="text-[8px] text-zinc-800 font-black uppercase tracking-[0.2em] mt-1">PDF • EXCEL • WORD • IMG</p>
            </div>

            {/* Lista de archivos con scroll interno */}
            <div className="flex-1 overflow-y-auto custom-scrollbar mb-6 space-y-2 pr-2">
              {selectedFiles.length > 0 ? selectedFiles.map((f, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-900 rounded-xl text-[10px] text-zinc-400">
                  <div className="flex items-center gap-3"><FileText className="w-4 h-4 text-red-900" /><span className="truncate max-w-[240px]">{f.name}</span></div>
                  <X onClick={(e) => { e.stopPropagation(); setSelectedFiles(prev => prev.filter((_, idx) => idx !== i)); }} className="w-4 h-4 text-zinc-800 hover:text-red-600 cursor-pointer" />
                </div>
              )) : (
                <div className="h-full flex flex-col items-center justify-center opacity-20 py-8">
                  <Binary className="w-8 h-8 mb-2" />
                  <p className="text-[9px] font-black uppercase tracking-widest">Esperando ADN Operativo</p>
                </div>
              )}
            </div>

            <button
              onClick={handleDNAInquest}
              disabled={selectedFiles.length === 0 || isProcessingDNA}
              className="w-full py-6 bg-zinc-950 text-white border border-red-900/30 rounded-xl font-black uppercase tracking-[0.3em] hover:bg-red-600 hover:text-black transition-all flex items-center justify-center gap-4 shadow-2xl disabled:opacity-20 shrink-0"
            >
              {isProcessingDNA ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileSearch className="w-5 h-5" />}
              {isProcessingDNA ? "ARQUEANDO ADN..." : "INICIAR ARQUEO FORENSE"}
            </button>
          </div>
        </div>

        {/* Footer de Gobernanza - Refactorizado a 1 fila */}
        <div className="p-4 border-t border-zinc-900 bg-black/60 grid grid-cols-2 md:grid-cols-4 gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="w-3.5 h-3.5 text-red-600" />
            <p className="text-[8px] text-zinc-600 font-black uppercase tracking-widest truncate">Navegación Vocal</p>
          </div>
          <div className="flex items-center gap-3">
            <UserCog className="w-3.5 h-3.5 text-red-600" />
            <p className="text-[8px] text-zinc-600 font-black uppercase tracking-widest truncate">Gestión Perfil</p>
          </div>
          <div className="flex items-center gap-3">
            <Building2 className="w-3.5 h-3.5 text-red-600" />
            <p className="text-[8px] text-zinc-600 font-black uppercase tracking-widest truncate">Ajustes Proyecto</p>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <p className="text-[8px] text-emerald-600 font-black uppercase tracking-widest truncate">Blindaje MARA</p>
          </div>
        </div>
      </div>
    </div>
  );
};
