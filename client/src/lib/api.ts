// IELTS Master - API Client

const API_BASE_URL = '/api';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      ...options,
      credentials: 'include', // 发送 cookie
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data: ApiResponse<T> = await response.json();

      if (!response.ok && !data.error) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return data;
    } catch (error) {
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        return {
          success: false,
          error: {
            code: 'NETWORK_ERROR',
            message: '网络连接失败，请检查网络后重试',
          },
        };
      }
      throw error;
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async put<T>(endpoint: string, body?: unknown): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const api = new ApiClient(API_BASE_URL);

// ==================== Auth API ====================

export const authApi = {
  register: (data: { email: string; password: string; name: string }) =>
    api.post<{ id: string; email: string; name: string }>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<{ id: string; email: string; name: string }>('/auth/login', data),

  refresh: () => api.post('/auth/refresh'),

  logout: () => api.post('/auth/logout'),
};

// ==================== Types ====================

export interface UserProfile {
  id: string;
  email: string;
  phone?: string | null;
  name: string;
  avatar?: string | null;
  targetScore?: number | null;
  examDate?: string | null;
  createdAt: string;
}

export interface DashboardData {
  user: {
    id: string;
    name: string;
    targetScore?: number | null;
    examDate?: string | null;
  };
  stats: {
    totalAssessments: number;
    totalEssays: number;
    totalMockExams: number;
    wordsLearned: number;
  };
  examInfo: {
    targetScore?: number | null;
    daysUntilExam: number | null;
  };
}

// ==================== User API ====================

export const userApi = {
  getMe: () => api.get<UserProfile>('/users/me'),

  updateMe: (data: { name?: string; phone?: string; targetScore?: number; examDate?: string }) =>
    api.put<UserProfile>('/users/me', data),

  getDashboard: () => api.get<DashboardData>('/users/dashboard'),
};
