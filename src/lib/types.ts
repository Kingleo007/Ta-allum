export type DialectMode = "hindi" | "garhwali" | "kumaoni";

export type LearningMode =
  | "home"
  | "class_study"
  | "daily_words"
  | "speaking"
  | "grammar"
  | "weak_words";

export interface VocabItem {
  word: string;
  phonetic: string;
  hindiMeaning: string;
  exampleSentence: string;
  exampleHindi: string;
}

export interface LessonStep {
  id: string;
  title: string;
  hindiExplain: string;
  localExample: string;
  keyWords: VocabItem[];
  promptQuestionHindi: string;
  targetEnglishHint: string;
  expectedKeywords: string[];
  modelAnswer: string;
}

export interface UbseChapter {
  id: string;
  number: number;
  title: string;
  author: string;
  book: string;
  className: string;
  shortHindiIntro: string;
  steps: LessonStep[];
}

export interface WordPack {
  id: string;
  title: string;
  hindiTitle: string;
  description: string;
  words: VocabItem[];
}

export interface SpeakingScenario {
  id: string;
  title: string;
  hindiTitle: string;
  contextHindi: string;
  turns: {
    id: string;
    tutorPromptHindi: string;
    sampleEnglish: string;
    expectedKeywords: string[];
    tipHindi: string;
  }[];
}

export interface GrammarTopic {
  id: string;
  title: string;
  hindiTitle: string;
  ruleSimpleHindi: string;
  examples: {
    wrong: string;
    right: string;
    whyHindi: string;
  }[];
  practiceDrills: {
    id: string;
    questionHindi: string;
    targetEnglish: string;
    expectedKeywords: string[];
    commonMistakePattern?: string;
    correctionHindi: string;
  }[];
}

export interface WeakWordEntry {
  word: string;
  phonetic: string;
  hindiMeaning: string;
  exampleSentence: string;
  source: string;
  addedAt: number;
  lastPracticedAt: number;
  correctStreak: number;
  mistakesCount: number;
  expiresAt: number; // auto-clears after 5 days if untouched or immediately on mastery (2 correct recalls)
}

export interface ChatTurn {
  id: string;
  role: "tutor" | "student" | "system";
  text: string; // Speech script (Devanagari + English for natural Pahadi/Hindi voice)
  hinglishText?: string; // Clean Hinglish caption version
  englishToRepeat?: string;
  pronunciationTip?: string;
  feedbackType?: "welcome" | "teach" | "praise" | "gentle_fix" | "noise_retry" | "mastered";
  engine?: "gemini" | "keyless";
  timestamp: number;
}

export interface SessionPointer {
  mode: LearningMode;
  itemId: string; // chapterId | packId | scenarioId | grammarId | "weak"
  stepIndex: number;
  phase: "menu" | "teaching" | "awaiting_answer" | "awaiting_retry";
  lastTargetEnglish?: string;
  lastQuestionHindi?: string;
}

export interface TutorApiRequest {
  userSpeech: string;
  dialect: DialectMode;
  pointer: SessionPointer;
  weakWords: WeakWordEntry[];
  recentHistory: { role: "tutor" | "student"; text: string }[];
  forceKeyless?: boolean;
}

export interface TutorApiResponse {
  spokenReply: string; // Authentic Devanagari + English for natural human male voice
  hinglishCaption?: string; // Readable Hinglish caption synced to speech
  englishToRepeat?: string;
  pronunciationTip?: string;
  feedbackType: "welcome" | "teach" | "praise" | "gentle_fix" | "noise_retry" | "mastered";
  nextPointer: SessionPointer;
  weakWordsToAdd?: {
    word: string;
    phonetic: string;
    hindiMeaning: string;
    exampleSentence: string;
    source: string;
  }[];
  weakWordsMastered?: string[];
  weakWordsProgressed?: string[];
  engine: "gemini" | "keyless";
  fallbackReason?: string;
}
