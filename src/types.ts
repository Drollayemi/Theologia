export interface WordAnalysis {
  englishWord: string;
  strongs: string;
  original: string;
  translit: string;
  pronunciation: string;
  meaning: string;
}

export interface ParallelTranslations {
  KJV: string;
  ESV: string;
  NASB: string;
}

export interface CrossReference {
  verse: string;
  type: "prophecy-fulfillment" | "thematic" | "typology" | "covenant-parallel";
  description: string;
}

export interface CommentaryExcerpt {
  source: string;
  leaning: string;
  historicalContext: string;
  text: string;
  thematicPoints?: string[];
}

export interface CuratedVerse {
  id: string;
  reference: string;
  book: string;
  chapter: number;
  verse: number;
  translations: ParallelTranslations;
  covenant: string;
  timeline: string;
  audience: string;
  literaryContext: string;
  theologicalCore: string;
  originalWords: WordAnalysis[];
  crossReferences: CrossReference[];
  commentaries: CommentaryExcerpt[];
  progressiveTheme: string;
}

export interface CuratedTopic {
  id: string;
  name: string;
  coreScriptures: string[];
  covenantDistinction: string;
  doctrinalPerspectives: {
    tradition: string;
    summary: string;
  }[];
  greekHebrewRoots: WordAnalysis[];
  sermonOutline: {
    title: string;
    introduction: string;
    points: string[];
    application: string;
  };
}

export interface JournalEntry {
  id: string;
  title: string;
  verseReference?: string;
  themeTags: string[];
  content: string;
  createdAt: string;
}

export interface SermonDossier {
  id: string;
  title: string;
  type: "expository" | "topical" | "thematic" | "exposition";
  references: string[];
  style: string;
  content: string;
  createdAt: string;
}

export interface StudyChain {
  id: string;
  name: string;
  verses: string[];
  notes: string;
}

export interface ImportDoc {
  id: string;
  title: string;
  originalName: string;
  content: string;
  indexedAt: string;
}

export interface Bookmark {
  id: string;
  reference: string;
  book: string;
  translationText: string;
  theologySummary: string;
  bookmarkedAt: string;
}

export interface ServerConfig {
  status: string;
  hasApiKey: boolean;
  databaseSize: number;
  userJournalsCount: number;
  userSermonsCount: number;
  userImportsCount: number;
  userBookmarksCount: number;
  timelineRange: string;
}
