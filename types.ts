
export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name: string;
}

export interface User {
  id?: number;
  username: string;
  password?: string;
  isAdmin?: boolean;
}

export interface DayData {
  id: string; // ISO date string
  todos: TodoItem[];
  workTasks: TodoItem[];
  meetings: TodoItem[];
  workSummary: string;
  meetingRecords: string;
  remarks: string;
}

export interface AppState {
  projects: Project[];
  activeProjectId: string;
  dayData: Record<string, DayData>; // Map date to data
  currentDate: string; // ISO YYYY-MM-DD
}
