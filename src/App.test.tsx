import { fireEvent, render, waitFor } from '@testing-library/react';
import React from 'react';
import { afterEach, expect, test } from 'vitest';

import App from './App';
import { WarehouseDashboard } from './pages/WarehouseDashboard';

afterEach(() => {
  window.localStorage.removeItem('logitrack-theme');
  document.documentElement.removeAttribute('data-theme');
});

test('renders without crashing', () => {
  const { baseElement } = render(<App />);
  expect(baseElement).toBeDefined();
});

test('switches to light mode and remembers the preference', async () => {
  window.localStorage.removeItem('logitrack-theme');
  document.documentElement.removeAttribute('data-theme');
  const { container } = render(<WarehouseDashboard />);
  const themeButton = container.querySelector('ion-button[aria-label="Activar modo claro"]');

  expect(themeButton).toBeInTheDocument();
  fireEvent.click(themeButton!);

  await waitFor(() => {
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });
  expect(window.localStorage.getItem('logitrack-theme')).toBe('light');
});
