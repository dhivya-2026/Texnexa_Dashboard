"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppRole, GlobalFilterState } from "@/types/domain";

const DEFAULT_FILTERS: GlobalFilterState = {
  organisationId: "all",
  factoryId: "all",
  departmentId: "all",
  processCode: "all",
  machineOrLineId: "all",
  dateRange: "7d",
  shift: "all",
};

const STORAGE_KEY_FILTERS = "texnexa.v1.globalFilters";
const STORAGE_KEY_SIDEBAR = "texnexa.v1.sidebarCollapsed";

interface WorkspaceContextValue {
  filters: GlobalFilterState;
  setFilter: <K extends keyof GlobalFilterState>(key: K, value: GlobalFilterState[K]) => void;
  resetFilters: () => void;
  activeFilterCount: number;
  sidebarCollapsed: boolean;
  toggleSidebarCollapsed: () => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  /**
   * UI navigation preview role ONLY when backend auth is unconfigured (Stage 2).
   * Never grants database access — PostgreSQL RLS is authoritative.
   */
  previewRole: AppRole;
  setPreviewRole: (role: AppRole) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  supabaseConfigured: boolean;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export interface WorkspaceProviderProps {
  children: ReactNode;
  initialRole?: AppRole;
  supabaseConfigured: boolean;
}

export function WorkspaceProvider({
  children,
  initialRole = "ai_system_admin",
  supabaseConfigured,
}: WorkspaceProviderProps) {
  const [filters, setFilters] = useState<GlobalFilterState>(DEFAULT_FILTERS);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [previewRole, setPreviewRole] = useState<AppRole>(initialRole);
  const [searchOpen, setSearchOpen] = useState(false);

  // Hydrate persisted filter & sidebar preferences after mount (no SSR mismatch).
  useEffect(() => {
    try {
      const savedFilters = window.localStorage.getItem(STORAGE_KEY_FILTERS);
      if (savedFilters) {
        const parsed = JSON.parse(savedFilters) as Partial<GlobalFilterState>;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client localStorage hydration
        setFilters((prev) => ({ ...prev, ...parsed }));
      }
      const savedCollapsed = window.localStorage.getItem(STORAGE_KEY_SIDEBAR);
      if (savedCollapsed === "true") {
        setSidebarCollapsed(true);
      }
    } catch {
      // Ignore malformed/blocked localStorage safely.
    }
  }, []);

  // Keyboard shortcut: Ctrl/Cmd + K opens global search
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (event.key === "Escape") {
        setSearchOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const setFilter = useCallback(
    <K extends keyof GlobalFilterState>(key: K, value: GlobalFilterState[K]) => {
      setFilters((prev) => {
        const next = { ...prev, [key]: value };
        try {
          window.localStorage.setItem(STORAGE_KEY_FILTERS, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    },
    [],
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    try {
      window.localStorage.removeItem(STORAGE_KEY_FILTERS);
    } catch {
      // Ignore
    }
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY_SIDEBAR, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.organisationId !== "all") count += 1;
    if (filters.factoryId !== "all") count += 1;
    if (filters.departmentId !== "all") count += 1;
    if (filters.processCode !== "all") count += 1;
    if (filters.machineOrLineId !== "all") count += 1;
    if (filters.dateRange !== "7d") count += 1;
    if (filters.shift !== "all") count += 1;
    return count;
  }, [filters]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      filters,
      setFilter,
      resetFilters,
      activeFilterCount,
      sidebarCollapsed,
      toggleSidebarCollapsed,
      mobileNavOpen,
      setMobileNavOpen,
      previewRole,
      setPreviewRole,
      searchOpen,
      setSearchOpen,
      supabaseConfigured,
    }),
    [
      filters,
      setFilter,
      resetFilters,
      activeFilterCount,
      sidebarCollapsed,
      toggleSidebarCollapsed,
      mobileNavOpen,
      previewRole,
      searchOpen,
      supabaseConfigured,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider.");
  }
  return ctx;
}
