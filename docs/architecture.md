# KitchenWiz Architecture & Development Guide

## Tech Stack
- **Mobile Framework**: React Native (via Expo SDK 50)
- **Language**: TypeScript
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Navigation**: Expo Router (File-based routing with deep-link support)
- **AI Engine**: Google GenAI SDK (`@google/genai`) using Gemini 2.5 Flash and Gemini 3 Pro Preview
- **Local Storage**: AsyncStorage for offline-first resilience
- **Imagery**: Dynamic food photography generation via Pollinations AI

## System Architecture

### 1. Frontend Layer (Mobile App)
- **Views**: Screen components located in `app/`.
- **Components**: Reusable UI atoms and organism-level blocks in `components/`.
- **State**: React hooks (`useState`, `useEffect`) combined with custom data persistence logic.

### 2. Service Layer
- **Gemini Service**: Handles complex reasoning tasks.
  - `generateWeeklyMealPlan`: Optimizes food usage over 7 days.
  - `chatWithChef`: Provides a conversational interface with local pantry context.
  - `parseReceiptImage`: Multimodal analysis of grocery receipts.
- **API Wrapper**: Abstracts data fetching between local storage and (optional) backend services.

### 3. Data Model
- **Ingredients**: Core stock objects with expiry metadata.
- **UserProfile**: Stores fitness goals, allergies, and cooking skill levels.
- **MealPlan**: A 7-day structure mapping meal types to Recipe objects.

## AI Implementation Details
We leverage the `@google/genai` library with a system-instruction approach. The "Chef" assistant is initialized with the user's current inventory as context, ensuring that every suggestion is actionable without needing extra hardware.

## Persistence Strategy
The app uses a "Local-First" approach. Data is synchronized to `AsyncStorage` on every mutation using a custom debounced sync hook in `App.tsx`. This ensures that even if the app is closed abruptly, your pantry list is saved.