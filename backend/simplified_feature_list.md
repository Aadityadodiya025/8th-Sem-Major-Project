# Simplified App Feature List

Below is a simplified, column-based breakdown of the features for your note-taking app, designed with your primary audience (school and college students) in mind.

| Category | Feature Name | Description | Recommended Implementation | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **Authentication** | **User Accounts & Login** | Standard signup/login system with profile pages tracking a student's learning stats. | NextAuth.js or Supabase Auth (JWT) | High (Core) |
| **Authentication** | **Offline Support** | App caches notes so students can read/write without internet (syncs later). | Supabase + PWA Service Workers | Mod |
| **Core Notes** | **Rich Text Editor** | Notion-style editing with /slash commands, bullet points, and markdown support. | TipTap / ProseMirror | High (Core) |
| **Core Notes** | **File Uploads** | Students upload PDF/Word lecture notes & system converts them to editable text. | `pdf-parse` / `mammoth` | High (Core) |
| **Core Notes** | **Bi-Directional Linking** | Let students link notes manually using `[[Topic]]` syntax. | custom TipTap extension | High (Core) |
| **AI Layer** | **Auto-Summarize** | One-click button to condense long lecture notes into short bullet points. | Vercel AI SDK + OpenAI / Groq | High (Core) |
| **AI Layer** | **"Ask Your Vault" (RAG)** | A chat window where a student asks questions and the AI answers using *only* their notes. | LangChain + Vector DB | Mod |
| **AI Layer** | **Concept Extraction** | AI reads the note and automatically tags it with the main topics covered. | Standard LLM JSON prompt | High (Core) |
| **Graph Engine** | **Smart Concept Linking** | System detects notes with similar concepts automatically, even without exact keywords. | Supabase pgvector (Embeddings) | High (Core) |
| **Graph Engine** | **Knowledge Graph UI** | A visual map connecting related concepts (2D or 3D). Notes act as nodes. | `react-force-graph` | High (Core) |
| **Graph Engine** | **"Concept Debt" Tracker** | Alerts students when two notes share ideas but aren't explicitly linked, encouraging review. | Database flag logic | Mod |
| **Study Tools** | **Auto-Flashcards** | AI scans uploaded notes and automatically generates simple Question/Answer cards. | Standard LLM JSON prompt | Mod |
| **Study Tools** | **Spaced Repetition** | Adaptive system scheduling reviews (like Anki) based on how well the student knew it. | Open-source SM-2 Algorithm | Mod |
| **Study Tools** | **Study Analytics** | Dashboard showcasing weak topics, retention over time, and accuracy on quizzes. | React Recharts / Chart.js | Low |
