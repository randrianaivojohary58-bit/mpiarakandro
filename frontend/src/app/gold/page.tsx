"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function GoldPage() {
  const router = useRouter();
  const [user, setUser] = useState<{
    firstName?: string;
    lastName?: string;
    role?: string;
  } | null>(null);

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

  return (
    <main className="gold-layout">
      <aside className="gold-sidebar">
        <div className="gold-brand">
          <span className="gold-brand-icon">CC</span>
          <div>
            <strong>CALL CENTER</strong>
            <small>MANAGER</small>
          </div>
        </div>

        <div className="gold-user">
          <div className="gold-avatar">
            {user?.firstName?.charAt(0).toUpperCase() || "G"}
          </div>
          <div>
            <strong>
              {user ? `${user.firstName || ""} ${user.lastName || ""}` : "Chargement..."}
            </strong>
            <span>Gold Caller</span>
          </div>
        </div>

        <div className="gold-nav-label">ESPACE DE TRAVAIL</div>

        <nav className="gold-nav">
          <a className="active" href="#dashboard">Vue générale</a>
          <a href="#calls">Appels</a>
          <a href="#lives">Sessions Live</a>
          <a href="#payments">Paiements</a>
          <a href="#performance">Performances</a>
        </nav>

        <div className="gold-sidebar-bottom">
          <button type="button" onClick={logout}>
            <span>↪</span> Se déconnecter
          </button>
        </div>
      </aside>

      <section className="gold-content" id="dashboard">
        <header className="gold-header">
          <div>
            <span className="gold-eyebrow">TABLEAU DE BORD</span>
            <h1>Espace Gold Caller</h1>
            <p>Gérez vos appels, vos sessions Live et le suivi des paiements.</p>
          </div>
          <div className="gold-header-right">
            <span className="gold-status-dot" />
            <span>Session connectée</span>
          </div>
        </header>

        <section className="gold-welcome">
          <div>
            <span>ESPACE GOLD</span>
            <h2>Bienvenue{user?.firstName ? `, ${user.firstName}` : ""} !</h2>
            <p>
              Retrouvez ici vos activités commerciales et vos outils de travail.
            </p>
          </div>
          <div className="gold-welcome-symbol">G</div>
        </section>

        <section className="gold-kpi-grid" id="performance">
          <article className="gold-kpi-card">
            <span className="gold-kpi-icon">☎</span>
            <span className="gold-kpi-label">Appels effectués</span>
            <strong>—</strong>
            <small>Données en attente d'intégration</small>
          </article>

          <article className="gold-kpi-card">
            <span className="gold-kpi-icon">◉</span>
            <span className="gold-kpi-label">Sessions Live</span>
            <strong>—</strong>
            <small>Données en attente d'intégration</small>
          </article>

          <article className="gold-kpi-card">
            <span className="gold-kpi-icon">◆</span>
            <span className="gold-kpi-label">Ventes réalisées</span>
            <strong>—</strong>
            <small>Données en attente d'intégration</small>
          </article>

          <article className="gold-kpi-card">
            <span className="gold-kpi-icon">₣</span>
            <span className="gold-kpi-label">Paiements confirmés</span>
            <strong>—</strong>
            <small>Données en attente d'intégration</small>
          </article>
        </section>

        <section className="gold-main-grid">
          <article className="gold-panel" id="calls">
            <div className="gold-panel-heading">
              <div>
                <span className="gold-eyebrow">ACTIVITÉ</span>
                <h2>Mes appels</h2>
              </div>
              <span className="gold-coming">À connecter</span>
            </div>
            <div className="gold-empty">
              <div className="gold-empty-icon">☎</div>
              <strong>Aucun appel disponible</strong>
              <p>
                La liste des prospects à appeler sera affichée ici après
                l'intégration du module Gold.
              </p>
            </div>
          </article>

          <article className="gold-panel" id="lives">
            <div className="gold-panel-heading">
              <div>
                <span className="gold-eyebrow">PLATEFORME</span>
                <h2>Sessions Live</h2>
              </div>
              <span className="gold-coming">À connecter</span>
            </div>
            <div className="gold-live-box">
              <div className="gold-live-icon">◉</div>
              <strong>LiveCreators</strong>
              <p>
                Le suivi des sessions Live sera disponible après la mise en
                place de l'intégration.
              </p>
              <button type="button" disabled>
                Démarrer une session
              </button>
            </div>
          </article>
        </section>

        <section className="gold-panel gold-tools-panel" id="payments">
          <div className="gold-panel-heading">
            <div>
              <span className="gold-eyebrow">OUTILS COMMERCIAUX</span>
              <h2>Actions rapides</h2>
            </div>
            <span className="gold-coming">Intégration à venir</span>
          </div>

          <div className="gold-tools-grid">
            <button type="button" disabled>
              <span>↗</span>
              <strong>Envoyer un lien de paiement</strong>
              <small>Disponible après intégration</small>
            </button>

            <button type="button" disabled>
              <span>▧</span>
              <strong>Envoyer des photos</strong>
              <small>Disponible après intégration</small>
            </button>

            <button type="button" disabled>
              <span>▶</span>
              <strong>Envoyer des vidéos</strong>
              <small>Disponible après intégration</small>
            </button>

            <button type="button" disabled>
              <span>✓</span>
              <strong>Vérifier un paiement</strong>
              <small>Disponible après intégration</small>
            </button>
          </div>
        </section>

        <footer className="gold-footer">
          CALL CENTER MANAGER <span>•</span> Espace Gold Caller
        </footer>
      </section>
    </main>
  );
}
