export interface WarehousePackage {
  id: string; // UUID identificador único
  trackingCode: string; // Formato estricto LTK-XXXX-ES
  destinationHub: string; // Hub o almacén de destino
  weightKg: number; // Peso en kilogramos (> 0)
  priority: 'CRITICAL' | 'STANDARD' | 'LOW'; // Prioridad de clasificación
  status: 'IN_TRANSIT' | 'INSPECTED' | 'REJECTED'; // Estado operativo en cinta transportadora
  timestamp: Date; // Marca temporal de recepción o última inspección
}

export type PackagePriority = WarehousePackage['priority'];
export type PackageStatus = WarehousePackage['status'];

export interface PackageFilterOptions {
  searchQuery: string;
  priorityFilter: PackagePriority | 'ALL';
}

export interface WarehouseMetrics {
  total: number;
  inTransit: number;
  inspected: number;
  rejected: number;
}
