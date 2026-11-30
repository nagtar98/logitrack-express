import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { afterEach, expect, test, vi } from 'vitest';

import App from './App';
import { packageService } from './services/package.service';
import type { WarehousePackage } from './models/package.model';
import { WarehouseDashboard } from './pages/WarehouseDashboard';

afterEach(() => {
  vi.restoreAllMocks();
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

test('shows swipe guidance and lets list items be removed', async () => {
  const warehousePackage: WarehousePackage = {
    id: 'package-1',
    trackingCode: 'LTK-1234-ES',
    destinationHub: 'Hub Central Madrid (MAD-01)',
    weightKg: 4.25,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-30T10:00:00Z')
  };
  vi.spyOn(packageService, 'getPackages').mockResolvedValue([warehousePackage]);
  const deletePackage = vi.spyOn(packageService, 'deletePackage').mockResolvedValue(true);

  const { container } = render(<WarehouseDashboard />);
  await screen.findByText(warehousePackage.trackingCode);

  const listModeButton = container.querySelector(
    'ion-button[aria-label="Cambiar a vista de lista deslizante"]'
  );
  expect(listModeButton).toBeInTheDocument();
  fireEvent.click(listModeButton!);

  expect(await screen.findByText(/Desliza cada paquete hacia la izquierda/)).toBeInTheDocument();
  expect(
    container.querySelector(
      `ion-item-option[aria-label="Retirar paquete ${warehousePackage.trackingCode} de la cinta"]`
    )
  ).toBeInTheDocument();

  fireEvent.click(
    container.querySelector(
      `ion-item-option[aria-label="Retirar paquete ${warehousePackage.trackingCode} de la cinta"]`
    )!
  );

  await waitFor(() => expect(deletePackage).toHaveBeenCalledWith(warehousePackage.id));
  await waitFor(() => expect(container.querySelector('.sliding-item')).not.toBeInTheDocument());
});
