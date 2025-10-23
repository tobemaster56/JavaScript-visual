
export interface I18nString {
  en: string;
  zh: string;
}

export interface Task {
  id: number;
  name: string;
  type: 'sync' | 'setTimeout' | 'promise' | 'callback';
  duration?: number; // for Web APIs
}

export enum Area {
  CODE = 'CODE',
  CALL_STACK = 'CALL_STACK',
  WEB_APIS = 'WEB_APIS',
  TASK_QUEUE = 'TASK_QUEUE',
  MICROTASK_QUEUE = 'MICROTASK_QUEUE',
}

export interface Step {
  from?: Area;
  to: Area;
  task: Task;
  sourceTask?: Task; // The task to remove from the 'from' area, if different.
  explanation: I18nString;
  consoleOutput?: string;
}

export interface Level {
  id: number;
  title: I18nString;
  description: I18nString;
  code: string;
  initialTasks: Task[];
  steps: Step[];
}