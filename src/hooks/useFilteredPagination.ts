import { useCallback, useDeferredValue, useMemo, useState } from 'react';

interface FilteredPaginationResult<T> {
  searchQuery: string;
  handleSearchChange: (query: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
  totalElements: number;
  paginatedItems: T[];
  startElement: number;
  endElement: number;
}

/**
 * Manages deferred search filtering and client-side pagination with automatic page clamping.
 */
export function useFilteredPagination<T>(
  items: T[],
  matchesQuery: (item: T, normalizedQuery: string) => boolean,
  itemsPerPage = 5
): FilteredPaginationResult<T> {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const deferredQuery = useDeferredValue(searchQuery);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  }, []);

  const filteredItems = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();
    if (!normalizedQuery) return items;
    return items.filter((item) => matchesQuery(item, normalizedQuery));
  }, [items, deferredQuery, matchesQuery]);

  const totalElements = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safeCurrentPage - 1) * itemsPerPage;
    return filteredItems.slice(start, start + itemsPerPage);
  }, [filteredItems, safeCurrentPage, itemsPerPage]);

  const startElement = totalElements === 0 ? 0 : (safeCurrentPage - 1) * itemsPerPage + 1;
  const endElement = Math.min(safeCurrentPage * itemsPerPage, totalElements);

  return {
    searchQuery,
    handleSearchChange,
    currentPage: safeCurrentPage,
    setCurrentPage,
    totalPages: Math.ceil(totalElements / itemsPerPage),
    totalElements,
    paginatedItems,
    startElement,
    endElement,
  };
}
