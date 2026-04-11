// Relative URL — Next.js proxies /api/* → http://127.0.0.1:8000/api/* (see next.config.ts)
// This eliminates ALL browser CORS issues regardless of which port Next.js runs on.
export const API_BASE_URL = '/api/v1';

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_BASE_URL}/auth/login`,
    SIGNUP: `${API_BASE_URL}/auth/signup`,
    ME: `${API_BASE_URL}/auth/me`,
  },
  NOTES: {
    ANALYZE: `${API_BASE_URL}/note/analyze`,
    UPLOAD: `${API_BASE_URL}/note/upload`,
    LIST: `${API_BASE_URL}/note`,
    ENHANCE: `${API_BASE_URL}/note/enhance`,
    SUMMARIZE: `${API_BASE_URL}/note/summarize`,
    QUESTIONS: `${API_BASE_URL}/note/questions`,
    EXPLAIN: `${API_BASE_URL}/note/explain`,
  },
  VAULT: {
    QUERY: `${API_BASE_URL}/vault/query`,
  },
  FLASHCARDS: {
    DUE: `${API_BASE_URL}/flashcards/due`,
    REVIEW: `${API_BASE_URL}/flashcards/review`,
  },
  GRAPH: {
    FULL: `${API_BASE_URL}/graph/full`,
  },
};
