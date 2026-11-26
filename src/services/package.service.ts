import { WarehousePackage, PackageStatus, WarehouseMetrics } from '../models/package.model';
import { supabase, isSupabaseConfigured } from '../config/supabase';

// Datos semilla mock iniciales según especificación de LogiTrack Express
const INITIAL_PACKAGES_SEED: WarehousePackage[] = [
  {
    id: 'a1b2c3d4-1111-4444-8888-000000000001',
    trackingCode: 'LTK-1042-ES',
    destinationHub: 'Hub Central Madrid (MAD-01)',
    weightKg: 4.25,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T08:30:00Z')
  },
  {
    id: 'a1b2c3d4-2222-4444-8888-000000000002',
    trackingCode: 'LTK-2089-ES',
    destinationHub: 'Hub Logístico Barcelona (BCN-02)',
    weightKg: 12.8,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T09:15:00Z')
  },
  {
    id: 'a1b2c3d4-3333-4444-8888-000000000003',
    trackingCode: 'LTK-3105-ES',
    destinationHub: 'Terminal Carga Valencia (VLC-01)',
    weightKg: 1.5,
    priority: 'LOW',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-26T07:45:00Z')
  },
  {
    id: 'a1b2c3d4-4444-4444-8888-000000000004',
    trackingCode: 'LTK-4412-ES',
    destinationHub: 'Centro Distribución Sevilla (SVQ-03)',
    weightKg: 8.1,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T10:00:00Z')
  },
  {
    id: 'a1b2c3d4-5555-4444-8888-000000000005',
    trackingCode: 'LTK-5520-ES',
    destinationHub: 'Hub Norte Bilbao (BIO-01)',
    weightKg: 15.3,
    priority: 'CRITICAL',
    status: 'REJECTED',
    timestamp: new Date('2026-11-26T06:50:00Z')
  },
  {
    id: 'a1b2c3d4-6666-4444-8888-000000000006',
    trackingCode: 'LTK-6671-ES',
    destinationHub: 'Plataforma Zaragoza (ZAZ-02)',
    weightKg: 3.4,
    priority: 'LOW',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T10:30:00Z')
  },
  {
    id: 'a1b2c3d4-7777-4444-8888-000000000007',
    trackingCode: 'LTK-7814-ES',
    destinationHub: 'Hub Central Madrid (MAD-01)',
    weightKg: 22.0,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-26T11:10:00Z')
  },
  {
    id: 'a1b2c3d4-8888-4444-8888-000000000008',
    trackingCode: 'LTK-8930-ES',
    destinationHub: 'Terminal Carga Málaga (AGP-01)',
    weightKg: 6.75,
    priority: 'STANDARD',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-26T08:05:00Z')
  }
];

class PackageService {
  // Estado local inmutable en memoria para funcionamiento offline o demo
  private inMemoryPackages: WarehousePackage[] = [...INITIAL_PACKAGES_SEED];

  /**
   * Obtiene la lista completa de paquetes. Si Supabase está disponible,
   * lee de la tabla 'warehouse_packages'; en caso contrario, devuelve la copia local.
   */
  async getPackages(): Promise<WarehousePackage[]> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('warehouse_packages')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data && data.length > 0) {
          return data.map((item: any) => ({
            id: item.id,
            trackingCode: item.tracking_code,
            destinationHub: item.destination_hub,
            weightKg: Number(item.weight_kg),
            priority: item.priority as WarehousePackage['priority'],
            status: item.status as WarehousePackage['status'],
            timestamp: new Date(item.created_at || Date.now())
          }));
        }
      } catch (err) {
        console.warn('Fallo al conectar con Supabase. Usando respaldo local inmutable:', err);
      }
    }

    return [...this.inMemoryPackages];
  }

  /**
   * Actualiza reactivamente el estado de un paquete (IN_TRANSIT -> INSPECTED / REJECTED)
   */
  async updateStatus(id: string, newStatus: PackageStatus): Promise<WarehousePackage> {
    const pkgIndex = this.inMemoryPackages.findIndex((p) => p.id === id);
    if (pkgIndex === -1) {
      throw new Error(`Paquete con ID ${id} no encontrado`);
    }

    const updatedPackage: WarehousePackage = {
      ...this.inMemoryPackages[pkgIndex],
      status: newStatus,
      timestamp: new Date()
    };

    // Actualización inmutable del array
    this.inMemoryPackages = [
      ...this.inMemoryPackages.slice(0, pkgIndex),
      updatedPackage,
      ...this.inMemoryPackages.slice(pkgIndex + 1)
    ];

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('warehouse_packages')
          .update({ status: newStatus })
          .eq('id', id);
      } catch (err) {
        console.warn('Error sincronizando cambio de estado en Supabase:', err);
      }
    }

    return updatedPackage;
  }

  /**
   * Registra un nuevo paquete en la cinta transportadora
   */
  async createPackage(
    newPkgData: Omit<WarehousePackage, 'id' | 'timestamp'>
  ): Promise<WarehousePackage> {
    const newPackage: WarehousePackage = {
      ...newPkgData,
      id: crypto.randomUUID ? crypto.randomUUID() : `pkg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date()
    };

    // Inserción inmutable al principio
    this.inMemoryPackages = [newPackage, ...this.inMemoryPackages];

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('warehouse_packages').insert([
          {
            id: newPackage.id,
            tracking_code: newPackage.trackingCode,
            destination_hub: newPackage.destinationHub,
            weight_kg: newPackage.weightKg,
            priority: newPackage.priority,
            status: newPackage.status,
            created_at: newPackage.timestamp.toISOString()
          }
        ]);
      } catch (err) {
        console.warn('Error insertando en Supabase:', err);
      }
    }

    return newPackage;
  }

  /**
   * Elimina un paquete de la cinta de control
   */
  async deletePackage(id: string): Promise<boolean> {
    this.inMemoryPackages = this.inMemoryPackages.filter((p) => p.id !== id);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('warehouse_packages').delete().eq('id', id);
      } catch (err) {
        console.warn('Error eliminando de Supabase:', err);
      }
    }

    return true;
  }

  /**
   * Calcula métricas y KPIs agregados para el cuadro de mando
   */
  calculateMetrics(packages: WarehousePackage[]): WarehouseMetrics {
    return {
      total: packages.length,
      inTransit: packages.filter((p) => p.status === 'IN_TRANSIT').length,
      inspected: packages.filter((p) => p.status === 'INSPECTED').length,
      rejected: packages.filter((p) => p.status === 'REJECTED').length,
      criticalPending: packages.filter(
        (p) => p.priority === 'CRITICAL' && p.status === 'IN_TRANSIT'
      ).length
    };
  }
}

export const packageService = new PackageService();
