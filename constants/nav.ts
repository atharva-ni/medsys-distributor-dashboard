import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  ShoppingCart,
  MessageCircle,
  Boxes,
  Pill,
  Building2,
  Tags,
  Percent,
  Receipt,
  Printer,
  BarChart3,
  Bell,
  Settings,
} from "lucide-react";
import type { StaffRole } from "@/types/database";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: StaffRole[]; // which staff roles see this item
}

// Role visibility mirrors the write-access RLS policies in schema.sql —
// every role can read via staff_read_all_* policies, but we only surface
// pages in the sidebar that a role can meaningfully act on.
export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "accountant", "sales", "delivery"],
  },
  {
    label: "Orders",
    href: "/orders",
    icon: ShoppingCart,
    roles: ["admin", "accountant", "sales", "delivery"],
  },
  {
    label: "WhatsApp Inbox",
    href: "/whatsapp",
    icon: MessageCircle,
    roles: ["admin", "sales", "accountant"],
  },
  {
    label: "Inventory",
    href: "/inventory",
    icon: Boxes,
    roles: ["admin", "sales", "delivery"],
  },
  {
    label: "Medicines",
    href: "/medicines",
    icon: Pill,
    roles: ["admin"],
  },
  {
    label: "Distributors",
    href: "/distributors",
    icon: Building2,
    roles: ["admin", "sales", "accountant"],
  },
  {
    label: "Pricing",
    href: "/pricing",
    icon: Tags,
    roles: ["admin", "sales"],
  },
  {
    label: "Discounts",
    href: "/discounts",
    icon: Percent,
    roles: ["admin", "sales"],
  },
  {
    label: "Billing",
    href: "/billing",
    icon: Receipt,
    roles: ["admin", "accountant"],
  },
  {
    label: "Print Queue",
    href: "/print-queue",
    icon: Printer,
    roles: ["admin", "delivery"],
  },
  {
    label: "Reports",
    href: "/reports",
    icon: BarChart3,
    roles: ["admin", "accountant"],
  },
  {
    label: "Notifications",
    href: "/notifications",
    icon: Bell,
    roles: ["admin", "accountant", "sales", "delivery"],
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ["admin"],
  },
];
