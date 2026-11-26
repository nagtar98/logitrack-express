/**
 * LogiTrack Express - Modelo de Dominio de Paquetes de Almacén
 * Cumple estrictamente con el enunciado de la Actividad 2 (Tarea 1)
 */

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
  statusFilter: PackageStatus | 'ALL';
}

export interface WarehouseMetrics {
  total: number;
  inTransit: number;
  inspected: number;
  rejected: number;
  criticalPending: number;
}
