/**
 * Chat API service for communicating with the RAG backend.
 */

// Get API URL from window object (set by Docusaurus) or use default
const API_BASE_URL = (typeof window !== 'undefined' && (window as any).API_URL)
  ? (window as any).API_URL
  : 'http://localhost:8000';

export interface Citation {
  source: string;
  module: string;
  chapter: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}

export interface ChatQueryRequest {
  question: string;
  conversation_id?: string;
}

export interface ChatQueryResponse {
  answer: string;
  citations: Citation[];
  conversation_id?: string;
  context_used: number;
  model: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
}

export interface ConversationDetail {
  id: string;
  user_id: string;
  title: string;
  messages: ChatMessage[];
  created_at: string;
  updated_at: string;
}

class ChatApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = `${API_BASE_URL}/api/v1/chat`;
  }

  /**
   * Send a one-off query to the RAG chatbot.
   */
  async query(question: string): Promise<ChatQueryResponse> {
    const response = await fetch(`${this.baseUrl}/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || 'Failed to get response');
    }

    return response.json();
  }

  /**
   * Create a new conversation.
   */
  async createConversation(title?: string): Promise<Conversation> {
    const response = await fetch(`${this.baseUrl}/conversations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title }),
    });

    if (!response.ok) {
      throw new Error('Failed to create conversation');
    }

    return response.json();
  }

  /**
   * List all conversations.
   */
  async listConversations(skip = 0, limit = 20): Promise<Conversation[]> {
    const response = await fetch(
      `${this.baseUrl}/conversations?skip=${skip}&limit=${limit}`
    );

    if (!response.ok) {
      throw new Error('Failed to list conversations');
    }

    return response.json();
  }

  /**
   * Get conversation details with messages.
   */
  async getConversation(conversationId: string): Promise<ConversationDetail> {
    const response = await fetch(`${this.baseUrl}/conversations/${conversationId}`);

    if (!response.ok) {
      throw new Error('Failed to get conversation');
    }

    return response.json();
  }

  /**
   * Check if the chat service is healthy.
   */
  async healthCheck(): Promise<{ status: string; service: string }> {
    const response = await fetch(`${this.baseUrl}/health`);

    if (!response.ok) {
      throw new Error('Chat service is unavailable');
    }

    return response.json();
  }
}

export const chatApi = new ChatApiService();
