# MedPlantAI | سامانه پایش و تحلیل گیاهان دارویی

**MedPlantAI** is an advanced desktop application designed for the identification, analysis, and therapeutic evaluation of medicinal plants. Powered by **Google Gemini 3 Preview**, it combines computer vision with expert-level botanical and dermatological knowledge to provide detailed reports for researchers and medical professionals.

## 📋 Project Overview

### Purpose
To bridge the gap between traditional herbal medicine and modern AI analysis. The system provides real-time identification of plant species, analyzes their molecular profile (alkaloids, flavonoids), and screens for clinical safety (toxicity, drug interactions).

### Target Users
- **Botanists & Researchers**: For rapid taxonomy and phytochemical profiling.
- **Medical Practitioners**: For checking contraindications and therapeutic uses.
- **Herbal Medicine Students**: As an educational assistant.

## 🛠 Tech Stack

- **Core**: React 19, TypeScript
- **Build Tool**: Vite 5
- **Desktop Runtime**: Electron 32
- **Styling**: TailwindCSS
- **AI Engine**: Google GenAI SDK (`gemini-3-flash-preview`)
- **Icons**: Lucide React
- **Typography**: Vazirmatn (Persian UI)

## 🚀 Installation & Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **API Key**: A valid Google Gemini API Key.

### Step-by-Step Guide

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-org/medplant-ai.git
    cd medplant-ai
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment**
    Create a `.env.local` file in the root directory:
    ```env
    GEMINI_API_KEY=your_actual_google_gemini_api_key
    ```

4.  **Run in Development Mode**
    This runs React in HMR mode and launches the Electron wrapper.
    ```bash
    npm run electron:dev
    ```

## 📦 Building for Production

To create a distributable desktop application (exe/dmg/deb):

1.  **Compile TypeScript & Vite**
    ```bash
    npm run build
    ```
    This generates the static assets in the `dist/` folder.

2.  **Package with Electron**
    (Ensure you have `electron-builder` or similar configured, or run the production start)
    ```bash
    npm run electron
    ```

## 🌟 Core Features

1.  **AI Plant Identification**: 
    - Analyzes images to distinguish between plants and dermatological lesions.
    - Returns structured JSON data including scientific names, medicinal properties, and toxicity warnings.

2.  **Molecular Profiling**:
    - Identifies key metabolites (Alkaloids, Flavonoids, Terpenoids).
    - Explains the physiological effects of these compounds.

3.  **Clinical Safety Checks**:
    - Automatic screening for toxicity levels.
    - "Toxic Look-alike" warnings for dangerous impostor plants.

4.  **Expert Chatbot**:
    - A context-aware chat interface (`ChatPage`) for follow-up questions regarding phytotherapy.

5.  **Offline History**:
    - Stores analysis reports locally using `localStorage` for privacy and offline access.

## 📂 Project Structure

```
medplant-ai/
├── electron/          # Electron main process files
│   └── main.js        # Window creation and lifecycle
├── src/               # (Mapped to root in this setup)
│   ├── pages/         # Main Views: Home, Identify, Chat, History
│   ├── services/      # API integrations (geminiService.ts)
│   ├── types/         # TypeScript interfaces
│   ├── App.tsx        # Main Router and Layout
│   └── index.tsx      # Entry point
├── index.html         # HTML entry
└── package.json       # Dependencies and scripts
```

## 🤝 Contributing

Please read `ARCHITECTURE.md` for a deep dive into the data flow and AI model configurations before submitting PRs.
