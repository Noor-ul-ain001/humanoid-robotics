/**
 * Personalization service for handling content personalization based on user profiles.
 */

// Get API URL from window object (set by Docusaurus) or use default
const API_BASE_URL = (typeof window !== 'undefined' && (window as any).API_URL)
  ? (window as any).API_URL
  : 'http://localhost:8000';

export interface PersonalizeRequest {
  content: string;
  chapter_id?: string;
}

export interface PersonalizeResponse {
  original_content: string;
  personalized_content: string;
  user_profile: {
    software_background: string[];
    hardware_background: string[];
  };
  cached: boolean;
  personalization_summary?: {
    software_adaptations?: string[];
    hardware_adaptations?: string[];
    additional_sections?: string[];
  };
}

export interface UserProfileData {
  software_background: string[];
  hardware_background: string[];
  has_profile: boolean;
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

class PersonalizationService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `${API_BASE_URL}/api/v1/personalize`;
  }

  /**
   * Check if the backend server is reachable.
   */
  async checkBackendHealth(): Promise<{ healthy: boolean; message: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000), // 5 second timeout
      });

      if (response.ok) {
        return { healthy: true, message: 'Backend server is healthy' };
      }
      return { healthy: false, message: `Backend returned status ${response.status}` };
    } catch (error) {
      if (error instanceof Error && error.name === 'TypeError') {
        return {
          healthy: false,
          message: `Cannot connect to backend at ${API_BASE_URL}. Please ensure the backend server is running.`
        };
      }
      return {
        healthy: false,
        message: `Backend health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Personalize content based on user's profile.
   */
  async personalize(data: PersonalizeRequest): Promise<PersonalizeResponse> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add CSRF token for POST request
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }

    try {
      const response = await fetch(`${this.baseUrl}/chapter`, {
        method: 'POST',
        headers,
        credentials: 'include', // Include httpOnly cookies
        body: JSON.stringify({
          content: data.content,
          chapter_id: data.chapter_id,
        }),
      });

      if (!response.ok) {
        // Handle specific HTTP status codes
        if (response.status === 401) {
          throw new Error('Please login to use the personalization service.');
        }

        if (response.status === 403) {
          throw new Error('You do not have permission to use the personalization service.');
        }

        if (response.status === 404) {
          throw new Error('Profile not found. Please complete your profile in settings first.');
        }

        if (response.status === 422) {
          const error = await response.json().catch(() => ({ detail: 'Validation error' }));

          // Extract validation error details
          if (error.detail && Array.isArray(error.detail)) {
            const validationErrors = error.detail.map((err: any) => {
              const field = err.loc ? err.loc.join('.') : 'unknown';
              return `${field}: ${err.msg}`;
            }).join(', ');
            throw new Error(`Validation error: ${validationErrors}`);
          }

          throw new Error('Content is too long or invalid. Please try personalizing a smaller section.');
        }

        if (response.status === 503 || response.status === 502) {
          throw new Error('Personalization service is temporarily unavailable. Please try again later.');
        }

        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        const errorMessage = error.detail || 'Personalization failed';

        // Provide a more user-friendly error message for missing API key
        if (typeof errorMessage === 'string' &&
            (errorMessage.toLowerCase().includes('api key') ||
             errorMessage.toLowerCase().includes('not configured') ||
             errorMessage.toLowerCase().includes('groq') ||
             errorMessage.toLowerCase().includes('gemini'))) {
          throw new Error('Personalization service is not configured. Please contact the administrator to set up the API key.');
        }

        // Handle error objects properly
        if (typeof errorMessage === 'object') {
          throw new Error(JSON.stringify(errorMessage));
        }

        throw new Error(errorMessage);
      }

      return response.json();
    } catch (error) {
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        const healthCheck = await this.checkBackendHealth();
        throw new Error(
          healthCheck.healthy
            ? 'Network error while connecting to personalization service.'
            : `${healthCheck.message} Start the backend with: cd backend && uvicorn src.main:app --reload`
        );
      }

      // Re-throw if it's already our custom error
      throw error;
    }
  }

  /**
   * Get user's profile data for personalization.
   */
  async getUserProfile(): Promise<UserProfileData> {
    const headers: Record<string, string> = {};

    try {
      const response = await fetch(`${this.baseUrl}/profile`, {
        method: 'GET',
        headers,
        credentials: 'include', // Include httpOnly cookies
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Please login to view your profile.');
        }

        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || 'Failed to get user profile');
      }

      return response.json();
    } catch (error) {
      // Default to empty profile on error
      console.error('Error fetching user profile:', error);
      return {
        software_background: [],
        hardware_background: [],
        has_profile: false
      };
    }
  }

  /**
   * Clear personalization cache for the current user.
   */
  async clearCache(): Promise<{ message: string; count: number }> {
    const headers: Record<string, string> = {};

    const csrfToken = getCsrfToken();
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }

    const response = await fetch(`${this.baseUrl}/cache`, {
      method: 'DELETE',
      headers,
      credentials: 'include', // Include httpOnly cookies
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || 'Failed to clear cache');
    }

    return response.json();
  }
}

export const personalizationService = new PersonalizationService();
