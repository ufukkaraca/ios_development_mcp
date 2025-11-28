export interface Practice {
  topic: string;
  title: string;
  description: string;
  items: PracticeItem[];
}

export interface PracticeItem {
  title: string;
  content: string;
  codeExample: string;
}

export interface Pattern {
  id: string;
  title: string;
  description: string;
  category: string;
  useCase: string;
  code: string;
  explanation: string;
}
