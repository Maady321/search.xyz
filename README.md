# 🌑 AuraSearch.xyz - AI-Powered Intelligence Explorer

**AuraSearch.xyz** is a next-generation search engine platform that transcends standard results. Built with a high-end, futuristic **Modern Professional** aesthetic (think *Perplexity* and *Search.xyz*), it integrates real-time web indexing with generative AI to synthesize intelligence from the digital abyss.

---

## 🚀 Key Features

*   **Intelligence Synthesis (Gemini AI):** Every search triggers a parallel AI agent that analyzes the results and provides a consolidated "Aura Intelligence Overview" with actionable search suggestions.
*   **Monochromatic Maps Explorer (Leaflet.js):** A custom-designed, decentralized mapping experience. Interactive markers and "Fly-to" navigation for local businesses and GPS-indexed locations.
*   **Media Hub (Visuals & Cinematics):** High-speed image and video searching with clean, minimized bento-grid layouts.
*   **Knowledge Cards:** Side-car topic context that populates dynamically like a professional research terminal.
*   **Aurora Dark Mode:** A premium user interface using the `Outfit` and `Inter` typography systems, featuring radial "aurora" background glows and frosted-glass components.

---

## 🛠️ Technology Stack

*   **Backend:** Ruby (WEBrick & Net/HTTP)
*   **Intelligence Proxy:** SerpAPI (Google, Google Maps, Google Images)
*   **Generative Engine:** Google Gemini 2.5 Flash API
*   **Frontend:** Vanilla JS (ES6+), HTML5, CSS3 (Modern Flex/Grid)
*   **Mapping UI:** Leaflet.js

---

## 🌲 Project Architecture

```mermaid
graph TD
    User([User Client]) <--> UI[Search.xyz Frontend]
    UI <--> Backend[Ruby Proxy Server]
    Backend <--> SerpAPI[(SerpAPI: Google Index)]
    Backend <--> Gemini[(Gemini 2.5: AI Synthesis)]
    UI <--> Leaflet[Leaflet: Monochromatic Maps]
```

---

## ⚙️ Installation & Setup

### 1. Prerequisite
Ensure you have **Ruby** installed on your system. No external gems are required for the base server (zero-dependency manual environment loader).

### 2. Configure Environment
Clone the repository and create your `.env` file from the example:

```bash
cp .env.example .env
```

### 3. Add API Keys
Open `.env` and insert your credentials:
*   [Get SerpAPI Key](https://serpapi.com/)
*   [Get Google AI Studio Gemini Key](https://aistudio.google.com/)

```env
SERPAPI_KEY=your_key_here
GEMINI_API_KEY=your_key_here
PORT=8080
```

### 4. Boot the Engines
Start the backend server:

```bash
ruby backend.rb
```

Open your browser and navigate to the frontend folder (typically served via Live Server on `http://127.0.0.1:5500/frontend/index.html`).

---

## 📂 Project Structure

```text
mini-search-engine/
├── .env                # Private API Keys (Git ignored)
├── .env.example        # Env template for contributors
├── .gitignore          # Git exclusion rules
├── backend.rb          # Ruby Proxy & AI Connector
├── frontend/
│   ├── index.html      # Main Application Entry
│   ├── styles.css      # Aura Design System
│   └── app.js          # Intelligence & UI Logic
└── README.md           # Documentation
```

---

## 📜 License
This project is for educational and portfolio purposes only. Search results are provided via SerpAPI and generative summaries via Google Gemini.

Designed with ❤️ for High-End Portfolio Presentation. 🌑✨
