/**
 * @file main.tsx
 * @description The main entry point for the React application. It initializes the React root and renders the main App component within a StrictMode wrapper.
 */

// We import React tools needed to start the app.
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';

// We import our main 'App' component, which contains everything else.
import App from './App.tsx';

// We import our global styles (Tailwind CSS).
import './index.css';

// 1. Find the empty <div> with the id "root" in our index.html file.
// 2. Tell React to take control of that <div> using createRoot().
// 3. Render (draw) our <App /> component inside that <div>.
createRoot(document.getElementById('root')!).render(
  // StrictMode is a tool that helps us find potential problems in our code.
  // It doesn't show anything on the screen, but it runs extra checks behind the scenes.
  <StrictMode>
    <App />
  </StrictMode>,
);
