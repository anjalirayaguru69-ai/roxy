export type SessionState = 'idle' | 'connecting' | 'listening' | 'speaking' | 'interrupted' | 'error';

export type VoiceName = 'Aoede' | 'Kore' | 'Zephyr' | 'Puck' | 'Fenrir' | 'Charon';

export type VibeTheme =
  | 'cyber_neon'
  | 'rose_gold'
  | 'electric_cyan'
  | 'midnight_purple'
  | 'crimson_fire'
  | 'emerald_matrix';

export type PreferredLanguage = 'auto' | 'hindi' | 'odia' | 'english';

export interface PersonaConfig {
  name: string;
  voice: VoiceName;
  sassLevel: number; // 1 to 5 (1=Subtle Charm, 3=Witty Girlfriend, 5=Maximum Sassy Queen)
  vibe: VibeTheme;
  autoExecuteTools: boolean;
  language?: PreferredLanguage;
  apiKey?: string;
}

export interface ToolCallItem {
  id: string;
  name: string;
  args: Record<string, any>;
  timestamp: number;
  status: 'pending' | 'executed' | 'failed';
  result?: any;
}

export interface CelebrationData {
  effect: 'confetti' | 'hearts' | 'sparkles' | 'fireworks' | 'matrix';
  message: string;
  timestamp: number;
}

export interface ServerToClientMessage {
  type: 'connected' | 'audio' | 'interrupted' | 'turnComplete' | 'toolCall' | 'error' | 'status';
  audio?: string; // base64 PCM 24kHz
  toolCall?: {
    functionCalls: Array<{
      id: string;
      name: string;
      args: Record<string, any>;
    }>;
  };
  error?: string;
  message?: string;
}

export interface ClientToServerMessage {
  type: 'init' | 'audio' | 'toolResponse' | 'interrupt' | 'close';
  audio?: string; // base64 PCM 16kHz
  config?: {
    voice?: VoiceName;
    sassLevel?: number;
    userName?: string;
    language?: PreferredLanguage;
    apiKey?: string;
  };
  toolResponse?: {
    functionResponses: Array<{
      id: string;
      name: string;
      response: {
        output: any;
      };
    }>;
  };
}
