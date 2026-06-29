export type JobStatus =
  | "Backlog"
  | "Todo"
  | "In Progress"
  | "Blocked"
  | "In Review"
  | "Done"
  | "Cancelled";

export type PriorityLevel =
  | "Low"
  | "Medium"
  | "High"
  | "Critical";

export type ImpactLevel =
  | "Low"
  | "Medium"
  | "High";

export type JobType =
  | "Feature"
  | "Bug"
  | "Task"
  | "Research"
  | "Spike";

export interface Comment {
  id: string;
  author: string;
  message: string;
  createdAt: Date;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
}

export interface Job {
  id: string;

  title: string;
  description: string;

  type: JobType;
  status: JobStatus;

  priority: PriorityLevel;
  impact: ImpactLevel;

  author: string;
  assignedTo?: string;

  image?: string;

  links?: string[];
  attachments?: Attachment[];

  comments: Comment[];

  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;

  estimatedHours?: number;
  actualHours?: number;

  tags: string[];
}

export interface Project {
  id: string;

  name: string;
  description: string;

  scope: string;

  jobs: Job[];

  owner: string;
  members: string[];

  createdAt: Date;
  updatedAt: Date;
}

export interface Organisation {
  id: string;

  name: string;
  description?: string;
  logo?: string;

  projects: Project[];

  createdAt: Date;
}