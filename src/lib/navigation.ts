import type { Permission } from "@/lib/rbac";

export type NavIconKey =
  | "overview"
  | "manufacturing"
  | "quality"
  | "video"
  | "production"
  | "machines"
  | "predictive"
  | "alerts"
  | "analytics"
  | "data-ai"
  | "integrations"
  | "admin";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: NavIconKey;
  section: "operations" | "intelligence" | "governance";
  requiredPermission: Permission;
  children?: readonly {
    id: string;
    label: string;
    href: string;
    requiredPermission: Permission;
  }[];
}

/**
 * Exact sidebar module structure per Section 6A of the TexNexa Master Prompt.
 * TexNexa brand header sits at slot 1 above these 11 module destinations.
 */
export const SIDEBAR_NAV_ITEMS: readonly NavItem[] = [
  {
    id: "overview",
    label: "Overview",
    href: "/overview",
    icon: "overview",
    section: "operations",
    requiredPermission: "overview:read",
  },
  {
    id: "manufacturing",
    label: "Manufacturing",
    href: "/manufacturing",
    icon: "manufacturing",
    section: "operations",
    requiredPermission: "manufacturing:read",
  },
  {
    id: "quality",
    label: "Quality Intelligence",
    href: "/quality",
    icon: "quality",
    section: "operations",
    requiredPermission: "quality:read",
    children: [
      {
        id: "video-intelligence",
        label: "Video Intelligence",
        href: "/quality/video",
        requiredPermission: "video:read",
      },
    ],
  },
  {
    id: "production",
    label: "Production Intelligence",
    href: "/production",
    icon: "production",
    section: "operations",
    requiredPermission: "production:read",
  },
  {
    id: "machines",
    label: "Machine Intelligence",
    href: "/machines",
    icon: "machines",
    section: "operations",
    requiredPermission: "machines:read",
  },
  {
    id: "predictive",
    label: "Predictive Intelligence",
    href: "/predictive",
    icon: "predictive",
    section: "intelligence",
    requiredPermission: "predictive:read",
  },
  {
    id: "alerts",
    label: "Alerts & Investigations",
    href: "/alerts",
    icon: "alerts",
    section: "intelligence",
    requiredPermission: "alerts:read",
  },
  {
    id: "analytics",
    label: "Analytics & Reports",
    href: "/analytics",
    icon: "analytics",
    section: "intelligence",
    requiredPermission: "analytics:read",
  },
  {
    id: "data-ai",
    label: "Data & AI Management",
    href: "/data-ai",
    icon: "data-ai",
    section: "governance",
    requiredPermission: "data_ai:manage",
  },
  {
    id: "integrations",
    label: "Integrations",
    href: "/integrations",
    icon: "integrations",
    section: "governance",
    requiredPermission: "integrations:read",
  },
  {
    id: "admin",
    label: "Administration",
    href: "/admin",
    icon: "admin",
    section: "governance",
    requiredPermission: "admin:manage",
  },
];
