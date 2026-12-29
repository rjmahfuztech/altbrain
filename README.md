# AltBrain

**Your Alternative Mind** — A modern, ChatGPT-style AI chat web application built with React, Vite, Tailwind CSS, Firebase, and the Google Gemini API.

AltBrain lets visitors start chatting immediately in **Guest Mode** without creating an account, or sign in with Email/Password or Google OAuth to sync conversations, custom AI instructions, and preferences across sessions in Cloud Firestore.

---

## ✨ Key Features

- **Instant Guest Mode**
  - Start chatting immediately without signing up.
  - Conversations stay in-memory for privacy; clicking **New Chat** while messages exist shows a warning modal (`GuestClearWarningModal`) offering to log in to save the chat or clear and start fresh.
- **Authentication & Cloud Sync**
  - Email/Password registration & login plus Google OAuth (`Firebase Authentication`).
  - Real-time conversation and message persistence in `Cloud Firestore` (`users/{uid}/conversations/{chatId}/messages`).
- **Google Gemini Streaming & Auto-Fallback**
  - Real-time Server-Sent Events (SSE) token streaming with stop-generation and regenerate-last-response controls.
  - Built-in model selector supporting **Gemini 2.5 Flash** (`gemini-2.5-flash`) and **Gemini 1.5 Flash** (`gemini-1.5-flash`).
  - Automatic fallback to the next available model when a `429` rate-limit response is encountered.
- **Personalized AI Instructions (System Prompt)**
  - Customize how the AI responds via **Customize AI** (`SystemPromptModal`) with 6 built-in presets (*Coding Assistant*, *Concise Responder*, *Reply in Bangla*, *Friendly Tutor*, *Creative Writer*, *Professional Tone*) or your own instructions, persisted to `localStorage` and Firestore.
- **Rich Markdown & Code Highlighting**
  - Renders GitHub Flavored Markdown (`remark-gfm`) with syntax-highlighted code blocks (`rehype-highlight`) and one-click copy support.
- **Full Light & Dark Themes**
  - Seamless Light and Dark mode switching across the entire interface (sidebars, chat area, modals, and admin dashboard).
- **Conversation Management**
  - Search conversations in real time, group history by date, create/delete individual chats, or clear all chats with confirmation dialogs.
- **Admin Dashboard**
  - Role-gated admin view (`AdminPage`) showing total registered users and total chats, with controls to inspect users, clear a user's chat history, or delete user records.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 3, Framer Motion, Lucide React |
| **AI Integration** | Google Gemini API (`generativelanguage.googleapis.com/v1beta`) |
| **Backend / Auth / DB** | Firebase Authentication (Email/Password & Google), Cloud Firestore |
| **Markdown & Utilities** | `react-markdown`, `remark-gfm`, `rehype-highlight`, `date-fns` |
| **Tooling** | PostCSS, Autoprefixer, Oxlint |

---

## 📁 Project Structure

```text
altbrain/
├── public/
├── src/
│   ├── components/
│   │   ├── auth/            # GoogleButton, LoginForm, RegisterForm
│   │   ├── chat/            # ChatArea, ChatHeader, CodeBlock, MessageBubble, MessageList, TypingIndicator, WelcomeScreen
│   │   ├── input/           # MessageInput (with embedded model picker)
│   │   ├── layout/          # AppShell
│   │   ├── modals/          # ApiKeyModal, ConfirmModal, GuestClearWarningModal, SettingsModal, SystemPromptModal
│   │   └── sidebar/         # Sidebar, GuestSidebar, SidebarHeader, SidebarFooter, SearchBar, ConversationList, ConversationItem
│   ├── context/             # AuthContext, ChatContext, ThemeContext, ToastContext
│   ├── hooks/               # useAutoScroll, useFirestoreChats, useGemini
│   ├── pages/               # AuthPage, AdminPage
│   ├── utils/               # gemini.js (streaming & fallback), helpers.js
│   ├── App.jsx              # Root router & state orchestration
│   ├── firebase.js          # Firebase app, Auth, and Firestore initialization
│   ├── index.css            # Global styles, theme variables, markdown styles
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 🚀 Setup Guide

### 1. Prerequisites

- **Node.js** `v18+` and **npm**
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/)
- A **Firebase Project** from the [Firebase Console](https://console.firebase.google.com/) with:
  - **Authentication** enabled (*Email/Password* and *Google* sign-in providers)
  - **Cloud Firestore** database created

### 2. Clone & Install Dependencies

```bash
git clone https://github.com/rjmahfuztech/altbrain.git
cd altbrain
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root (`altbrain/.env`) and add your Gemini and Firebase credentials:

```env
# Google Gemini API Key (optional if users provide their own key in Settings)
VITE_GEMINI_API_KEY=your_gemini_api_key

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

> **Note:** Users can also enter or override their Gemini API key directly inside the app via the **Settings** modal (`localStorage` key: `altbrain_api_key`).

### 4. Firebase Firestore Data Model

AltBrain stores authenticated user data under the following Firestore hierarchy:

- `users/{userId}` — user profile metadata and `systemPrompt`
- `users/{userId}/conversations/{conversationId}` — chat title and timestamps
- `users/{userId}/conversations/{conversationId}/messages/{messageId}` — individual `user` and `model` messages

Ensure your Firestore Security Rules allow authenticated users to read and write their own `users/{userId}` document and subcollections (and grant read/write access to your designated admin account if using `AdminPage`).

### 5. Run the Development Server

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server with HMR |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs `oxlint` across the codebase |

---

## 📄 License

This project is private (`"private": true` in `package.json`). Add a license file if you plan to distribute it publicly.
