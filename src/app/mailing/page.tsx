
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

type Prospect = {
  id: string;
  displayName: string;
  platform?: string | null;
  country?: string | null;
  language?: string | null;
  notes?: string | null;
  status: string;
  createdAt: string;
  firstContactAt?: string | null;
  lastActivityAt?: string | null;
  team: { id: string; name: string };
  createdBy: { id: string; firstName: string; lastName: string };
  ownerMailing?: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;
};

export default function MailingPage() {
  const router = useRouter();

  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [selected, setSelected] = useState<Prospect | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
const [platformFilter, setPlatformFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);

  const [displayName, setDisplayName] = useState("");
  const [platform, setPlatform] = useState("LiveCreators");
  const [country, setCountry] = useState("");
  const [language, setLanguage] = useState("Français");
  const [notes, setNotes] = useState("");

  async function loadProspects() {
    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      router.replace("/");
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `${API_URL}/prospects?page=1&limit=100`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        },
      );

      const data = await response.json();

      if (response.status === 401) {
        sessionStorage.clear();
        router.replace("/");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Impossible de charger les prospects.");
      }

      const list: Prospect[] = data.data || [];
      setProspects(list);

      setSelected((current) => {
        if (!current) return list[0] || null;
        return list.find((item) => item.id === current.id) || list[0] || null;
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erreur de connexion à l'API.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProspects();
    // Chargement initial de la liste.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredProspects = useMemo(() => {
  const value = search.trim().toLowerCase();

  return prospects.filter((prospect) => {
    const matchesSearch =
      !value ||
      [
        prospect.displayName,
        prospect.platform,
        prospect.country,
        prospect.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(value);

    const matchesStatus =
      statusFilter === "ALL" || prospect.status === statusFilter;

    const matchesPlatform =
      platformFilter === "ALL" || prospect.platform === platformFilter;

    return matchesSearch && matchesStatus && matchesPlatform;
  });
}, [prospects, search, statusFilter, platformFilter]);

const availablePlatforms = useMemo(
  () =>
    Array.from(
      new Set(
        prospects
          .map((prospect) => prospect.platform)
          .filter((platform): platform is string => Boolean(platform)),
      ),
    ).sort(),
  [prospects],
);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const token = sessionStorage.getItem("accessToken");
    if (!token) {
      router.replace("/");
      return;
    }

    setCreating(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/prospects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          displayName,
          platform,
          country,
          language,
          notes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "Création impossible.",
        );
      }

      setShowCreate(false);
      setDisplayName("");
      setCountry("");
      setNotes("");

      await loadProspects();

      if (data.prospect) {
        setSelected(data.prospect);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de création.");
    } finally {
      setCreating(false);
    }
  }

  function logout() {
    sessionStorage.clear();
    router.replace("/");
  }

  return (
    <main className="mailing-layout">
      <aside className="mailing-sidebar">
        <div className="sidebar-brand">
          <img
            src="/images/logo.webp"
            alt="Logo CALL CENTER MANAGER"
            className="mailing-brand-logo"
          />
          <span>CALL CENTER<br />MANAGER</span>
        </div>
        <div className="sidebar-user">
          Agent Mailing · Team 1
        </div>

        <h2 className="sidebar-heading">
          Indicateurs de performance
        </h2>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Conversations</span>
            <strong className="level-green">Vert</strong>
          </div>
          <div className="kpi-value">—</div>
          <div className="kpi-progress green-progress" />
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Relances faites</span>
            <strong className="level-red">Rouge</strong>
          </div>
          <div className="kpi-value">—</div>
          <div className="kpi-progress red-progress" />
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Ventes</span>
            <strong className="level-purple">Violet</strong>
          </div>
          <div className="kpi-value">—</div>
          <div className="kpi-progress purple-progress" />
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>Prospects traités</span>
            <strong className="level-gold">Gold</strong>
          </div>
          <div className="kpi-value">{prospects.length}</div>
          <div className="kpi-progress gold-progress" />
        </div>
      </aside>

      <section className="mailing-main">
        <header className="mailing-header">
          <div>
            <h1>Prospects et messages</h1>
            <p>Tranche T1 · 10 h 00 – 12 h 00</p>
          </div>
          <button
            className="refresh-button"
            onClick={loadProspects}
            type="button"
          >
            Actualiser
          </button>
        </header>

        {error && <div className="mailing-error">{error}</div>}

        <div className="mailing-workspace">
          <section className="prospect-list-panel">
            <input
              className="prospect-search"
              type="search"
              placeholder="Rechercher un prospect"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <div className="prospect-filters">
                <div className="prospect-results-count">
  {filteredProspects.length} prospect(s) trouvé(s)
</div>
  <select
    value={statusFilter}
    onChange={(event) => setStatusFilter(event.target.value)}
  >
    <option value="ALL">Tous les statuts</option>
    <option value="NEW">Nouveau</option>
    <option value="CONTACTED">Contacté</option>
    <option value="IN_PROGRESS">En cours</option>
    <option value="CONVERTED">Converti</option>
    <option value="LOST">Perdu</option>
    <option value="ARCHIVED">Archivé</option>
  </select>

  <select
    value={platformFilter}
    onChange={(event) => setPlatformFilter(event.target.value)}
  >
    <option value="ALL">Toutes les plateformes</option>
    {availablePlatforms.map((item) => (
      <option key={item} value={item}>
        {item}
      </option>
    ))}
  </select>

  <button
    type="button"
    onClick={() => {
      setSearch("");
      setStatusFilter("ALL");
      setPlatformFilter("ALL");
    }}
  >
    Réinitialiser
  </button>
</div>

            {loading ? (
              <div className="empty-state">Chargement des prospects...</div>
            ) : filteredProspects.length === 0 ? (
              <div className="empty-state">
                Aucun prospect trouvé.
              </div>
            ) : (
              <div className="prospect-list">
                {filteredProspects.map((prospect) => (
                  <button
                    type="button"
                    key={prospect.id}
                    className={`prospect-item ${
                      selected?.id === prospect.id ? "selected" : ""
                    }`}
                    onClick={() => setSelected(prospect)}
                  >
                    <div className="prospect-item-top">
                      <strong>{prospect.displayName}</strong>
                      <span>
                        {new Date(prospect.createdAt).toLocaleDateString(
                          "fr-FR",
                          { day: "2-digit", month: "2-digit" },
                        )}
                      </span>
                    </div>
                    <span className="prospect-preview">
                      {prospect.status === "NEW"
                        ? "Nouveau prospect"
                        : prospect.status.replaceAll("_", " ")}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="conversation-panel">
            {selected ? (
              <>
                <div className="conversation-header">
                  <div className="avatar">
                    {selected.displayName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2>{selected.displayName}</h2>
                    <p>
                      {selected.platform || "Plateforme non renseignée"}
                      {selected.country ? ` · ${selected.country}` : ""}
                    </p>
                  </div>
                </div>

                <div className="conversation-body">
                  <div className="conversation-info">
                    <span className="info-label">Statut</span>
                    <strong>{selected.status.replaceAll("_", " ")}</strong>
                    <span className="info-label">Équipe</span>
                    <strong>{selected.team.name}</strong>
                    <span className="info-label">Créé par</span>
                    <strong>
                      {selected.createdBy.firstName}{" "}
                      {selected.createdBy.lastName}
                    </strong>
                    <span className="info-label">Propriétaire</span>
                    <strong>
                      {selected.ownerMailing
                        ? `${selected.ownerMailing.firstName} ${selected.ownerMailing.lastName}`
                        : "En attente du premier contact"}
                    </strong>
                    {selected.notes && (
                      <>
                        <span className="info-label">Notes</span>
                        <strong>{selected.notes}</strong>
                      </>
                    )}
                  </div>

                  <div className="no-messages">
                    <div className="message-icon">✉</div>
                    <strong>Aucune conversation disponible</strong>
                    <p>
                      L'historique des messages sera affiché ici après
                      l'intégration du module de messagerie.
                    </p>
                  </div>
                </div>

                <div className="message-composer">
                  <input
                    type="text"
                    placeholder="La messagerie sera bientôt disponible"
                    disabled
                  />
                  <button type="button" disabled>
                    Envoyer
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-conversation">
                Sélectionnez un prospect pour afficher ses informations.
              </div>
            )}
          </section>

          <aside className="mailing-actions">
            <h3>Envoyer au prospect</h3>
            <button className="action-button gold-button" disabled>
              Envoyer un lien bancaire
            </button>
            <button className="action-button gold-button" disabled>
              Envoyer des photos
            </button>
            <button className="action-button gold-button" disabled>
              Envoyer des vidéos
            </button>

            <h3>Prospect</h3>
            <button
              className="action-button dark-button"
              onClick={() => setShowCreate(true)}
            >
              Nouveau prospect
            </button>
            <button className="action-button outline-button" disabled>
              Planifier une relance
            </button>
            <button className="action-button gold-button" disabled>
              Passer au Gold Caller
            </button>

            <h3>Vente</h3>
            <button className="action-button outline-button" disabled>
              Initier une vente
            </button>
            <button className="action-button outline-button" disabled>
              Voir le paiement
            </button>

            <h3>Session</h3>
            <button className="action-button outline-button" disabled>
              Ma pause
            </button>
            <button
              className="action-button logout-button"
              onClick={logout}
            >
              Se déconnecter
            </button>
          </aside>
        </div>
      </section>

      {showCreate && (
        <div className="modal-overlay">
          <form className="create-modal" onSubmit={handleCreate}>
            <div className="modal-heading">
              <h2>Nouveau prospect</h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            <label>Nom du prospect *</label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              maxLength={150}
              placeholder="Nom du prospect"
            />

            <label>Plateforme</label>
            <input
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              placeholder="LiveCreators"
            />

            <label>Pays</label>
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Madagascar"
            />

            <label>Langue</label>
            <input
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              placeholder="Français"
            />

            <label>Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Informations complémentaires"
              rows={3}
            />

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowCreate(false)}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="save-button"
                disabled={creating}
              >
                {creating ? "Création..." : "Créer le prospect"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
