// Tipos de datos de la aplicación

export interface Stage {
  id: string;
  name: string;
  completed: boolean;
  completedAt?: Date;
}

export interface Payment {
  id: string;
  amount: number;
  date: Date;
  description?: string;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  totalCost: number;
  amountPaid: number;
  stages: Stage[];
  payments?: Payment[];
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  description?: string;
  deadline?: Date;
  priority?: 'low' | 'medium' | 'high';
  status?: 'pending' | 'in_progress' | 'completed' | 'on_hold';
  tags?: string[];
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface ProjectStats {
  totalProjects: number;
  completedProjects: number;
  inProgressProjects: number;
  totalRevenue: number;
  totalPaid: number;
  totalPending: number;
  completionRate: number;
  revenueTrend?: number;
}

export interface FilterOptions {
  status?: string;
  priority?: string;
  searchTerm?: string;
  sortBy?: 'name' | 'date' | 'progress' | 'cost';
  sortOrder?: 'asc' | 'desc';
}
