import Link from "next/link";
import { Sprout, LayoutDashboard, Users, MapPin, Scale } from "lucide-react";
import { can, Role } from "@/lib/rbac";
import LogoutButton from "./LogoutButton";

const items = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, perm: "dashboard:view" },
  { href: "/farmers", label: "Farmers", icon: Users, perm: "farmers:read" },
  { href: "/villages", label: "Villages", icon: MapPin, perm: "villages:read" },
  { href: "/comparison", label: "Model comparison", icon: Scale, perm: "comparison:view" },
] as const;

export default function Nav({ name, role }: { name: string; role: Role }) {
  return (
    <aside className="flex w-56 shrink-0 flex-col bg-field-900 p-4 text-field-100">
      <div className="mb-6 flex items-center gap-2 text-lg font-semibold text-white"><Sprout className="h-5 w-5 text-wheat-400" />AgroDirect</div>
      <nav className="flex-1 space-y-1">
        {items.filter((i) => can(role, i.perm)).map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="flex items-center gap-2 rounded px-2 py-2 text-sm hover:bg-field-700"><Icon className="h-4 w-4" />{label}</Link>
        ))}
      </nav>
      <div className="border-t border-field-700 pt-3 text-xs">
        <div className="font-medium text-white">{name}</div>
        <div className="mb-2 opacity-70">{role.replace(/_/g, " ").toLowerCase()}</div>
        <LogoutButton />
      </div>
    </aside>
  );
}
