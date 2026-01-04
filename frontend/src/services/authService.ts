/**
 * Authentication service with httpOnly cookie support and CSRF protection.
 * Migrated from localStorage JWT to secure cookie-based authentication.
 */

const API_BASE_URL = (typeof window !== 'undefined' && (window as any).API_URL)
  ? (window as any).API_URL
  : 'http://localhost:8000';

export interface User {
  id: string;
  email: string;
  created_at: string;
}

export interface UserProfile {
  user_id: string;
  email: string;
  software_background: string[];
  hardware_background: string[];
  language_preference: string;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  software_background: string[];
  hardware_background: string[];
}

export interface LoginResponse {
  access_token?: string;  // For backwards compatibility (ignore)
  token_type?: string;
  user: User;
  message?: string;
}

/**
 * Get CSRF token from cookie.
 */
function getCsrfToken(): string | null {
  if (typeof document === 'undefined') return null;

  const name = 'csrf_token=';
  const decodedCookie = decodeURIComponent(document.cookie);
  const cookies = decodedCookie.split(';');

  for (let cookie of cookies) {
    cookie = cookie.trim();
    if (cookie.startsWith(name)) {
      return cookie.substring(name.length);
    }
  }
  return null;
}

/**
 * Make authenticated fetch request with CSRF protection and auto-refresh.
 */
async function authFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(options.headers);

  // Add CSRF token for state-changing requests
  if (options.method && !['GET', 'HEAD', 'OPTIONS'].includes(options.method)) {
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      headers.set('X-CSRF-Token', csrfToken);
    }
  }

  // Always send cookies
  const fetchOptions: RequestInit = {
    ...options,
    headers,
    credentials: 'include',  // CRITICAL: Send cookies with request
  };

  let response = await fetch(url, fetchOptions);

  // Handle 401 Unauthorized (token expired) - try to refresh
  if (response.status === 401 && url !== `${API_BASE_URL}/api/v1/auth/refresh`) {
    // Try to refresh token
    const refreshed = await authService.refreshToken();

    if (refreshed) {
      // Retry original request with new token (cookies updated automatically)
      response = await fetch(url, fetchOptions);
    } else {
      // Refresh failed, user needs to login
      throw new Error('Session expired. Please login again.');
    }
  }

  return response;
}

class AuthService {
  private baseUrl: string;
  private refreshPromise: Promise<boolean> | null = null;

  constructor() {
    this.baseUrl = `${API_BASE_URL}/api/v1/auth`;
  }

  /**
   * Register a new user. Auto-logs in and sets cookies.
   */
  async register(data: RegisterRequest): Promise<LoginResponse> {
    const response = await fetch(`${this.baseUrl}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',  // Receive authentication cookies
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || 'Registration failed');
    }

    const result = await response.json();

    // Cookies are set automatically by browser
    // User is now logged in
    return result;
  }

  /**
   * Login user and receive httpOnly cookies.
   */
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await fetch(`${this.baseUrl}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',  // Receive cookies
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || 'Login failed');
    }

    const result = await response.json();

    // Cookies are set automatically by browser
    // No need to store anything in localStorage

    return result;
  }

  /**
   * Refresh access token using refresh token cookie.
   * Prevents race conditions by ensuring only one refresh at a time.
   */
  async refreshToken(): Promise<boolean> {
    // If refresh already in progress, wait for it
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const response = await fetch(`${this.baseUrl}/refresh`, {
          method: 'POST',
          credentials: 'include',  // Send refresh token cookie
        });

        if (!response.ok) {
          return false;
        }

        // New access token set in cookie automatically
        return true;
      } catch (error) {
        console.error('Token refresh failed:', error);
        return false;
      } finally {
        this.refreshPromise = null;  // Clear lock
      }
    })();

    return this.refreshPromise;
  }

  /**
   * Logout user (revoke session and clear cookies).
   */
  async logout(): Promise<void> {
    try {
      await authFetch(`${this.baseUrl}/logout`, {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout failed:', error);
    }

    // Cookies cleared by server
  }

  /**
   * Logout from all devices.
   */
  async logoutAll(): Promise<void> {
    await authFetch(`${this.baseUrl}/logout-all`, {
      method: 'POST',
    });
  }

  /**
   * Get current user profile.
   */
  async getProfile(): Promise<UserProfile> {
    const response = await authFetch(`${this.baseUrl}/profile`, {
      method: 'GET',
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || 'Failed to get profile');
    }

    return response.json();
  }

  /**
   * Update user profile.
   */
  async updateProfile(data: Partial<UserProfile>): Promise<UserProfile> {
    const response = await authFetch(`${this.baseUrl}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || 'Failed to update profile');
    }

    return response.json();
  }

  /**
   * Check if user is authenticated by trying to fetch profile.
   */
  async isAuthenticated(): Promise<boolean> {
    try {
      await this.getProfile();
      return true;
    } catch {
      return false;
    }
  }
}

export const authService = new AuthService();

// Export authFetch for use in other services
export { authFetch };
