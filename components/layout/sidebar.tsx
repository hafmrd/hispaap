import Link from "next/link";
import {
  LayoutDashboard,
  Truck,
  Fuel,
  FileText,
  Users,
  Factory,
  UserCircle,
  MapPin,
  Route,
} from "lucide-react";
import type { UserRole } from "@/types/database";
import { cn } from "@/lib/utils";

interface SidebarProps {
  role: UserRole;
}

const adminOnly = ["suplidores", "clientes", "camiones", "choferes", "rutas"];

const links = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/viajes", label: "Control de Viajes", icon: Truck },
  { href: "/combustible", label: "Combustible", icon: Fuel },
  { href: "/reportes", label: "Reportes", icon: FileText },
  { href: "/suplidores", label: "Suplidores", icon: Factory, admin: true },
  { href: "/clientes", label: "Clientes", icon: Users, admin: true },
  { href: "/camiones", label: "Camiones", icon: Truck, admin: true },
  { href: "/choferes", label: "Choferes", icon: UserCircle, admin: true },
  { href: "/rutas", label: "Rutas / Distancias", icon: Route, admin: true },
];

export function Sidebar({ role }: SidebarProps) {
  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-card">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <MapPin className="h-5 w-5 text-primary" />
          Hispaap
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-4 overflow-auto">
        {links
          .filter((link) => !link.admin || role === "admin")
          .map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
      </nav>
      <div className="border-t p-4">
        <p className="text-xs text-muted-foreground">
          Rol: <span className="font-semibold capitalize">{role}</span>
        </p>
      </div>
    </aside>
  );
}
