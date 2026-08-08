export interface PipelineStep {
  id: string;
  name: string;
  category: 'input' | 'transform' | 'database' | 'model' | 'output';
  description: string;
  iconName: string;
  inputPayload: string;
  outputPayload: string;
  formula?: string;
  latencyMs: number;
}

export interface CodeSnippet {
  language: 'python' | 'typescript' | 'curl';
  code: string;
}

export interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  explanation: string;
}

export interface ArchitectureTopic {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  badge: string;
  readTime: string;
  summary: string;
  conceptMarkdown: {
    overview: string;
    analogy: string;
    mathFormula?: {
      title: string;
      formula: string;
      variables: { symbol: string; meaning: string }[];
    };
    keyTakeaways: string[];
    pitfallsAndMitigations?: {
      pitfall: string;
      impact: string;
      mitigation: string;
    }[];
  };
  pipelineSteps: PipelineStep[];
  codeSnippets: CodeSnippet[];
  quizQuestions: QuizQuestion[];
  parameters: {
    id: string;
    label: string;
    value: number | string;
    options?: (number | string)[];
    min?: number;
    max?: number;
    step?: number;
    unit?: string;
    description: string;
  }[];
}

export interface SimulationLog {
  id: string;
  timestamp: string;
  stepId: string;
  stepName: string;
  message: string;
  type: 'info' | 'success' | 'warning';
}
