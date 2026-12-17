
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  firstName?: string;
  lastName?: string;
  role?: string;
};

type TransferStatus = "PENDING" | "ACCEPTED" | "REJECTED";

type Transfer = {
  id: string;
  prospect: string;
  fromAgent: string;
  toAgent: string;
  team: string;
  reason: string;
  date: string;
  status: TransferStatus;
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

export default function TransfertsPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [transfers] = useState<Transfer[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [teamFilter, setTeamFilter] = useState("ALL");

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
    } catch {
      sessionStorage.clear();
      router.replace("/");
    }
  }, [router]);

  function logout() {
    sessionStorage.clear();
    router.replace("/");
  }

  const filteredTransfers = useMemo(() => {
    return transfers.filter((transfer) => {
      const matchesSearch =
        transfer.prospect.toLowerCase().includes(search.toLowerCase()) ||
        transfer.fromAgent.toLowerCase().includes(search.toLowerCase()) ||
        transfer.toAgent.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" || transfer.status === statusFilter;

      const matchesTeam =
        teamFilter === "ALL" || transfer.team === teamFilter;

      return matchesSearch && matchesStatus && matchesTeam;
    });
  }, [transfers, search, statusFilter, teamFilter]);

  const pendingCount = transfers.filter(
    (item) => item.status === "PENDING"
  ).length;

  const acceptedCount = transfers.filter(
    (item) => item.status === "ACCEPTED"
  ).length;

  const rejectedCount = transfers.filter(
    (item) => item.status === "REJECTED"
  ).length;

  return (
    <main className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-icon">CC</span>
          <div>
            <strong>CALL CENTER</strong>
            <small>MANAGER</small>
          </div>
        </div>

        <div className="admin-user">
          <div className="admin-avatar">
            {user?.firstName?.charAt(0).toUpperCase() || "A"}
          </div>
          <div>
            <strong>
              {user
                ? `${user.firstName || ""} ${user.lastName || ""}`
                : "Chargement..."}
            </strong>
            <span>Administrateur</span>
          </div>
        </div>

        <div className="admin-nav-label">ESPACE ADMINISTRATION</div>

        <nav className="admin-nav">
          {modules.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={
                item.href === "/admin/transferts" ? "active" : ""
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <button type="button" onClick={logout}>
            <span>↪</span> Se déconnecter
          </button>
        </div>
      </aside>

      <section className="admin-content">
        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">
              ADMINISTRATION / TRANSFERTS
            </span>
            <h1>Gestion des transferts</h1>
            <p>
              Suivi des transferts de prospects entre agents Mailing.
            </p>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span>GESTION DES PROPRIÉTAIRES</span>
            <h2>
              Bonjour{user?.firstName ? `, ${user.firstName}` : ""}
            </h2>
            <p>
              Consultez les changements de propriétaire et contrôlez
              l'historique des transferts entre agents Mailing.
            </p>
          </div>
          <div className="admin-welcome-symbol">⇄</div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">VUE GÉNÉRALE</span>
              <h2>État des transferts</h2>
            </div>
            <span className="admin-coming">Données à connecter</span>
          </div>

          <div className="admin-stats-grid">
            {[
              {
                icon: "◷",
                label: "En attente",
                value: pendingCount,
                description: "Demandes à examiner",
              },
              {
                icon: "✓",
                label: "Acceptés",
                value: acceptedCount,
                description: "Transferts validés",
              },
              {
                icon: "×",
                label: "Refusés",
                value: rejectedCount,
                description: "Transferts refusés",
              },
              {
                icon: "⇄",
                label: "Total",
                value: transfers.length,
                description: "Tous les transferts",
              },
            ].map((item) => (
              <article className="admin-stat-card" key={item.label}>
                <span className="admin-stat-icon">{item.icon}</span>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
                <small>{item.description}</small>
              </article>
            ))}
          </div>
        </section>

        <section className="transfer-rules">
          <div className="transfer-rules-icon">i</div>
          <div>
            <strong>Règles de transfert</strong>
            <p>
              Un prospect peut être transféré à un autre agent Mailing
              par son propriétaire actuel ou par un administrateur.
              Son historique et son contact d'origine doivent être
              conservés. L'agent Gold Caller ne gère pas les
              conversations écrites.
            </p>
          </div>
        </section>

        <section className="admin-section transfer-content">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">SUIVI DES OPÉRATIONS</span>
              <h2>Historique des transferts</h2>
              <p>
                Consultez les changements de propriétaire des prospects.
              </p>
            </div>
            <span className="transfer-count">
              {filteredTransfers.length} résultat(s)
            </span>
          </div>

          <div className="transfer-filters">
            <input
              type="search"
              placeholder="Rechercher un prospect ou un agent..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">Tous les statuts</option>
              <option value="PENDING">En attente</option>
              <option value="ACCEPTED">Acceptés</option>
              <option value="REJECTED">Refusés</option>
            </select>

            <select
              value={teamFilter}
              onChange={(event) => setTeamFilter(event.target.value)}
            >
              <option value="ALL">Toutes les équipes</option>
              {Array.from({ length: 5 }, (_, index) => (
                <option key={index} value={`TEAM-0${index + 1}`}>
                  Équipe {index + 1}
                </option>
              ))}
            </select>
          </div>

          <div className="transfer-table-wrapper">
            <table className="transfer-table">
              <thead>
                <tr>
                  <th>Prospect</th>
                  <th>Ancien propriétaire</th>
                  <th>Nouveau propriétaire</th>
                  <th>Équipe</th>
                  <th>Date</th>
                  <th>Statut</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransfers.map((transfer) => (
                  <tr key={transfer.id}>
                    <td>
                      <strong>{transfer.prospect}</strong>
                      <small>{transfer.reason}</small>
                    </td>
                    <td>{transfer.fromAgent}</td>
                    <td>{transfer.toAgent}</td>
                    <td>{transfer.team}</td>
                    <td>{transfer.date}</td>
                    <td>
                      <span
                        className={`transfer-status ${transfer.status.toLowerCase()}`}
                      >
                        {transfer.status === "PENDING"
                          ? "En attente"
                          : transfer.status === "ACCEPTED"
                            ? "Accepté"
                            : "Refusé"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredTransfers.length === 0 && (
              <div className="transfer-empty">
                <div className="transfer-empty-icon">⇄</div>
                <h3>Aucun transfert disponible</h3>
                <p>
                  Aucun transfert ne correspond aux filtres sélectionnés.
                  Les données apparaîtront ici après la connexion au backend.
                </p>
              </div>
            )}
          </div>
        </section>

        <p className="transfer-footer-note">
          Interface provisoire : les opérations de transfert seront
          activées après la connexion au backend.
        </p>

        <footer className="admin-footer">
          CALL CENTER MANAGER <span>•</span> Gestion des transferts
        </footer>
      </section>
    </main>
  );
}
