import { useState, useEffect, useMemo } from 'react';

import type { WarehousePackage, PackageFilterOptions } from '../models/package.model';

export function useDebounceSearch(
  packages: WarehousePackage[],
  filters: PackageFilterOptions,
  delayMs: number = 300,
): { filteredPackages: WarehousePackage[] } {
  const [debouncedQuery, setDebouncedQuery] = useState(filters.searchQuery);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(filters.searchQuery);
    }, delayMs);

    return () => {
      clearTimeout(handler);
    };
  }, [filters.searchQuery, delayMs]);

  const filteredPackages = useMemo(() => {
    const cleanQuery = debouncedQuery.trim().toUpperCase();

    return packages.filter((pkg) => {
      const matchesSearch =
        !cleanQuery ||
        pkg.trackingCode.toUpperCase().includes(cleanQuery) ||
        pkg.destinationHub.toUpperCase().includes(cleanQuery);

      const matchesPriority = filters.priorityFilter === 'ALL' || pkg.priority === filters.priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [packages, debouncedQuery, filters.priorityFilter]);

  return {
    filteredPackages,
  };
}
