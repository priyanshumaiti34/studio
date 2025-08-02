
# Soumyak's Code Golf AI

Welcome to Soumyak's Code Golf AI, a gamified learning platform built with Next.js and powered by Google's Gemini AI. This application challenges users with various tasks, including code golfing, quizzes, and puzzles, and uses AI to provide dynamic content generation and evaluation.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Core Features](#core-features)
  - [Challenge Structure](#challenge-structure)
  - [AI-Powered Functionality](#ai-powered-functionality)
  - [User Experience](#user-experience)
- [Project Structure](#project-structure)
- [Inner Workings & Architecture](#inner-workings--architecture)
  - [Component Architecture](#component-architecture)
  - [State Management](#state-management)
  - [AI Integration](#ai-integration)
- [How to Clone and Run](#how-to-clone-and-run)
  - [Prerequisites](#prerequisites)
  - [Configuration](#configuration)
  - [Installation & Running](#installation--running)

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (with App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **UI Library:** [React](https://react.dev/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **UI Components:** [ShadCN/UI](https://ui.shadcn.com/)
- **Generative AI:** [Google Gemini](https://ai.google.dev/) via `@google/generative-ai` SDK
- **Mathematical Rendering:** [KaTeX](https://katex.org/) for LaTeX expressions
- **Syntax Highlighting:** `react-syntax-highlighter`

## Core Features

### Challenge Structure

The game is organized into **Sets**, with each set containing 15 unique **Levels** or challenges. This modular structure allows for progressive difficulty and thematic grouping.

- **Diverse Challenge Types:**
  - **Java Coding Challenges:** Users write Java code snippets to solve specific problems.
  - **Multi-Question Quizzes:** 10-question quizzes on various topics (Cricket, Math, Physics).
  - **Puzzles & Riddles:** Logic puzzles, word puzzles, and riddles that test lateral thinking.

### AI-Powered Functionality

The application heavily leverages Google's Gemini models to create a dynamic and interactive experience.

- **AI Code Evaluation:** For Java challenges, the AI acts as an expert programming judge. It analyzes the user's code for correctness, provides a score (0-100), and generates detailed, pedagogical feedback, including actionable hints for incorrect solutions.
- **Dynamic Quiz Generation:** All quiz questions are generated on-the-fly by the AI. This means users get a fresh set of questions each time they play. The AI is prompted to create questions of a specific difficulty and topic, including formatting mathematical and physics expressions in LaTeX.
- **Puzzle & Riddle Generation:** The AI creates unique puzzles and riddles and can also verify a user's answer, providing feedback on whether the solution is correct.
- **Conversational AI Assistant ("Xenia"):** A chatbot powered by Gemini is available to assist users. It understands conversation history to provide contextual help about game rules and programming concepts without giving away solutions.

### User Experience

- **Progress Tracking:** All user progress (completed levels, scores, current set) is saved locally in the browser's `localStorage` via a custom React Context (`ProgressProvider`).
- **Responsive Design:** The UI is fully responsive and works seamlessly on desktop and mobile devices.
- **Light/Dark Mode:** A theme toggle allows users to switch between light and dark modes.
- **Interactive UI:** Built with ShadCN UI components, the interface is modern, accessible, and includes smooth transitions and animations powered by Framer Motion.
- **LaTeX Rendering:** Math and Physics quizzes use KaTeX to beautifully render complex mathematical formulas, improving readability.

## Project Structure

The codebase is organized following Next.js App Router conventions.

```
/
├── src/
│   ├── app/                      # Next.js App Router (Pages, Layouts)
│   │   ├── levels/               # Dynamic routes for challenges
│   │   ├── game-complete/        # Game completion page
│   │   ├── globals.css           # Global styles and Tailwind directives
│   │   └── layout.tsx            # Root layout
│   │   └── page.tsx              # Homepage
│   ├── ai/
│   │   ├── flows/                # AI interaction logic (Server Actions)
│   │   └── config.ts             # Central AI model configuration & API key
│   ├── components/
│   │   ├── game/                 # Core game components (ChallengeClient, QuizUI, etc.)
│   │   ├── layout/               # App layout components (Header, Chatbot, etc.)
│   │   └── ui/                   # ShadCN UI components
│   ├── config/
│   │   └── levels.ts             # Defines the structure of all sets and levels
│   ├── hooks/                    # Custom React hooks (e.g., useToast)
│   ├── lib/                      # Utility functions
│   └── providers/
│       └── progress-provider.tsx # React Context for managing user progress
├── public/                       # Static assets
└── package.json                  # Project dependencies and scripts
```

## Inner Workings & Architecture

### Component Architecture

The application follows a modular component-based architecture.

- **`CodeChallengeClient.tsx` (Controller):** This is a key component that acts as a controller for any given level. It fetches the level's configuration, loads the necessary AI-generated content, manages state, and then renders the appropriate UI component (`CodingChallengeUI` or `QuizPuzzleUI`).
- **`CodingChallengeUI.tsx` (View):** A dedicated component for the Java coding interface, including the code editor and the AI feedback display area.
- **`QuizPuzzleUI.tsx` (View):** A component that handles the UI for both multi-question quizzes (with navigation, per-question submission, and scoring) and puzzles. It contains the `QuizQuestionRenderer` for displaying LaTeX.

### State Management

- **Global State:** The `ProgressProvider` (`src/providers/progress-provider.tsx`) uses React Context and `useState` with `localStorage` to manage and persist the user's progress across all levels and sets.
- **Local State:** Individual components (like `CodeChallengeClient` and `QuizPuzzleUI`) use `useState` to manage local UI state, such as the current quiz question index, user input, and loading status.

### AI Integration

AI integration is handled through **Next.js Server Actions** located in `src/ai/flows/`.

- **Server-Side Logic:** Each flow (e.g., `evaluateCode`, `generateCricketQuiz`) is a server-side function that securely communicates with the Google Gemini API.
- **Structured I/O with Zod:** Each flow uses `zod` to define strict schemas for its input and output. This ensures that the data passed between the client and the AI is well-structured and that the AI's JSON responses are correctly parsed and validated.
- **Seamless Interaction:** From the client's perspective, calling an AI flow is as simple as calling an async TypeScript function. Next.js handles the abstraction of making a secure API request to the server function.

## How to Clone and Run

Follow these steps to get a local copy of the project up and running.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [npm](https://www.npmjs.com/), [yarn](https://yarnpkg.com/), or [pnpm](https://pnpm.io/)

### Configuration

The most critical step is to configure your Google Generative AI API key.

1.  Visit [Google AI Studio](https://aistudio.google.com/app/apikey) to generate an API key.
2.  Open the file `src/ai/config.ts`.
3.  Replace the placeholder `"YOUR_API_KEY_HERE"` with your actual Gemini API key.

    ```typescript
    // src/ai/config.ts
    export const API_KEY = "YOUR_API_KEY_HERE"; // <-- PASTE YOUR KEY HERE
    ```
4.  Ensure the Google Cloud project associated with your API key has billing enabled and the "Generative Language API" is enabled.

### Installation & Running

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/YourUsername/your-repo-name.git
    cd your-repo-name
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

4.  **Open the application:**
    Open [http://localhost:3000](http://localhost:3000) in your browser to see the result. The dev script is configured to be accessible on your local network at `http://YOUR_LOCAL_IP:3000`.

