export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  toolsInvoked?: string[];
  imageUrl?: string;
  timestamp: number;
}

export interface AgentAskRequest {
  session_id: string;
  query: string;
  history?: Array<{ role: string; content: string }>;
}

export interface AgentAskResponse {
  answer: string;
  session_id?: string;
  agent_invoked_tools?: string[];
}

export interface ImageAnalysisResponse {
  analysis: string;
  model: string;
}

export interface AIHealthResponse {
  status: string;
  architecture?: string;
  chat_model?: string;
  embedding_model?: string;
  indexed_documents?: number;
  active_conversations?: number;
}

const AI_BASE_URL =
  process.env.NEXT_PUBLIC_AI_API_URL || "http://localhost:8000";

export const aiService = {
  /**
   * Health check for local FastAPI Cortex-AI engine
   */
  async checkHealth(): Promise<AIHealthResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    try {
      const res = await fetch(`${AI_BASE_URL}/health`, {
        method: "GET",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`Health check failed with status: ${res.status}`);
      }

      return (await res.json()) as AIHealthResponse;
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      throw err;
    }
  },

  /**
   * Multi-turn autonomous agent Q&A with tool retrieval & citation
   */
  async agentAsk(
    query: string,
    history: Array<{ role: string; content: string }>,
    sessionId: string
  ): Promise<AgentAskResponse> {
    const cleanSessionId = sessionId.replace(/[^a-zA-Z0-9_-]/g, "_");

    const payload: AgentAskRequest = {
      session_id: cleanSessionId,
      query: query.trim(),
      history,
    };

    const res = await fetch(`${AI_BASE_URL}/api/v1/ai/agent-ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let detail = `Agent request failed with status: ${res.status}`;
      try {
        const errorData = await res.json();
        if (errorData.detail) {
          detail = String(errorData.detail);
        }
      } catch {
        // Fallback
      }
      throw new Error(detail);
    }

    return (await res.json()) as AgentAskResponse;
  },

  /**
   * Multimodal vision analysis for code screenshots, errors, and traces
   */
  async analyzeImage(
    file: File,
    prompt: string = "Analyze this image or error screenshot and provide the root cause and fix."
  ): Promise<ImageAnalysisResponse> {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("prompt", prompt);

    const res = await fetch(`${AI_BASE_URL}/api/v1/ai/analyze-image`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      let detail = `Image analysis failed with status: ${res.status}`;
      try {
        const errorData = await res.json();
        if (errorData.detail) {
          detail = String(errorData.detail);
        }
      } catch {
        // Fallback
      }
      throw new Error(detail);
    }

    return (await res.json()) as ImageAnalysisResponse;
  },

  /**
   * Reset/clear conversation history for session
   */
  async clearConversation(sessionId: string): Promise<void> {
    const cleanSessionId = sessionId.replace(/[^a-zA-Z0-9_-]/g, "_");
    try {
      await fetch(`${AI_BASE_URL}/api/v1/ai/conversations/${cleanSessionId}`, {
        method: "DELETE",
      });
    } catch {
      // Best effort cleanup
    }
  },
};

export default aiService;
