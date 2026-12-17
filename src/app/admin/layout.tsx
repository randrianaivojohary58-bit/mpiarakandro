"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type AdminUser = {
  firstName?: string;
  lastName?: string;
  role?: string;
};

const modules = [
  { label: "Tableau de bord", href: "/admin", icon: "▦" },
  { label: "Gestion des agents", href: "/admin/agents", icon: "♙" },
  { label: "Gestion des équipes", href: "/admin/equipes", icon: "♧" },
  { label: "Performances et KPI", href: "/admin/performances", icon: "▥" },
  { label: "Transferts", href: "/admin/transferts", icon: "⇄" },
  { label: "Présences et horaires", href: "/admin/presences", icon: "◷" },
  { label: "Paramètres", href: "/admin/parametres", icon: "⚙" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [authorized, setAuthorized] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    const storedUser = sessionStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);

      if (parsedUser.role !== "ADMIN") {
        router.replace("/");
        return;
      }

      setUser(parsedUser);
      setAuthorized(true);
    } catch {
      sessionStorage.clear();
      router.replace("/");
    }
  }, [router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  function logout() {
    sessionStorage.clear();
    router.replace("/");
  }

  if (!authorized) {
    return (
      <main className="admin-loading">
        Vérification des accès...
      </main>
    );
  }

  const fullName =
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
    "Administrateur";

  return (
    <main
      className={`admin-layout ${collapsed ? "admin-collapsed" : ""} ${
        mobileOpen ? "admin-mobile-open" : ""
      }`}
    >
      {mobileOpen && (
        <button
          className="admin-mobile-overlay"
          aria-label="Fermer le menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src="/images/logo.webp" alt="Logo CALL CENTER MANAGER" className="admin-brand-logo" />

          <div className="admin-brand-text">
            <strong>CALL CENTER</strong>
            <small>MANAGER</small>
          </div>

          <button
            type="button"
            className="admin-collapse-button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Déplier le menu" : "Replier le menu"}
            title={collapsed ? "Déplier le menu" : "Replier le menu"}
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>

        <div className="admin-user">
          <div className="admin-avatar">
            {user?.firstName?.charAt(0).toUpperCase() || "A"}
          </div>

          <div className="admin-user-text">
            <strong>{fullName}</strong>
            <span>Administrateur</span>
          </div>
        </div>

        <div className="admin-nav-label">
          ESPACE ADMINISTRATION
        </div>

        <nav className="admin-nav">
          {modules.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "active" : ""}
                title={collapsed ? item.label : undefined}
              >
                <span className="admin-nav-icon">{item.icon}</span>
                <span className="admin-nav-text">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <button type="button" onClick={logout} title="Se déconnecter">
            <span>↪</span>
            <span className="admin-nav-text">Se déconnecter</span>
          </button>
        </div>
      </aside>

      <section className="admin-content">
        <button
          type="button"
          className="admin-mobile-toggle"
          onClick={() => setMobileOpen(true)}
          aria-label="Ouvrir le menu"
        >
          ☰
        </button>

        {children}
      </section>
    </main>
  );
}
