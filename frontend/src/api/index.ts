/**
 * GSAC API client.
 * Base URL is configurable via frontend/.env → VITE_API_URL
 * (falls back to the local backend).
 */
// Use the same-origin path by default so Vite can proxy local requests and
// deployed frontends can reach a same-origin API. Set VITE_API_URL only when
// the backend is hosted on a different origin.
const API_BASE: string = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

const REQUEST_TIMEOUT_MS = 15000;

function getToken(): string | null {
  return localStorage.getItem('gsac_token');
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers, signal: controller.signal });
  } catch (err) {
    clearTimeout(timer);
    if ((err as Error).name === 'AbortError') {
      throw new ApiError('Request timed out. Is the backend running?', 0);
    }
    throw new ApiError('Cannot reach the server. Is the backend running on port 5000?', 0);
  }
  clearTimeout(timer);

  let data: any = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (!res.ok) {
    // Auto-logout on expired/invalid token
    if (res.status === 401 && token) {
      localStorage.removeItem('gsac_token');
    }
    throw new ApiError(data?.message || `Request failed (${res.status})`, res.status);
  }
  return data;
}

export const api = {
  // Health
  health: () => request('/health'),

  // Auth
  login: (collegeId: string, password: string) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ collegeId, password }) }),
  getMe: () => request('/auth/me'),

  // Members
  getMembers: () => request('/members'),
  getMember: (id: string) => request(`/members/${id}`),
  createMember: (data: any) => request('/members', { method: 'POST', body: JSON.stringify(data) }),
  updateMember: (id: string, data: any) => request(`/members/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMember: (id: string) => request(`/members/${id}`, { method: 'DELETE' }),

  // Events
  getEvents: (type?: string) => request(`/events${type ? `?type=${type}` : ''}`),
  getEvent: (id: string) => request(`/events/${id}`),
  createEvent: (data: any) => request('/events', { method: 'POST', body: JSON.stringify(data) }),
  updateEvent: (id: string, data: any) => request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEvent: (id: string) => request(`/events/${id}`, { method: 'DELETE' }),

  // Projects
  getProjects: () => request('/projects'),
  getProject: (id: string) => request(`/projects/${id}`),
  createProject: (data: any) => request('/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id: string, data: any) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProject: (id: string) => request(`/projects/${id}`, { method: 'DELETE' }),
  applyToProject: (id: string, data: any) => request(`/projects/${id}/apply`, { method: 'POST', body: JSON.stringify(data) }),
  getApplications: (projectId: string) => request(`/projects/${projectId}/applications`),
  getMyApplications: () => request('/projects/my/applications'),
  reviewApplication: (appId: string, data: any) => request(`/projects/applications/${appId}/review`, { method: 'PUT', body: JSON.stringify(data) }),

  // Discussions
  getMyDiscussions: () => request('/discussions/my'),
  getDiscussion: (projectId: string) => request(`/discussions/${projectId}`),
  sendMessage: (projectId: string, content: string) =>
    request(`/discussions/${projectId}/messages`, { method: 'POST', body: JSON.stringify({ content }) }),

  // Blog / Knowledge Hub
  getBlogPosts: (category?: string) => request(`/blog${category ? `?category=${category}` : ''}`),
  getBlogPost: (id: string) => request(`/blog/${id}`),
  createBlogPost: (data: any) => request('/blog', { method: 'POST', body: JSON.stringify(data) }),
  updateBlogPost: (id: string, data: any) => request(`/blog/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBlogPost: (id: string) => request(`/blog/${id}`, { method: 'DELETE' }),
};
