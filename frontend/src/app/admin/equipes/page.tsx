
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  firstName?: string;
  lastName?: string;
  role?: string;
};

type AgentRole = "MAILING_AGENT" | "GOLD_CALLER";

type Agent = {
  id: number;
  firstName: string;
  lastName: string;
  role: AgentRole;
  email: string;
};

type Team = {
  id: number;
  name: string;
  members: Agent[];
  active: boolean;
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

const initialTeams: Team[] = [
  { id: 1, name: "TEAM-01", members: [], active: true },
  { id: 2, name: "TEAM-02", members: [], active: true },
  { id: 3, name: "TEAM-03", members: [], active: true },
  { id: 4, name: "TEAM-04", members: [], active: true },
  { id: 5, name: "TEAM-05", members: [], active: true },
];

export default function EquipesPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [agentForm, setAgentForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "MAILING_AGENT" as AgentRole,
  });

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

  const totalMailing = teams.reduce(
    (total, team) =>
      total +
      team.members.filter((member) => member.role === "MAILING_AGENT").length,
    0
  );

  const totalGold = teams.reduce(
    (total, team) =>
      total +
      team.members.filter((member) => member.role === "GOLD_CALLER").length,
    0
  );

  const filteredTeams = useMemo(() => {
    return teams.filter((team) => {
      const matchesSearch = team.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const mailingCount = team.members.filter(
        (member) => member.role === "MAILING_AGENT"
      ).length;

      const goldCount = team.members.filter(
        (member) => member.role === "GOLD_CALLER"
      ).length;

      const matchesFilter =
        filter === "ALL" ||
        (filter === "COMPLETE" && mailingCount === 2 && goldCount === 1) ||
        (filter === "INCOMPLETE" && (mailingCount < 2 || goldCount < 1));

      return matchesSearch && matchesFilter;
    });
  }, [teams, search, filter]);

  function openAddModal(team: Team) {
    setSelectedTeam(team);
    setAgentForm({
      firstName: "",
      lastName: "",
      email: "",
      role: "MAILING_AGENT",
    });
    setModalOpen(true);
  }

  function addAgent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedTeam) return;

    const currentTeam = teams.find((team) => team.id === selectedTeam.id);
    if (!currentTeam) return;

    const roleCount = currentTeam.members.filter(
      (member) => member.role === agentForm.role
    ).length;

    const limit = agentForm.role === "MAILING_AGENT" ? 2 : 1;

    if (roleCount >= limit) {
      alert("La capacité maximale pour ce rôle est déjà atteinte.");
      return;
    }

    const newAgent: Agent = {
      id: Date.now(),
      firstName: agentForm.firstName.trim(),
      lastName: agentForm.lastName.trim(),
      email: agentForm.email.trim(),
      role: agentForm.role,
    };

    setTeams((previous) =>
      previous.map((team) =>
        team.id === selectedTeam.id
          ? { ...team, members: [...team.members, newAgent] }
          : team
      )
    );

    setModalOpen(false);
  }

  function removeAgent(teamId: number, agentId: number) {
    const confirmed = window.confirm(
      "Voulez-vous vraiment retirer cet agent de cette équipe ?"
    );

    if (!confirmed) return;

    setTeams((previous) =>
      previous.map((team) =>
        team.id === teamId
          ? {
              ...team,
              members: team.members.filter((member) => member.id !== agentId),
            }
          : team
      )
    );
  }

  function toggleTeam(teamId: number) {
    setTeams((previous) =>
      previous.map((team) =>
        team.id === teamId ? { ...team, active: !team.active } : team
      )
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
                item.href === "/admin/equipes" ? "active" : ""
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
            <span className="admin-eyebrow">ADMINISTRATION / ÉQUIPES</span>
            <h1>Gestion des équipes</h1>
            <p>Organisation des agents et répartition des effectifs.</p>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span>ORGANISATION DU CENTRE</span>
            <h2>Gestion des 5 équipes</h2>
            <p>
              Chaque équipe peut accueillir 2 agents Mailing et 1 agent
              Gold Caller.
            </p>
          </div>
          <div className="admin-welcome-symbol">♧</div>
        </section>

        <section className="admin-section">
          <div className="admin-stats-grid">
            <article className="admin-stat-card">
              <span className="admin-stat-icon">♧</span>
              <span>Équipes configurées</span>
              <strong>{teams.length}</strong>
              <small>Équipes prévues</small>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">♙</span>
              <span>Agents Mailing</span>
              <strong>{totalMailing} / 10</strong>
              <small>Capacité totale</small>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">☎</span>
              <span>Agents Gold Caller</span>
              <strong>{totalGold} / 5</strong>
              <small>Capacité totale</small>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon">◎</span>
              <span>Effectif total</span>
              <strong>{totalMailing + totalGold} / 15</strong>
              <small>Places occupées</small>
            </article>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">STRUCTURE DES ÉQUIPES</span>
              <h2>Liste des équipes</h2>
            </div>
            <span className="admin-coming">Mode provisoire</span>
          </div>

          <div className="teams-toolbar">
            <input
              type="search"
              placeholder="Rechercher une équipe..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="ALL">Toutes les équipes</option>
              <option value="COMPLETE">Équipes complètes</option>
              <option value="INCOMPLETE">Équipes incomplètes</option>
            </select>
          </div>

          <div className="teams-grid">
            {filteredTeams.map((team) => {
              const mailing = team.members.filter(
                (member) => member.role === "MAILING_AGENT"
              );

              const gold = team.members.filter(
                (member) => member.role === "GOLD_CALLER"
              );

              const complete = mailing.length === 2 && gold.length === 1;

              return (
                <article className="team-management-card" key={team.id}>
                  <div className="team-management-header">
                    <div>
                      <span className="admin-eyebrow">ÉQUIPE</span>
                      <h3>{team.name}</h3>
                    </div>
                    <span
                      className={`team-state ${
                        team.active ? "team-active" : "team-inactive"
                      }`}
                    >
                      {team.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="team-capacity">
                    <div>
                      <span>Agents Mailing</span>
                      <strong>{mailing.length} / 2</strong>
                    </div>
                    <div className="team-progress">
                      <span
                        style={{
                          width: `${(mailing.length / 2) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="team-capacity">
                    <div>
                      <span>Agents Gold Caller</span>
                      <strong>{gold.length} / 1</strong>
                    </div>
                    <div className="team-progress">
                      <span
                        style={{
                          width: `${gold.length * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="team-members">
                    <h4>Membres de l'équipe</h4>

                    {team.members.length === 0 ? (
                      <p className="team-no-members">
                        Aucun agent affecté pour le moment.
                      </p>
                    ) : (
                      team.members.map((member) => (
                        <div className="team-member" key={member.id}>
                          <div className="team-member-avatar">
                            {member.firstName.charAt(0).toUpperCase()}
                          </div>
                          <div className="team-member-info">
                            <strong>
                              {member.firstName} {member.lastName}
                            </strong>
                            <span>
                              {member.role === "MAILING_AGENT"
                                ? "Agent Mailing"
                                : "Agent Gold Caller"}
                            </span>
                          </div>
                          <button
                            type="button"
                            title="Retirer de l'équipe"
                            onClick={() => removeAgent(team.id, member.id)}
                          >
                            ×
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="team-card-footer">
                    <span className={complete ? "team-complete" : ""}>
                      {complete ? "Équipe complète" : "Places disponibles"}
                    </span>
                    <button
                      type="button"
                      disabled={!team.active}
                      onClick={() => openAddModal(team)}
                    >
                      + Ajouter un agent
                    </button>
                  </div>

                  <button
                    type="button"
                    className="team-toggle-button"
                    onClick={() => toggleTeam(team.id)}
                  >
                    {team.active
                      ? "Désactiver l'équipe"
                      : "Réactiver l'équipe"}
                  </button>
                </article>
              );
            })}
          </div>

          {filteredTeams.length === 0 && (
            <div className="admin-panel admin-placeholder-panel">
              <strong>Aucune équipe trouvée</strong>
              <p>Modifiez votre recherche ou votre filtre.</p>
            </div>
          )}
        </section>

        <div className="teams-information">
          <strong>Information importante</strong>
          <p>
            Les affectations effectuées sur cette page sont uniquement
            provisoires. Elles ne modifient pas encore les comptes réels
            des agents dans la base de données.
          </p>
        </div>

        <footer className="admin-footer">
          CALL CENTER MANAGER <span>•</span> Gestion des équipes
        </footer>
      </section>

      {modalOpen && selectedTeam && (
        <div
          className="team-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModalOpen(false);
            }
          }}
        >
          <form className="team-modal" onSubmit={addAgent}>
            <div className="team-modal-header">
              <div>
                <span className="admin-eyebrow">AFFECTATION</span>
                <h2>Ajouter un agent</h2>
                <p>Équipe : {selectedTeam.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
              >
                ×
              </button>
            </div>

            <label htmlFor="team-firstname">Prénom</label>
            <input
              id="team-firstname"
              required
              value={agentForm.firstName}
              onChange={(event) =>
                setAgentForm({
                  ...agentForm,
                  firstName: event.target.value,
                })
              }
              placeholder="Prénom de l'agent"
            />

            <label htmlFor="team-lastname">Nom</label>
            <input
              id="team-lastname"
              required
              value={agentForm.lastName}
              onChange={(event) =>
                setAgentForm({
                  ...agentForm,
                  lastName: event.target.value,
                })
              }
              placeholder="Nom de l'agent"
            />

            <label htmlFor="team-email">Adresse e-mail</label>
            <input
              id="team-email"
              type="email"
              required
              value={agentForm.email}
              onChange={(event) =>
                setAgentForm({
                  ...agentForm,
                  email: event.target.value,
                })
              }
              placeholder="agent@exemple.com"
            />

            <label htmlFor="team-role">Rôle</label>
            <select
              id="team-role"
              value={agentForm.role}
              onChange={(event) =>
                setAgentForm({
                  ...agentForm,
                  role: event.target.value as AgentRole,
                })
              }
            >
              <option value="MAILING_AGENT">Agent Mailing</option>
              <option value="GOLD_CALLER">Agent Gold Caller</option>
            </select>

            <div className="team-modal-actions">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
              >
                Annuler
              </button>
              <button type="submit">Ajouter à l'équipe</button>
            </div>

            <p className="team-modal-note">
              Mode provisoire : cet agent ne sera pas créé dans la base
              de données.
            </p>
          </form>
        </div>
      )}
    </main>
  );
}
