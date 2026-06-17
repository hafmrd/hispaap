"use client";

import Link from "next/link";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import type { UserRole } from "@/types/database";
import {
  LayoutDashboard,
  Truck,
  Fuel,
  FileText,
  Users,
  Factory,
  UserCircle,
  Route,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  role: UserRole;
}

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

export function MobileNav({ role }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="md:hidden"
        render={
          <Button variant="ghost" size="icon">
            <Menu className="h-5 w-5" />
          </Button>
        }
      />
      <SheetContent side="left" className="w-64 p-0">
        <div className="flex h-16 items-center border-b px-6">
          <span className="font-bold text-lg">Hispaap</span>
        </div>
        <nav className="flex flex-col gap-1 p-4">
          {links
            .filter((link) => !link.admin || role === "admin")
            .map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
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
      </SheetContent>
    </Sheet>
  );
}
