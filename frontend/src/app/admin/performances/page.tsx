
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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

const mailingKpis = [
  "Prospects créés",
  "Premiers contacts",
  "Conversations actives",
  "Relances effectuées",
  "Réponses reçues",
  "Conversions",
];

const goldKpis = [
  "Appels effectués",
  "Appels aboutis",
  "Lives réalisés",
  "Liens de paiement envoyés",
  "Paiements confirmés",
  "Ventes réalisées",
];

const teams = ["TEAM-01", "TEAM-02", "TEAM-03", "TEAM-04", "TEAM-05"];

export default function PerformancesPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [period, setPeriod] = useState("Aujourd'hui");
  const [role, setRole] = useState("ALL");
  const [team, setTeam] = useState("ALL");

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

  function renderKpiList(items: string[]) {
    return (
      <div className="performance-kpi-list">
        {items.map((item) => (
          <div className="performance-kpi-row" key={item}>
            <span>{item}</span>
            <strong>—</strong>
          </div>
        ))}
      </div>
    );
  }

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
                item.href === "/admin/performances" ? "active" : ""
              }
            >
              <span>{item.icon}</span> {item.label}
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
            <span className="admin-eyebrow">ADMINISTRATION / PERFORMANCE</span>
            <h1>Performances et KPI</h1>
            <p>Suivi des objectifs et des résultats du centre d'appels.</p>
          </div>

          <div className="performance-period">
            <label htmlFor="performance-period">Période</label>
            <select
              id="performance-period"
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
            <span>ANALYSE DES RÉSULTATS</span>
            <h2>
              Bonjour{user?.firstName ? `, ${user.firstName}` : ""}
            </h2>
            <p>
              Consultez les indicateurs de performance des agents Mailing,
              Gold Caller et des différentes équipes.
            </p>
          </div>
          <div className="admin-welcome-symbol">▥</div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">VUE GÉNÉRALE</span>
              <h2>Indicateurs principaux</h2>
            </div>
            <span className="admin-coming">Données à connecter</span>
          </div>

          <div className="admin-stats-grid">
            {[
              { icon: "♙", label: "Agents évalués" },
              { icon: "◎", label: "Objectifs atteints" },
              { icon: "▥", label: "Performance moyenne" },
              { icon: "♧", label: "Équipes suivies" },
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
              <span className="admin-eyebrow">FILTRES D'ANALYSE</span>
              <h2>Personnaliser les résultats</h2>
            </div>
          </div>

          <div className="performance-filters">
            <div>
              <label htmlFor="performance-role">Catégorie d'agents</label>
              <select
                id="performance-role"
                value={role}
                onChange={(event) => setRole(event.target.value)}
              >
                <option value="ALL">Tous les agents</option>
                <option value="MAILING_AGENT">Agents Mailing</option>
                <option value="GOLD_CALLER">Agents Gold Caller</option>
              </select>
            </div>

            <div>
              <label htmlFor="performance-team">Équipe</label>
              <select
                id="performance-team"
                value={team}
                onChange={(event) => setTeam(event.target.value)}
              >
                <option value="ALL">Toutes les équipes</option>
                {teams.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="performance-filter-info">
              <span>Période sélectionnée</span>
              <strong>{period}</strong>
            </div>
          </div>
        </section>

        {(role === "ALL" || role === "MAILING_AGENT") && (
          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <span className="admin-eyebrow">ACTIVITÉ ÉCRITE</span>
                <h2>Indicateurs Mailing</h2>
              </div>
              <span className="performance-role-tag mailing-tag">
                MAILING
              </span>
            </div>

            <div className="performance-kpi-card">
              <div className="performance-kpi-heading">
                <div className="performance-role-icon">M</div>
                <div>
                  <strong>Performance des agents Mailing</strong>
                  <span>
                    {team === "ALL" ? "Toutes les équipes" : team}
                  </span>
                </div>
              </div>
              {renderKpiList(mailingKpis)}
              <p className="performance-empty">
                Les résultats apparaîtront après la connexion des données.
              </p>
            </div>
          </section>
        )}

        {(role === "ALL" || role === "GOLD_CALLER") && (
          <section className="admin-section">
            <div className="admin-section-heading">
              <div>
                <span className="admin-eyebrow">ACTIVITÉ COMMERCIALE</span>
                <h2>Indicateurs Gold Caller</h2>
              </div>
              <span className="performance-role-tag gold-tag">
                GOLD CALLER
              </span>
            </div>

            <div className="performance-kpi-card">
              <div className="performance-kpi-heading">
                <div className="performance-role-icon gold-role-icon">G</div>
                <div>
                  <strong>Performance des agents Gold Caller</strong>
                  <span>
                    {team === "ALL" ? "Toutes les équipes" : team}
                  </span>
                </div>
              </div>
              {renderKpiList(goldKpis)}
              <p className="performance-empty">
                Les résultats apparaîtront après la connexion des données.
              </p>
            </div>
          </section>
        )}

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">COMPARAISON</span>
              <h2>Performances des équipes</h2>
            </div>
            <span className="admin-coming">En attente des données</span>
          </div>

          <div className="performance-team-table-wrapper">
            <table className="performance-team-table">
              <thead>
                <tr>
                  <th>Équipe</th>
                  <th>Mailing</th>
                  <th>Gold Caller</th>
                  <th>Résultat global</th>
                  <th>Niveau</th>
                </tr>
              </thead>
              <tbody>
                {teams
                  .filter((item) => team === "ALL" || item === team)
                  .map((item) => (
                    <tr key={item}>
                      <td>
                        <strong>{item}</strong>
                      </td>
                      <td>—</td>
                      <td>—</td>
                      <td>—</td>
                      <td>
                        <span className="performance-level pending-level">
                          Non évalué
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">CLASSIFICATION DES RÉSULTATS</span>
              <h2>Niveaux de performance</h2>
            </div>
          </div>

          <div className="performance-level-grid">
            <div className="performance-level-card red-level">
              <span>ROUGE</span>
              <strong>En dessous de l'objectif</strong>
              <p>Résultat inférieur au seuil défini.</p>
            </div>

            <div className="performance-level-card green-level">
              <span>VERT</span>
              <strong>Objectif atteint</strong>
              <p>Résultat conforme à l'objectif.</p>
            </div>

            <div className="performance-level-card violet-level">
              <span>VIOLET</span>
              <strong>Très bonne performance</strong>
              <p>Résultat supérieur à l'objectif.</p>
            </div>

            <div className="performance-level-card gold-level">
              <span>OR</span>
              <strong>Performance exceptionnelle</strong>
              <p>Résultat correspondant au niveau exceptionnel.</p>
            </div>
          </div>

          <div className="teams-information">
            <strong>Configuration des objectifs</strong>
            <p>
              Les seuils de chaque KPI devront être configurables selon le
              rôle de l'agent et la période d'évaluation. Les niveaux
              affichés ici représentent la classification prévue, pas
              des résultats réels.
            </p>
          </div>
        </section>

        <footer className="admin-footer">
          CALL CENTER MANAGER <span>•</span> Performances et KPI
        </footer>
      </section>
    </main>
  );
}
