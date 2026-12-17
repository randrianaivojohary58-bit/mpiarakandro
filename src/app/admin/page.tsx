"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type User = {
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

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [period, setPeriod] = useState("Aujourd'hui");

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    }
  }, []);

  return (
    <>
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">ADMINISTRATION</span>
          <h1>Tableau de bord</h1>
          <p>Vue générale de l'activité du centre d'appels.</p>
        </div>

        <div className="admin-header-right">
          <label htmlFor="admin-period">Période</label>
          <select
            id="admin-period"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option>Aujourd'hui</option>
            <option>Cette semaine</option>
            <option>Ce mois</option>
          </select>
        </div>
      </header>

      <section className="admin-welcome">
        <div>
          <span>ESPACE ADMINISTRATEUR</span>
          <h2>
            Bienvenue{user?.firstName ? `, ${user.firstName}` : ""}
          </h2>
          <p>
            Retrouvez ici les indicateurs essentiels et l'état général
            de votre centre d'appels.
          </p>
        </div>
        <div className="admin-welcome-symbol">A</div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-eyebrow">VUE D'ENSEMBLE</span>
            <h2>Indicateurs principaux</h2>
          </div>
          <span className="admin-coming">Synchronisation en attente</span>
        </div>

        <div className="admin-stats-grid">
          {[
            { icon: "♧", label: "Équipes actives" },
            { icon: "♙", label: "Agents Mailing" },
            { icon: "☎", label: "Agents Gold Caller" },
          ].map((item) => (
            <article className="admin-stat-card" key={item.label}>
              <span className="admin-stat-icon">{item.icon}</span>
              <span>{item.label}</span>
              <strong>—</strong>
              <small>Données non disponibles</small>
            </article>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-eyebrow">SUIVI DE L'ACTIVITÉ</span>
            <h2>Activité du centre</h2>
          </div>
          <span className="admin-coming">Données à connecter</span>
        </div>

        <div className="admin-panel admin-placeholder-panel">
          <div className="admin-placeholder-icon">▥</div>
          <strong>Aucune donnée d'activité disponible</strong>
          <p>
            Les conversations, relances, appels et résultats commerciaux
            apparaîtront ici après leur connexion aux données réelles.
          </p>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <span className="admin-eyebrow">ACCÈS RAPIDE</span>
            <h2>Modules de gestion</h2>
          </div>
        </div>

        <div className="admin-team-grid">
          {modules.slice(1).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="admin-team-card"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div className="admin-team-top">
                <span className="admin-team-icon">{item.icon}</span>
                <strong>{item.label}</strong>
              </div>
              <div className="admin-team-footer">
                Ouvrir le module →
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="admin-footer">
        CALL CENTER MANAGER <span>•</span> Tableau de bord Administrateur
      </footer>
    </>
  );
}
