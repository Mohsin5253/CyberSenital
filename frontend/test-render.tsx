import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import Home from './src/pages/Home';
import { ThemeProvider } from './src/contexts/ThemeContext';

try {
  const html = renderToString(
    <MemoryRouter>
      <ThemeProvider>
        <Home />
      </ThemeProvider>
    </MemoryRouter>
  );
  console.log("SUCCESS!");
} catch (e) {
  console.error("ERROR:");
  console.error(e);
}
