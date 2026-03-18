# Technical Architecture & Implementation Details

This document provides a deep technical breakdown of the **MedPlantAI** system.

## 1. System Architecture

The application follows a **Hybrid Desktop Architecture**:

```mermaid
graph TD
    User[User Interaction] --> ReactUI[React Frontend (Vite)]
    ReactUI --> |Vision Request| GenAIService[Gemini AI Service]
    GenAIService --> |API Call| GoogleCloud[Google Gemini API]
    GoogleCloud --> |JSON Response| GenAIService
    GenAIService --> |Parsed Data| ReactUI
    ReactUI --> |Persist| LocalStorage[Browser LocalStorage]
    Electron[Electron Main Process] --> |Window Mgmt| ReactUI
```

- **Renderer Process**: The UI is a Single Page Application (SPA) built with React.
- **Main Process**: Electron handles the OS-level window management.
- **Communication**: The app currently uses a decoupled approach where the Renderer handles network requests directly to minimize IPC overhead for this specific use case.

## 2. AI & Machine Learning Components

### Model Configuration
- **Model**: `gemini-3-flash-preview`
- **Reasoning**: Chosen for its multimodal capabilities (Vision + Text) and low latency compared to the Pro variant, essential for a responsive desktop app.

### Vision Pipeline (`identifyPlant`)
1.  **Input**: Base64 encoded JPEG image.
2.  **Prompt Engineering**: A structured System Instruction is injected to enforce:
    - **Differentiation**: Distinguish between botanical specimens and human skin lesions.
    - **Output Enforcement**: Strict JSON schema validation.
    - **Role**: "Biomedical Smart System".
3.  **Schema**: `PlantIdentificationResult` (defined in `types.ts`).

### Clinical Logic
The AI is prompted to populate specific fields for safety:
- `clinicalSafety`: Toxicity levels and drug interactions.
- `molecularProfile`: Breakdown of chemical compounds.
- `clinicalIndications`: Physiological processes involved.

## 3. Data Dictionary & Schema

The application uses a schema-less local document store via `localStorage`.

### Plant Identification Object
```typescript
interface PlantIdentificationResult {
  scientificName: string;      // Latin Binomial
  persianName: string;         // Localized Name
  confidence: number;          // 0.0 to 1.0
  analysisType: 'botanical' | 'clinical_diagnosis';
  
  // Phytochemistry
  molecularProfile: {
    alkaloids: string[];
    flavonoids: string[];
    // ...
  };

  // Safety Protocol
  clinicalSafety: {
    toxicityLevel: 'Low' | 'Moderate' | 'High' | 'Toxic';
    contraindications: string[];
    // ...
  };
}
```

## 4. Security & Privacy

### API Key Management
- **Development**: Loaded from `.env.local` via Vite's `define` plugin.
- **Production**: The key is embedded in the build. *Note: For commercial distribution, a proxy server is recommended to hide the key, rather than direct client-side calls.*

### Data Privacy
- **Local-First**: All history and analysis data are stored in the user's local file system (via LocalStorage) inside the Electron sandbox. No user data is sent to any 3rd party server other than the image sent to Google for transient analysis.

## 5. User Interface (UI/UX)

- **Framework**: TailwindCSS for utility-first styling.
- **Design System**: 
  - **Color Palette**: Institutional Emerald (`emerald-800`) for trust/medical feel, combined with Slate grays.
  - **Typography**: `Vazirmatn` for optimized Persian language legibility.
- **Responsiveness**: The grid system adapts from Desktop (Electron) to potentially Mobile views, allowing for future porting to Capacitor/Cordova.

## 6. Testing & Quality Assurance

### Manual Test Cases
1.  **Happy Path**: Upload clear plant image -> Verify JSON parsing -> Check UI rendering.
2.  **Edge Case**: Upload non-plant image -> Verify AI rejection/classification.
3.  **Safety Case**: Upload known toxic plant (e.g., Oleander) -> Verify "High Toxicity" warning appears.
4.  **Network Failure**: Disconnect Wi-Fi -> Submit request -> Verify Error Boundary handling.

## 7. Future Roadmap

1.  **Offline Model**: Integrate TensorFlow.js for basic offline classification when internet is unavailable.
2.  **Cloud Sync**: Optional Firebase integration to sync history across devices.
3.  **PDF Generation**: Native PDF export for clinical reports using `react-pdf`.
