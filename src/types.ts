export type GenerationMode = 'avatar' | 'frame' | 'background' | 'all';
export type BackgroundFormat = 'image';
export type InputMode = 'text' | 'image' | 'template';

export interface FrameConfig {
  pendantType: 'bunny' | 'cat' | 'crown' | 'star' | 'leaf' | 'cybereye' | 'diamond';
  ringType: 'solid-glow' | 'dashed-spin' | 'double-ring' | 'particles';
  colors: string[];
  animation: 'spin-slow' | 'spin-reverse' | 'pulse';
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  mode: GenerationMode;
  avatarUrl?: string;
  frameUrl?: string;
  frameColors?: string[];
  frameConfig?: FrameConfig;
  backgroundUrl?: string;
  backgroundFormat?: BackgroundFormat;
  prompt: string;
}

export interface Template {
  id: string;
  name: string;
  prompt: string;
  image: string;
}
