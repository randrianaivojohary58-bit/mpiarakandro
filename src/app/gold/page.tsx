
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "./gold.css";

type GoldUser = {
  firstName?: string;
  lastName?: string;
  role?: string;
};

const performanceIndicators = [
  {
    id: "calls",
    icon: "☎",
    label: "Appels effectués",
    color: "red",
  },
  {
    id: "duration",
    icon: "◷",
    label: "Durée des appels",
    color: "purple",
  },
  {
    id: "response",
    icon: "◎",
    label: "Taux de réponse",
    color: "green",
  },
  {
    id: "sales",
    icon: "◆",
    label: "Ventes réalisées",
    color: "gold",
  },
];

export default function GoldPage() {
  const router = useRouter();

  const [user, setUser] = useState<GoldUser | null>(null);
  const [availability, setAvailability] = useState("Disponible");
  const [comment, setComment] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("accessToken");
    const storedUser = sessionStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);

      if (parsedUser.role !== "GOLD_CALLER") {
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

  const fullName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
    : "Chargement...";

  return (
    <main className="gold-layout">

      {/* SIDEBAR GAUCHE */}
      <aside className="gold-sidebar">

        <div className="gold-brand">
          <div className="gold-brand-icon">CC</div>
          <div>
            <strong>CALL CENTER</strong>
            <small>MANAGER</small>
          </div>
        </div>

        <div className="gold-profile">
          <div className="gold-avatar">
            {user?.firstName?.charAt(0).toUpperCase() || "G"}
          </div>
          <div className="gold-profile-info">
            <strong>{fullName}</strong>
            <span>Gold Caller</span>
            <small>Équipe commerciale</small>
          </div>
        </div>

        {/* INDICATEURS DE PERFORMANCE */}
        <div className="gold-sidebar-title">
          MES OBJECTIFS
        </div>

        <div className="gold-performance-list">
          {performanceIndicators.map((item) => (
            <article
              className={`gold-performance-card ${item.color}`}
              key={item.id}
            >
              <div className="gold-kpi-top">
                <span className="gold-kpi-icon">{item.icon}</span>
                <span className="gold-kpi-label">{item.label}</span>
              </div>

              <div className="gold-kpi-values">
                <strong>—</strong>
                <span>/ Objectif —</span>
              </div>

              <div className="gold-kpi-progress">
                <div className="gold-kpi-progress-bar" />
              </div>

              <div className="gold-kpi-bottom">
                <span>Progression</span>
                <strong>— %</strong>
              </div>
            </article>
          ))}
        </div>

        <div className="gold-sidebar-bottom">
          <button type="button" onClick={logout}>
            <span>↪</span> Se déconnecter
          </button>
        </div>
      </aside>

      {/* ZONE CENTRALE */}
      <section className="gold-main">

        <header className="gold-header">
          <div>
            <span className="gold-eyebrow">ESPACE COMMERCIAL</span>
            <h1>Tableau de bord Gold Caller</h1>
            <p>Gérez vos appels et vos sessions Live.</p>
          </div>

          <div className="gold-header-status">
            <span className="gold-status-dot" />
            Session connectée
          </div>
        </header>

        <section className="gold-welcome">
          <div>
            <span>BIENVENUE DANS VOTRE ESPACE</span>
            <h2>
              Bonjour{user?.firstName ? ` ${user.firstName}` : ""} !
            </h2>
            <p>
              Retrouvez vos activités commerciales et échangez avec votre équipe.
            </p>
          </div>
          <div className="gold-welcome-symbol">G</div>
        </section>

        {/* LIVE */}
        <section className="gold-panel gold-live-panel" id="lives">
          <div className="gold-panel-heading">
            <div>
              <span className="gold-eyebrow">PLATEFORME LIVE</span>
              <h2>Mon Live</h2>
            </div>
            <span className="gold-coming">En attente</span>
          </div>

          <div className="gold-live-content">
            <div className="gold-live-visual">
              <span>◉</span>
              <strong>LiveCreators</strong>
              <small>Votre espace de session Live</small>
            </div>

            <div className="gold-live-information">
              <div>
                <small>Statut de la session</small>
                <strong>Non démarrée</strong>
              </div>
              <div>
                <small>Appel en cours</small>
                <strong>Aucun appel actif</strong>
              </div>
              <button type="button" disabled>
                Démarrer mon Live
              </button>
            </div>
          </div>
        </section>

        {/* APPEL EN COURS */}
        <section className="gold-panel" id="calls">
          <div className="gold-panel-heading">
            <div>
              <span className="gold-eyebrow">COMMUNICATION</span>
              <h2>Appel en cours</h2>
            </div>
            <span className="gold-coming">À connecter</span>
          </div>

          <div className="gold-call-empty">
            <div className="gold-empty-icon">☎</div>
            <strong>Aucun appel actif</strong>
            <p>
              Les informations du prospect et le suivi de l'appel
              apparaîtront ici après l'intégration du module.
            </p>
          </div>
        </section>

        {/* COMMENTAIRES */}
        <section className="gold-panel gold-comments-panel">
          <div className="gold-panel-heading">
            <div>
              <span className="gold-eyebrow">COLLABORATION</span>
              <h2>Commentaires de l'équipe</h2>
            </div>
            <span className="gold-coming">À connecter</span>
          </div>

          <div className="gold-comment-types">
            <div className="gold-comment-item">
              <span className="gold-comment-avatar mailing-avatar">M</span>
              <div>
                <strong>Agent Mailing</strong>
                <p>
                  Les commentaires et informations transmis par les agents
                  Mailing seront affichés ici.
                </p>
              </div>
            </div>

            <div className="gold-comment-item">
              <span className="gold-comment-avatar admin-avatar">A</span>
              <div>
                <strong>Administration</strong>
                <p>
                  Les instructions et informations de l'administration
                  seront affichées ici.
                </p>
              </div>
            </div>
          </div>

          <div className="gold-comment-composer">
            <input
              type="text"
              placeholder="Écrire un commentaire..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled
            />
            <button type="button" disabled>
              Envoyer
            </button>
          </div>

          <small className="gold-integration-note">
            La messagerie sera activée après intégration backend.
          </small>
        </section>

        <footer className="gold-footer">
          CALL CENTER MANAGER <span>•</span> Espace Gold Caller
        </footer>
      </section>

      {/* PANNEAU DROIT */}
      <aside className="gold-actions-sidebar">

        <div className="gold-actions-heading">
          <span className="gold-eyebrow">ESPACE DE TRAVAIL</span>
          <h2>Actions commerciales</h2>
        </div>

        <section className="gold-action-group">
          <h3>PAIEMENTS</h3>

          <button type="button" disabled>
            <span>↗</span>
            <div>
              <strong>Envoyer un lien bancaire</strong>
              <small>Transmission du lien de paiement</small>
            </div>
          </button>

          <button type="button" disabled>
            <span>✓</span>
            <div>
              <strong>Résultat du paiement</strong>
              <small>Suivi de confirmation</small>
            </div>
          </button>
        </section>

        <section className="gold-action-group">
          <h3>CONTENUS</h3>

          <button type="button" disabled>
            <span>▧</span>
            <div>
              <strong>Envoyer des photos</strong>
              <small>Partage de médias</small>
            </div>
          </button>

          <button type="button" disabled>
            <span>▶</span>
            <div>
              <strong>Envoyer des vidéos</strong>
              <small>Partage de vidéos</small>
            </div>
          </button>
        </section>

        <section className="gold-action-group">
          <h3>DISPONIBILITÉ</h3>

          <label htmlFor="gold-availability">Mon statut</label>
          <select
            id="gold-availability"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
          >
            <option>Disponible</option>
            <option>En pause</option>
            <option>Occupé</option>
          </select>

          <p className="gold-availability-note">
            Ce statut est uniquement visuel pour le moment.
          </p>
        </section>

        <div className="gold-actions-footer">
          <span className="gold-status-dot" />
          Compte connecté
        </div>
      </aside>

    </main>
  );
}
