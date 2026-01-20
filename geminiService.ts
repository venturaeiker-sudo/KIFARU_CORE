
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { SYSTEM_PROMPT } from "./constants";
import { Lead } from "./types";

/**
 * Base64 Encoding Helper (Required by Guidelines)
 */
export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Base64 Decoding Helper (Required by Guidelines)
 */
export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/**
 * Live Voice Interaction Context
 * Updated to gemini-2.5-flash-native-audio-preview-12-2025
 */
export const connectToLiveAgent = async (agentConfig: { systemInstruction: string, voiceName: string }, callbacks: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  return ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    callbacks: callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: agentConfig.voiceName as any } }
      },
      systemInstruction: agentConfig.systemInstruction,
      inputAudioTranscription: {},
      outputAudioTranscription: {}
    }
  });
};

/**
 * Standard Multi-Agent Streaming Coordination
 */
export const callKifaruCoreStream = async (
  message: string, 
  history: {role: 'user' | 'model', content: string}[],
  leadsContext: Lead[]
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const leadsString = leadsContext.map(l => 
    `- ${l.name} (${l.category}, Nivel ${l.level}): Status ${l.status}, Próxima Acción: "${l.nextAction}" para el ${l.nextActionDate}`
  ).join('\n');

  const fullSystemInstruction = `${SYSTEM_PROMPT}\n\nCONTEXTO ACTUAL DEL CRM:\n${leadsString}`;

  const contents = history.map(h => ({
    role: h.role,
    parts: [{ text: h.content }]
  }));
  
  contents.push({
    role: 'user',
    parts: [{ text: message }]
  });

  return await ai.models.generateContentStream({
    model: 'gemini-3-pro-preview',
    contents: contents as any,
    config: {
      systemInstruction: fullSystemInstruction,
      temperature: 0.7,
      topP: 0.95,
      thinkingConfig: { thinkingBudget: 8000 }
    }
  });
};

/**
 * Raw Audio Decoding for Live API (PCM)
 * Follows the specific multi-channel implementation from the guidelines.
 */
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

/**
 * Helper to create the PCM blob for sending input to the model (16kHz)
 */
export function createAudioBlob(data: Float32Array): { data: string, mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    // The supported audio MIME type is 'audio/pcm'.
    mimeType: 'audio/pcm;rate=16000',
  };
}
