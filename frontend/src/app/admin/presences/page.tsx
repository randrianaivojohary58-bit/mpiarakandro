
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  firstName?: string;
  lastName?: string;
  role?: string;
};

type AttendanceStatus = "PRESENT" | "LATE" | "ABSENT" | "PENDING";

type Attendance = {
  id: string;
  name: string;
  role: string;
  team: string;
  shift: string;
  checkIn: string | null;
  status: AttendanceStatus;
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

const shifts = [
  { id: "T1", name: "Tranche 1", start: "10:00", end: "12:00" },
  { id: "T2", name: "Tranche 2", start: "13:00", end: "15:00" },
  { id: "T3", name: "Tranche 3", start: "15:15", end: "17:00" },
  { id: "T4", name: "Tranche 4", start: "17:15", end: "19:00" },
];

const teams = ["TEAM-01", "TEAM-02", "TEAM-03", "TEAM-04", "TEAM-05"];

export default function PresencesPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [attendances] = useState<Attendance[]>([]);
  const [selectedTeam, setSelectedTeam] = useState("ALL");
  const [selectedShift, setSelectedShift] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [search, setSearch] = useState("");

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

  const filteredAttendances = useMemo(() => {
    return attendances.filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesTeam =
        selectedTeam === "ALL" || item.team === selectedTeam;

      const matchesShift =
        selectedShift === "ALL" || item.shift === selectedShift;

      const matchesStatus =
        selectedStatus === "ALL" || item.status === selectedStatus;

      return matchesSearch && matchesTeam && matchesShift && matchesStatus;
    });
  }, [attendances, search, selectedTeam, selectedShift, selectedStatus]);

  const presentCount = attendances.filter(
    (item) => item.status === "PRESENT"
  ).length;

  const lateCount = attendances.filter(
    (item) => item.status === "LATE"
  ).length;

  const absentCount = attendances.filter(
    (item) => item.status === "ABSENT"
  ).length;

  const pendingCount = attendances.filter(
    (item) => item.status === "PENDING"
  ).length;

  function getStatusLabel(status: AttendanceStatus) {
    switch (status) {
      case "PRESENT":
        return "Présent";
      case "LATE":
        return "En retard";
      case "ABSENT":
        return "Absent";
      default:
        return "Non pointé";
    }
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
                item.href === "/admin/presences" ? "active" : ""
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
              ADMINISTRATION / PRÉSENCES
            </span>
            <h1>Présences et horaires</h1>
            <p>
              Suivi des horaires de travail et des pointages des agents.
            </p>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span>SUIVI DU PERSONNEL</span>
            <h2>
              Bonjour{user?.firstName ? `, ${user.firstName}` : ""}
            </h2>
            <p>
              Consultez les horaires de travail et le statut de présence
              des agents des cinq équipes.
            </p>
          </div>
          <div className="admin-welcome-symbol">◷</div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">VUE QUOTIDIENNE</span>
              <h2>État des présences</h2>
            </div>
            <span className="admin-coming">Données à connecter</span>
          </div>

          <div className="admin-stats-grid">
            {[
              {
                icon: "✓",
                label: "Présents",
                value: presentCount,
                description: "Agents pointés présents",
              },
              {
                icon: "◷",
                label: "En retard",
                value: lateCount,
                description: "Agents arrivés en retard",
              },
              {
                icon: "×",
                label: "Absents",
                value: absentCount,
                description: "Absences enregistrées",
              },
              {
                icon: "…",
                label: "Non pointés",
                value: pendingCount,
                description: "Pointages non disponibles",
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

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">ORGANISATION DU TRAVAIL</span>
              <h2>Planning des tranches horaires</h2>
            </div>
            <span className="admin-coming">Planning configuré</span>
          </div>

          <div className="shift-grid">
            {shifts.map((shift) => (
              <article className="shift-card" key={shift.id}>
                <div className="shift-card-top">
                  <span>{shift.id}</span>
                  <small>{shift.name}</small>
                </div>
                <strong>
                  {shift.start} – {shift.end}
                </strong>
                <p>Horaire de travail</p>
              </article>
            ))}
          </div>

          <div className="shift-total">
            <div>
              <span>Durée totale journalière</span>
              <strong>7 h 30</strong>
            </div>
            <p>
              Les horaires sont répartis en quatre tranches de travail.
            </p>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">CONTRÔLE DES POINTAGES</span>
              <h2>Registre des présences</h2>
              <p>
                Consultez les pointages par agent, équipe et tranche horaire.
              </p>
            </div>
            <span className="admin-coming">Données à connecter</span>
          </div>

          <div className="attendance-filters">
            <input
              type="search"
              placeholder="Rechercher un agent..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={selectedTeam}
              onChange={(event) => setSelectedTeam(event.target.value)}
            >
              <option value="ALL">Toutes les équipes</option>
              {teams.map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </select>

            <select
              value={selectedShift}
              onChange={(event) => setSelectedShift(event.target.value)}
            >
              <option value="ALL">Toutes les tranches</option>
              {shifts.map((shift) => (
                <option key={shift.id} value={shift.id}>
                  {shift.id}
                </option>
              ))}
            </select>

            <select
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
            >
              <option value="ALL">Tous les statuts</option>
              <option value="PRESENT">Présent</option>
              <option value="LATE">En retard</option>
              <option value="ABSENT">Absent</option>
              <option value="PENDING">Non pointé</option>
            </select>
          </div>

          <div className="attendance-table-wrapper">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>Fonction</th>
                  <th>Équipe</th>
                  <th>Tranche</th>
                  <th>Heure d'arrivée</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendances.map((item) => (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.role}</td>
                    <td>{item.team}</td>
                    <td>{item.shift}</td>
                    <td>{item.checkIn || "—"}</td>
                    <td>
                      <span
                        className={`attendance-status ${item.status.toLowerCase()}`}
                      >
                        {getStatusLabel(item.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredAttendances.length === 0 && (
              <div className="attendance-empty">
                <div className="attendance-empty-icon">◷</div>
                <h3>Aucun pointage disponible</h3>
                <p>
                  Les données de présence apparaîtront ici après la
                  connexion au système de pointage.
                </p>
              </div>
            )}
          </div>
        </section>

        <div className="attendance-notice">
          <strong>Information sur le pointage</strong>
          <p>
            Cette interface présente le planning et le suivi prévus.
            Les pointages réels et les éventuelles heures de sortie
            seront affichés après leur intégration au backend.
          </p>
        </div>

        <footer className="admin-footer">
          CALL CENTER MANAGER <span>•</span> Présences et horaires
        </footer>
      </section>
    </main>
  );
}
