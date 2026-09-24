# PenPal.ai

PenPal.ai is a premium multi-agent AI writing assistant designed to help you craft the perfect professional or personal letters. It leverages the power of Google's Gemini AI to generate, refine, and polish your correspondence using a virtual team of specialized AI agents.

## Features

- **Multi-Agent AI Team**: A virtual team of specialized agents (e.g., Project Coordinator, Content Architect, Voice & Tone Stylist) work together to craft your letter.
- **Customizable Writers Room**: Edit the roles and names of your AI agents, and provide custom system instructions to guide their behavior.
- **Interactive Workspace**: A clean, distraction-free environment to review, edit, and refine the generated letters.
- **Quick Refinements**: Easily shorten, expand, or adjust the tone (more formal, more friendly) of your letter with a single click.
- **Export Options**: Copy to clipboard, export as PDF, or open directly in your default email client.
- **History Tracking**: Automatically saves your recently generated drafts so you never lose your work.

## Project Structure

- `src/main.tsx`: The main entry point for the React application.
- `src/App.tsx`: The core application component that manages state and orchestrates the UI.
- `src/types.ts`: TypeScript interfaces and types used throughout the application.
- `src/components/Sidebar.tsx`: The left panel for inputting letter details and selecting examples.
- `src/components/Workspace.tsx`: The main editing area for reviewing and refining the generated letter.
- `src/components/AITeamPanel.tsx`: A sliding panel that displays the status of the AI agents during generation.
- `src/components/WritersRoomModal.tsx`: A modal for customizing the AI team and system instructions.
- `src/lib/agents.ts`: Contains the default list of AI agents and their roles.
- `src/lib/gemini.ts`: Handles the interaction with the Google Gemini AI API.

## Getting Started

1. Ensure you have your `GEMINI_API_KEY` set in your environment variables.
2. Install dependencies using `npm install`.
3. Start the development server using `npm run dev`.

## Technologies Used

- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React (Icons)
- Google Gen AI SDK
