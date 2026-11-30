import { supabase, isSupabaseConfigured } from '../config/supabase';
import type { WarehouseMetrics, WarehousePackage, PackageStatus } from '../models/package.model';

// Datos semilla solo para desarrollo local cuando Supabase no está configurado.
const INITIAL_PACKAGES_SEED: WarehousePackage[] = [
  {
    id: 'a1b2c3d4-1111-4444-8888-000000000001',
    trackingCode: 'LTK-1042-ES',
    destinationHub: 'Hub Central Madrid (MAD-01)',
    weightKg: 4.25,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T08:30:00Z'),
  },
  {
    id: 'a1b2c3d4-2222-4444-8888-000000000002',
    trackingCode: 'LTK-2089-ES',
    destinationHub: 'Hub Logístico Barcelona (BCN-02)',
    weightKg: 12.8,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T09:15:00Z'),
  },
  {
    id: 'a1b2c3d4-3333-4444-8888-000000000003',
    trackingCode: 'LTK-3105-ES',
    destinationHub: 'Terminal Carga Valencia (VLC-01)',
    weightKg: 1.5,
    priority: 'LOW',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-26T07:45:00Z'),
  },
  {
    id: 'a1b2c3d4-4444-4444-8888-000000000004',
    trackingCode: 'LTK-4412-ES',
    destinationHub: 'Centro Distribución Sevilla (SVQ-03)',
    weightKg: 8.1,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T10:00:00Z'),
  },
  {
    id: 'a1b2c3d4-5555-4444-8888-000000000005',
    trackingCode: 'LTK-5520-ES',
    destinationHub: 'Hub Norte Bilbao (BIO-01)',
    weightKg: 15.3,
    priority: 'CRITICAL',
    status: 'REJECTED',
    timestamp: new Date('2026-11-26T06:50:00Z'),
  },
  {
    id: 'a1b2c3d4-6666-4444-8888-000000000006',
    trackingCode: 'LTK-6671-ES',
    destinationHub: 'Plataforma Zaragoza (ZAZ-02)',
    weightKg: 3.4,
    priority: 'LOW',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T10:30:00Z'),
  },
  {
    id: 'a1b2c3d4-7777-4444-8888-000000000007',
    trackingCode: 'LTK-7814-ES',
    destinationHub: 'Hub Central Madrid (MAD-01)',
    weightKg: 22.0,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T11:10:00Z'),
  },
  {
    id: 'a1b2c3d4-8888-4444-8888-000000000008',
    trackingCode: 'LTK-8930-ES',
    destinationHub: 'Terminal Carga Málaga (AGP-01)',
    weightKg: 6.75,
    priority: 'STANDARD',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-26T08:05:00Z'),
  },
];

interface SupabasePackageRow {
  id: string;
  tracking_code: string;
  destination_hub: string;
  weight_kg: number | string;
  priority: WarehousePackage['priority'];
  status: WarehousePackage['status'];
  created_at: string | null;
}

const mapSupabasePackage = (row: SupabasePackageRow): WarehousePackage => ({
  id: row.id,
  trackingCode: row.tracking_code,
  destinationHub: row.destination_hub,
  weightKg: Number(row.weight_kg),
  priority: row.priority,
  status: row.status,
  timestamp: new Date(row.created_at ?? Date.now()),
});

class PackageService {
  private inMemoryPackages: WarehousePackage[] = [...INITIAL_PACKAGES_SEED];

  private getSupabaseClient() {
    if (isSupabaseConfigured && supabase) {
      return supabase;
    }

    if (!isSupabaseConfigured && import.meta.env.DEV) {
      return null;
    }

    throw new Error('Supabase no está configurado para este entorno.');
  }

  async getPackages(): Promise<WarehousePackage[]> {
    const client = this.getSupabaseClient();
    if (!client) {
      return [...this.inMemoryPackages];
    }

    const { data, error } = await client
      .from('warehouse_packages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return (data ?? []).map(mapSupabasePackage);
  }

  async updateStatus(id: string, newStatus: PackageStatus): Promise<WarehousePackage> {
    const client = this.getSupabaseClient();
    if (client) {
      const { data, error } = await client
        .from('warehouse_packages')
        .update({ status: newStatus })
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return mapSupabasePackage(data);
    }

    const pkgIndex = this.inMemoryPackages.findIndex((p) => p.id === id);
    if (pkgIndex === -1) {
      throw new Error(`Paquete con ID ${id} no encontrado`);
    }

    const updatedPackage: WarehousePackage = {
      ...this.inMemoryPackages[pkgIndex],
      status: newStatus,
      timestamp: new Date(),
    };

    this.inMemoryPackages = [
      ...this.inMemoryPackages.slice(0, pkgIndex),
      updatedPackage,
      ...this.inMemoryPackages.slice(pkgIndex + 1),
    ];

    return updatedPackage;
  }

  async createPackage(newPkgData: Omit<WarehousePackage, 'id' | 'timestamp'>): Promise<WarehousePackage> {
    const newPackage: WarehousePackage = {
      ...newPkgData,
      id: crypto.randomUUID ? crypto.randomUUID() : `pkg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date(),
    };

    const client = this.getSupabaseClient();
    if (client) {
      const { data, error } = await client
        .from('warehouse_packages')
        .insert({
          id: newPackage.id,
          tracking_code: newPackage.trackingCode,
          destination_hub: newPackage.destinationHub,
          weight_kg: newPackage.weightKg,
          priority: newPackage.priority,
          status: newPackage.status,
          created_at: newPackage.timestamp.toISOString(),
        })
        .select('*')
        .single();

      if (error) {
        throw error;
      }

      return mapSupabasePackage(data);
    }

    this.inMemoryPackages = [newPackage, ...this.inMemoryPackages];
    return newPackage;
  }

  async deletePackage(id: string): Promise<boolean> {
    const client = this.getSupabaseClient();
    if (client) {
      const { data, error } = await client.from('warehouse_packages').delete().eq('id', id).select('id').maybeSingle();
      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error(`Paquete con ID ${id} no encontrado en Supabase`);
      }

      return true;
    }

    this.inMemoryPackages = this.inMemoryPackages.filter((p) => p.id !== id);
    return true;
  }

  calculateMetrics(packages: WarehousePackage[]): WarehouseMetrics {
    return {
      total: packages.length,
      inTransit: packages.filter((p) => p.status === 'IN_TRANSIT').length,
      inspected: packages.filter((p) => p.status === 'INSPECTED').length,
      rejected: packages.filter((p) => p.status === 'REJECTED').length,
    };
  }
}

export const packageService = new PackageService();
