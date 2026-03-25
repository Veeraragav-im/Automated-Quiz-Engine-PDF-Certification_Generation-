// ============================================================
// DATA STORE - API Client for Node.js/MySQL Backend
// This replaced the previous localStorage implementation.
// ============================================================

const API_BASE = '/api';

export interface User {
  id: string | number;
  name: string;
  email: string;
  password?: string;
  created_at: string;
}

export interface Admin {
  id: string | number;
  username: string;
  password?: string;
}

export interface Quiz {
  id: string | number;
  title: string;
  category: string;
  time_limit: number;
  pass_percentage: number;
  description?: string;
  created_at: string;
}

export interface Question {
  id: string | number;
  quiz_id: string | number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
}

export interface Result {
  id: string | number;
  user_id: string | number;
  quiz_id: string | number;
  score: number;
  total_questions: number;
  passed: boolean;
  certificate_id: string | null;
  attempt_date: string;
  quiz_title?: string;
  user_name?: string;
  user_email?: string;
}

export interface Certificate {
  id: string | number;
  certificate_id: string;
  user_id: string | number;
  quiz_id: string | number;
  issued_date: string;
  quiz_title?: string;
  user_name?: string;
}

// ---- Special error for unauthenticated (401) responses ----
export class UnauthorizedError extends Error {
  constructor(msg = 'Unauthorized') { super(msg); this.name = 'UnauthorizedError'; }
}

// ---- Utility for Fetch ----
export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  try {
    const url = `${API_BASE}${path}`;
    console.log(`[API Request] ${options?.method || 'GET'} ${url}`);
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      credentials: 'include',
    });

    // Session expired or not logged in
    if (response.status === 401) {
      const data = await response.json().catch(() => ({}));
      throw new UnauthorizedError(data.error || 'Unauthorized');
    }
    
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      if (!response.ok) {
        console.error(`[API Error] ${url}:`, data.error || 'Request failed');
        throw new Error(data.error || 'API Request failed');
      }
      return data;
    } else {
      const text = await response.text();
      if (!response.ok) {
        console.error(`[API Error] ${url}: ${response.status} ${response.statusText}`, text);
        throw new Error(`Server error: ${response.status}`);
      }
      return text as any;
    }
  } catch (err: any) {
    console.error(`[API Network Error] ${path}:`, err.message);
    throw err;
  }
}

// ---- Auth ----
export const auth = {
  async loginUser(email: string, password: string): Promise<User> {
    const res = await request<{ success: boolean; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return res.user;
  },
  async loginAdmin(username: string, password: string): Promise<Admin> {
    const res = await request<{ success: boolean; admin: Admin }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    return res.admin;
  },
  async registerUser(name: string, email: string, password: string): Promise<{ success: boolean; message: string; user?: User }> {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },
  async logout(): Promise<void> {
    await request('/auth/logout', { method: 'POST' });
    this.setCurrentUser(null);
    this.setCurrentAdmin(null);
  },
  getCurrentUser(): User | null {
    const data = sessionStorage.getItem('qe_current_user');
    return data ? JSON.parse(data) : null;
  },
  setCurrentUser(user: User | null) {
    if (user) sessionStorage.setItem('qe_current_user', JSON.stringify(user));
    else sessionStorage.removeItem('qe_current_user');
  },
  getCurrentAdmin(): Admin | null {
    const data = sessionStorage.getItem('qe_current_admin');
    return data ? JSON.parse(data) : null;
  },
  setCurrentAdmin(admin: Admin | null) {
    if (admin) sessionStorage.setItem('qe_current_admin', JSON.stringify(admin));
    else sessionStorage.removeItem('qe_current_admin');
  },
};

// ---- Users CRUD (Admin) ----
export const usersDB = {
  getAll: () => request<User[]>('/admin/users'),
  getById: (id: string | number) => request<User>(`/admin/users/${id}`),
  delete: (id: string | number) => request(`/admin/users/${id}`, { method: 'DELETE' }),
};

// ---- Quizzes CRUD ----
export const quizzesDB = {
  getAll: () => request<Quiz[]>('/quizzes'),
  getById: (id: string | number) => request<Quiz>(`/quizzes/${id}`),
  create: (quiz: Omit<Quiz, 'id' | 'created_at'>) => request<Quiz>('/admin/quizzes', { method: 'POST', body: JSON.stringify(quiz) }),
  update: (id: string | number, updates: Partial<Quiz>) => request(`/admin/quizzes/${id}`, { method: 'PUT', body: JSON.stringify(updates) }),
  delete: (id: string | number) => request(`/admin/quizzes/${id}`, { method: 'DELETE' }),
};

// ---- Questions CRUD ----
export const questionsDB = {
  getAll: () => request<Question[]>('/admin/questions/all'),
  getByQuizId: (quizId: string | number) => request<Question[]>(`/quizzes/${quizId}/questions`),
  getAdminByQuizId: (quizId: string | number) => request<Question[]>(`/admin/questions/${quizId}`),
  create: (question: Omit<Question, 'id'>) => request<Question>('/admin/questions', { method: 'POST', body: JSON.stringify(question) }),
  update: (id: string | number, updates: Partial<Question>) => request(`/admin/questions/${id}`, { method: 'PUT', body: JSON.stringify(updates) }),
  delete: (id: string | number) => request(`/admin/questions/${id}`, { method: 'DELETE' }),
};

// ---- Results CRUD ----
export const resultsDB = {
  getAll: () => request<Result[]>('/admin/results'),
  getMyResults: () => request<Result[]>('/my-results'),
  getById: (id: string | number) => request<Result>(`/results/${id}`),
  submit: (quizId: string | number, answers: Record<string | number, string>) => 
    request<{ success: boolean; resultId: number; score: number; total: number; passed: boolean; certificateId: string | null }>(`/quizzes/${quizId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),
};

// ---- Certificates CRUD ----
export const certificatesDB = {
  getAll: () => request<Certificate[]>('/admin/certificates'), // Admin only
  getMyCertificates: () => request<Certificate[]>('/my-certificates'),
  delete: (id: string | number) => request(`/certificates/${id}`, { method: 'DELETE' }),
  downloadUrl: (certId: string) => `http://localhost:3000/api/certificates/${certId}/download`,
};

// ---- Stats ----
export const statsDB = {
  getStats: () => request<{
    totalUsers: number;
    totalQuizzes: number;
    totalQuestions: number;
    totalAttempts: number;
    totalCertificates: number;
    passRate: number;
  }>('/admin/stats'),
};

// Legacy shim for pages that expect initStorage to exist
export function initStorage() {
  console.log('Using API Storage Layer');
}
