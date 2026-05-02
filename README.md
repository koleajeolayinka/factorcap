# 🧢 Fact or Cap: AI Speed Edition

Welcome to the Build with AI 2026 workshop repository! This project is a fast, multiplayer trivia game we built to show how quickly you can create smart apps using Google's tools.

## 🏗️ Architecture & Tech Stack

This application utilizes a modern, serverless hybrid architecture:

* **Frontend UI:** Built with Next.js (App Router), React, TypeScript, and Tailwind CSS. The design follows Corporate Modernism principles for a clean, high-contrast, and fast user experience.
* **The AI Engine (Gemini API):** Dynamically generates "Fact" or "Cap" statements based on player-selected topics using the `gemini-1.5-flash` model.
* **Multiplayer Engine (Firebase WebSockets):** Handles ultra-low latency game state synchronization between the Host and the Guests in real-time.
* **Admin Backoffice (Google Sheets + Apps Script):** Acts as our visual database to log global high scores and track active rooms during the live presentation.

## 🌊 The Application Flow

Understanding how data moves through the app during the workshop:

### Phase 1: The Lobby & Setup

* **Single Player:** A user selects a topic. The app immediately calls the Gemini API to generate trivia questions and starts the game.
* **Multiplayer:** 
  * The Host selects a topic and creates a RoomCode, opening a Firebase WebSocket channel.
  * Guests enter the RoomCode to join the live room.
  * *Note: The Host clicks "Start", triggering a single call to the Gemini API so all connected players receive the exact same synchronized questions.*

### Phase 2: The Prompt Activity (Gemini API)

When the game initializes, the Next.js frontend sends a POST request to our internal API route (`/api/generate`).

The core system prompt looks like this:
> "Generate 5 trivia statements about [Topic]. Make some true (Facts) and some false (Caps). Return ONLY a JSON array."

### Phase 3: Live Gameplay

* The UI displays the AI-generated question alongside a synchronized progress timer.
* As players click the giant "FACT" or "CAP" buttons, their local score updates based on speed.
* In Multiplayer mode, scores are broadcasted via Firebase to update the Live Leaderboard on everyone's screen instantly.

### Phase 4: Data Logging & The Backoffice

When the game concludes, the Next.js app sends a POST request to our Google Apps Script endpoint. This script writes the final scores directly into our Google Sheet, populating our live event dashboard for the audience to see!

## 🚀 How to Run Locally

If you want to spin this up on your own machine, follow these steps:

1. Clone this repository and navigate into the project folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Environment Variables: Create a `.env.local` file in the root directory and add your API Keys:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   NEXT_PUBLIC_FIREBASE_CONFIG="your_firebase_config_json_here"
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Play: Open http://localhost:3000 in your browser.