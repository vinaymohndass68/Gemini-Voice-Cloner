export interface AudioState {
  blob: Blob | null;
  url: string | null;
  duration: number;
}

export interface GenerationState {
  isGenerating: boolean;
  error: string | null;
  resultAudioUrl: string | null;
}
