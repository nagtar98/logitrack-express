import { useState, useEffect, useMemo } from 'react';
import { WarehousePackage, PackageFilterOptions } from '../models/package.model';

/**
 * Hook personalizado reactivo de búsqueda y filtrado de paquetes
 * Diseñado conforme a la Tarea 5 de la Actividad 2:
 * - Cancela temporizadores en el desmontaje (previene Memory Leaks).
 * - Tipado TypeScript estricto (cero uso de 'any').
 * - Filtrado memoizado para rendimiento de renderizado en 60 FPS.
 */
export function useDebounceSearch(
  packages: WarehousePackage[],
  filters: PackageFilterOptions,
  delayMs: number = 300
) {
  const [debouncedQuery, setDebouncedQuery] = useState(filters.searchQuery);

  useEffect(() => {
    // Temporizador de debounce para evitar cálculos continuos por cada pulsación
    const handler = setTimeout(() => {
      setDebouncedQuery(filters.searchQuery);
    }, delayMs);

    // Limpieza crítica: evita fugas de memoria al desmontar o al cambiar la query rápidamente
    return () => {
      clearTimeout(handler);
    };
  }, [filters.searchQuery, delayMs]);

  // Filtrado memoizado eficiente
  const filteredPackages = useMemo(() => {
    const cleanQuery = debouncedQuery.trim().toUpperCase();

    return packages.filter((pkg) => {
      // 1. Filtro por código de seguimiento o hub de destino
      const matchesSearch =
        !cleanQuery ||
        pkg.trackingCode.toUpperCase().includes(cleanQuery) ||
        pkg.destinationHub.toUpperCase().includes(cleanQuery);

      // 2. Filtro por prioridad
      const matchesPriority =
        filters.priorityFilter === 'ALL' || pkg.priority === filters.priorityFilter;

      // 3. Filtro por estado
      const matchesStatus =
        filters.statusFilter === 'ALL' || pkg.status === filters.statusFilter;

      return matchesSearch && matchesPriority && matchesStatus;
    });
  }, [packages, debouncedQuery, filters.priorityFilter, filters.statusFilter]);

  return {
    debouncedQuery,
    filteredPackages
  };
}
