export enum Grade {
  Grade10 = 'Grade 10',
  Grade11 = 'Grade 11',
  Grade12 = 'Grade 12',
}

export enum SubjectID {
  Math = 'math',
  Physics = 'physics',
  LifeSciences = 'life-sciences',
  English = 'english',
  Accounting = 'accounting',
  Geography = 'geography',
}

export interface Subject {
  id: SubjectID;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export interface Lesson {
  id: string;
  title: string;
  content: string; // Markdown content
  duration: string;
}

export type QuestionType = 'multiple-choice' | 'fill-in-blank' | 'matching' | 'sequencing';

export interface BaseQuestion {
  type: QuestionType;
  question: string;
  explanation: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple-choice';
  options: string[];
  correctIndex: number;
}

export interface FillInBlankQuestion extends BaseQuestion {
  type: 'fill-in-blank';
  correctAnswer: string;
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface MatchingQuestion extends BaseQuestion {
  type: 'matching';
  pairs: MatchingPair[];
}

export interface SequencingQuestion extends BaseQuestion {
  type: 'sequencing';
  correctOrder: string[];
}

export type QuizQuestion = MultipleChoiceQuestion | FillInBlankQuestion | MatchingQuestion | SequencingQuestion;

export interface ExamPaper {
  year: string;
  term: string;
  title: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}