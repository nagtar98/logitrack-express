import { afterEach, expect, test, vi } from 'vitest';

import { packageService } from './package.service';

const { supabaseFrom } = vi.hoisted(() => ({
  supabaseFrom: vi.fn(),
}));

vi.mock('../config/supabase', () => ({
  isSupabaseConfigured: true,
  supabase: { from: supabaseFrom },
}));

afterEach(() => {
  supabaseFrom.mockReset();
});

test('returns an empty Supabase result instead of demo seed packages', async () => {
  const order = vi.fn().mockResolvedValue({ data: [], error: null });
  const select = vi.fn().mockReturnValue({ order });
  supabaseFrom.mockReturnValue({ select });

  await expect(packageService.getPackages()).resolves.toEqual([]);
});

test('propagates Supabase read errors instead of showing demo seed packages', async () => {
  const error = new Error('Supabase read denied');
  const order = vi.fn().mockResolvedValue({ data: null, error });
  const select = vi.fn().mockReturnValue({ order });
  supabaseFrom.mockReturnValue({ select });

  await expect(packageService.getPackages()).rejects.toBe(error);
});

test('updates a package from Supabase even if its id is not in the demo seed', async () => {
  const row = {
    id: 'database-package-id',
    tracking_code: 'LTK-7654-ES',
    destination_hub: 'Hub Central Madrid (MAD-01)',
    weight_kg: 4.25,
    priority: 'STANDARD',
    status: 'INSPECTED',
    created_at: '2026-11-30T10:00:00Z',
  };
  const single = vi.fn().mockResolvedValue({ data: row, error: null });
  const select = vi.fn().mockReturnValue({ single });
  const eq = vi.fn().mockReturnValue({ select });
  const update = vi.fn().mockReturnValue({ eq });
  supabaseFrom.mockReturnValue({ update });

  const updated = await packageService.updateStatus('database-package-id', 'INSPECTED');

  expect(supabaseFrom).toHaveBeenCalledWith('warehouse_packages');
  expect(eq).toHaveBeenCalledWith('id', 'database-package-id');
  expect(updated.id).toBe('database-package-id');
  expect(updated.status).toBe('INSPECTED');
});
