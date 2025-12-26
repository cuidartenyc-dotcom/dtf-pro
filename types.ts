
export interface ProcessedImage {
  originalUrl: string;
  processedUrl: string;
  id: string;
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  errorMessage?: string;
}

export enum ProcessingSteps {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ENHANCING = 'ENHANCING',
  REMOVING_BG = 'REMOVING_BG',
  FINALIZING = 'FINALIZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
