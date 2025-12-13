export type InterviewMode = 'mock' | 'practice';

export interface Question {
  id: string;
  text: string;
  type: string;
  category: string;
}

export interface Annotation {
  type: 'filler' | 'pause' | 'repetition' | 'logic';
  text?: string;
  start: number;
  end: number;
  description: string;
}

export interface TranscriptSegment {
  text: string;
  timestamp: number;
}

export interface AIReviewSuggestion {
  original: string;
  problem: string;
  optimized: string;
  reason: string;
}

export interface AIReview {
  thinkingProcess: {
    questionType: string;
    corePoints: string;
    frameworkAnalysis: string;
    missingPoints: string[];
    goodPoints: string[];
  };
  suggestions: AIReviewSuggestion[];
  referenceAnswer: {
    text: string;
    keyTakeaways: string[];
  };
  score: number;
}

export interface Material {
  id: string;
  title: string;
  category: string;
  tags: string[];
  summary: string;
  data: string[];
  quotes: string[];
  usage: string;
}

export type Screen = 'home' | 'interview' | 'review' | 'materials';

// Web Speech API Types
export interface IWindow extends Window {
  webkitSpeechRecognition: any;
  SpeechRecognition: any;
}