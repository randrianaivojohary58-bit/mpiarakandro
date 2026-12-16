"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Agent = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "MAILING_AGENT" | "GOLD_CALLER";
  team: string;
  active: boolean;
};

type AgentForm = {
  firstName: string;
  lastName: string;
  email: string;
  role: "MAILING_AGENT" | "GOLD_CALLER";
  team: string;
};

const emptyForm: AgentForm = {
  firstName: "",
  lastName: "",
  email: "",
  role: "MAILING_AGENT",
  team: "",
};

const teams = ["TEAM-01", "TEAM-02", "TEAM-03", "TEAM-04", "TEAM-05"];

export default function AdminAgentsPage() {
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [teamFilter, setTeamFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AgentForm>(emptyForm);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    const storedUser = sessionStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role !== "ADMIN") {
        router.replace("/");
        return;
      }

      setAuthorized(true);
    } catch {
      sessionStorage.clear();
      router.replace("/");
    }
  }, [router]);

  const filteredAgents = agents.filter((agent) => {
    const fullName = `${agent.firstName} ${agent.lastName}`.toLowerCase();
    const matchesSearch =
      fullName.includes(search.toLowerCase()) ||
      agent.email.toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter === "ALL" || agent.role === roleFilter;
    const matchesTeam = teamFilter === "ALL" || agent.team === teamFilter;
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ACTIVE" && agent.active) ||
      (statusFilter === "INACTIVE" && !agent.active);

    return matchesSearch && matchesRole && matchesTeam && matchesStatus;
  });

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setNotice("");
    setModalOpen(true);
  }

  function openEdit(agent: Agent) {
    setEditingId(agent.id);
    setForm({
      firstName: agent.firstName,
      lastName: agent.lastName,
      email: agent.email,
      role: agent.role,
      team: agent.team,
    });
    setNotice("");
    setModalOpen(true);
  }

  function saveDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      return;
    }

    if (editingId !== null) {
      setAgents((current) =>
        current.map((agent) =>
          agent.id === editingId
            ? {
                ...agent,
                ...form,
              }
            : agent,
        ),
      );
      setNotice("Modification appliquée à l'aperçu local uniquement.");
    } else {
      setAgents((current) => [
        ...current,
        {
          id: Date.now(),
          ...form,
          active: true,
        },
      ]);
      setNotice("Brouillon ajouté à l'aperçu local uniquement.");
    }

    setModalOpen(false);
    setForm(emptyForm);
  }

  function toggleStatus(id: number) {
    setAgents((current) =>
      current.map((agent) =>
        agent.id === id ? { ...agent, active: !agent.active } : agent,
      ),
    );
  }

  function logout() {
    sessionStorage.clear();
    router.replace("/");
  }

  if (!authorized) {
    return <main className="admin-loading">Vérification des accès...</main>;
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
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administration</strong>
            <span>Administrateur</span>
          </div>
        </div>

        <div className="admin-nav-label">ESPACE ADMINISTRATION</div>

        <nav className="admin-nav">
          <a href="/admin"><span>▦</span> Tableau de bord</a>
          <a className="active" href="/admin/agents"><span>♙</span> Gestion des agents</a>
          <a href="/admin/equipes"><span>♧</span> Gestion des équipes</a>
          <a href="/admin/performances"><span>▥</span> Performances et KPI</a>
          <a href="/admin/transferts"><span>⇄</span> Transferts</a>
          <a href="/admin/presences"><span>◷</span> Présences et horaires</a>
          <a href="/admin/parametres"><span>⚙</span> Paramètres</a>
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
            <span className="admin-eyebrow">RESSOURCES HUMAINES</span>
            <h1>Gestion des agents</h1>
            <p>Administration des comptes et affectations aux équipes.</p>
          </div>

          <button className="agents-primary-button" onClick={openCreate}>
            + Ajouter un agent
          </button>
        </header>

        <div className="agents-warning">
          <strong>Mode aperçu</strong>
          <span>
            Les modifications effectuées ici ne sont pas enregistrées dans la
            base de données. La connexion au backend sera réalisée ensuite.
          </span>
        </div>

        <section className="agents-summary">
          <article className="admin-stat-card">
            <span className="admin-stat-icon">♙</span>
            <span>Total des agents affichés</span>
            <strong>{agents.length}</strong>
            <small>Aperçu local</small>
          </article>
          <article className="admin-stat-card">
            <span className="admin-stat-icon">✉</span>
            <span>Agents Mailing</span>
            <strong>{agents.filter((a) => a.role === "MAILING_AGENT").length}</strong>
            <small>Aperçu local</small>
          </article>
          <article className="admin-stat-card">
            <span className="admin-stat-icon">☎</span>
            <span>Agents Gold Caller</span>
            <strong>{agents.filter((a) => a.role === "GOLD_CALLER").length}</strong>
            <small>Aperçu local</small>
          </article>
          <article className="admin-stat-card">
            <span className="admin-stat-icon">●</span>
            <span>Agents actifs</span>
            <strong>{agents.filter((a) => a.active).length}</strong>
            <small>Aperçu local</small>
          </article>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">ANNUAIRE DU PERSONNEL</span>
              <h2>Liste des agents</h2>
            </div>
            <span className="admin-coming">{filteredAgents.length} résultat(s)</span>
          </div>

          <div className="agents-filters">
            <input
              type="search"
              placeholder="Rechercher un nom ou un e-mail..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Rechercher un agent"
            />

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
              aria-label="Filtrer par rôle"
            >
              <option value="ALL">Tous les rôles</option>
              <option value="MAILING_AGENT">Mailing</option>
              <option value="GOLD_CALLER">Gold Caller</option>
            </select>

            <select
              value={teamFilter}
              onChange={(event) => setTeamFilter(event.target.value)}
              aria-label="Filtrer par équipe"
            >
              <option value="ALL">Toutes les équipes</option>
              {teams.map((team) => (
                <option key={team} value={team}>{team}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filtrer par statut"
            >
              <option value="ALL">Tous les statuts</option>
              <option value="ACTIVE">Actifs</option>
              <option value="INACTIVE">Inactifs</option>
            </select>
          </div>

          <div className="agents-table-wrapper">
            <table className="agents-table">
              <thead>
                <tr>
                  <th>AGENT</th>
                  <th>RÔLE</th>
                  <th>ÉQUIPE</th>
                  <th>STATUT</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredAgents.map((agent) => (
                  <tr key={agent.id}>
                    <td>
                      <strong>{agent.firstName} {agent.lastName}</strong>
                      <small>{agent.email}</small>
                    </td>
                    <td>
                      {agent.role === "MAILING_AGENT" ? "Mailing" : "Gold Caller"}
                    </td>
                    <td>{agent.team || "Non affecté"}</td>
                    <td>
                      <span className={`agents-status ${agent.active ? "is-active" : "is-inactive"}`}>
                        {agent.active ? "Actif" : "Inactif"}
                      </span>
                    </td>
                    <td>
                      <div className="agents-row-actions">
                        <button type="button" onClick={() => openEdit(agent)}>
                          Modifier
                        </button>
                        <button type="button" onClick={() => toggleStatus(agent.id)}>
                          {agent.active ? "Désactiver" : "Activer"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredAgents.length === 0 && (
                  <tr>
                    <td colSpan={5}>
                      <div className="agents-empty">
                        <span>♙</span>
                        <strong>Aucun agent à afficher</strong>
                        <p>
                          Aucun compte réel n'est encore chargé. Vous pouvez
                          ajouter un brouillon pour tester l'interface.
                        </p>
                        <button type="button" onClick={openCreate}>
                          Ajouter un brouillon
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {notice && <p className="agents-notice">{notice}</p>}

        <footer className="admin-footer">
          CALL CENTER MANAGER <span>•</span> Gestion des agents
        </footer>
      </section>

      {modalOpen && (
        <div className="agents-modal-backdrop" onMouseDown={() => setModalOpen(false)}>
          <section
            className="agents-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="agents-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="agents-modal-header">
              <div>
                <span className="admin-eyebrow">GESTION DU PERSONNEL</span>
                <h2 id="agents-modal-title">
                  {editingId === null ? "Ajouter un agent" : "Modifier l'agent"}
                </h2>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} aria-label="Fermer">
                ×
              </button>
            </div>

            <form onSubmit={saveDraft}>
              <div className="agents-form-grid">
                <label>
                  Prénom
                  <input
                    required
                    value={form.firstName}
                    onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                    placeholder="Prénom"
                  />
                </label>

                <label>
                  Nom
                  <input
                    required
                    value={form.lastName}
                    onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                    placeholder="Nom"
                  />
                </label>

                <label className="agents-form-full">
                  Adresse e-mail
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm({ ...form, email: event.target.value })}
                    placeholder="agent@exemple.com"
                  />
                </label>

                <label>
                  Rôle
                  <select
                    value={form.role}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        role: event.target.value as AgentForm["role"],
                      })
                    }
                  >
                    <option value="MAILING_AGENT">Agent Mailing</option>
                    <option value="GOLD_CALLER">Agent Gold Caller</option>
                  </select>
                </label>

                <label>
                  Équipe
                  <select
                    value={form.team}
                    onChange={(event) => setForm({ ...form, team: event.target.value })}
                  >
                    <option value="">Non affecté</option>
                    {teams.map((team) => (
                      <option key={team} value={team}>{team}</option>
                    ))}
                  </select>
                </label>
              </div>

              <p className="agents-form-note">
                Ce formulaire crée ou modifie uniquement un brouillon local.
                Aucun compte utilisateur réel n'est créé.
              </p>

              <div className="agents-modal-actions">
                <button type="button" onClick={() => setModalOpen(false)}>
                  Annuler
                </button>
                <button type="submit" className="agents-primary-button">
                  {editingId === null ? "Ajouter le brouillon" : "Enregistrer l'aperçu"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
