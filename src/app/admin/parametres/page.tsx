
"use client";

import { useEffect, useState } from "react";

type User = {
  firstName?: string;
  lastName?: string;
  role?: string;
};


const initialKpis = [
  { id: "mailing-prospects", role: "MAILING", label: "Prospects créés", target: 20 },
  { id: "mailing-contacts", role: "MAILING", label: "Premiers contacts", target: 15 },
  { id: "mailing-active", role: "MAILING", label: "Conversations actives", target: 10 },
  { id: "mailing-relances", role: "MAILING", label: "Relances effectuées", target: 15 },
  { id: "mailing-replies", role: "MAILING", label: "Réponses reçues", target: 10 },
  { id: "mailing-conversions", role: "MAILING", label: "Conversions", target: 3 },
  { id: "gold-calls", role: "GOLD", label: "Appels effectués", target: 20 },
  { id: "gold-success", role: "GOLD", label: "Appels aboutis", target: 10 },
  { id: "gold-lives", role: "GOLD", label: "Lives réalisés", target: 2 },
  { id: "gold-links", role: "GOLD", label: "Liens de paiement envoyés", target: 5 },
  { id: "gold-payments", role: "GOLD", label: "Paiements confirmés", target: 3 },
  { id: "gold-sales", role: "GOLD", label: "Ventes réalisées", target: 3 },
];

const teams = ["TEAM-01", "TEAM-02", "TEAM-03", "TEAM-04", "TEAM-05"];

export default function ParametresPage() {

  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState("general");
  const [kpis, setKpis] = useState(initialKpis);
  const [savedMessage, setSavedMessage] = useState("");

  const [levels, setLevels] = useState({
    green: 100,
    violet: 120,
    gold: 150,
  });

  const [systemName, setSystemName] = useState("CALL CENTER MANAGER");
  const [maxMailing, setMaxMailing] = useState(2);
  const [maxGold, setMaxGold] = useState(1);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (!storedUser) return;

    try {
      setUser(JSON.parse(storedUser));
    } catch {
      setUser(null);
    }
  }, []);


  function updateKpi(id: string, value: number) {
    setKpis((current) =>
      current.map((item) =>
        item.id === id ? { ...item, target: value } : item
      )
    );
  }

  function showSavedMessage() {
    setSavedMessage(
      "Modifications appliquées temporairement à cette interface. Elles ne sont pas enregistrées en base de données."
    );
  }

  return (
    <>

        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">
              ADMINISTRATION / CONFIGURATION
            </span>
            <h1>Paramètres</h1>
            <p>Configuration générale du centre d'appels.</p>
          </div>
        </header>

        <section className="admin-welcome">
          <div>
            <span>CONFIGURATION DU SYSTÈME</span>
            <h2>
              Bonjour{user?.firstName ? `, ${user.firstName}` : ""}
            </h2>
            <p>
              Gérez les paramètres généraux, les équipes, les rôles
              et les objectifs de performance.
            </p>
          </div>
          <div className="admin-welcome-symbol">⚙</div>
        </section>

        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-eyebrow">CENTRE DE CONFIGURATION</span>
              <h2>Paramètres du système</h2>
            </div>
            <span className="admin-coming">Configuration provisoire</span>
          </div>

          <div className="settings-tabs">
            {[
              { id: "general", label: "Général", icon: "⚙" },
              { id: "roles", label: "Rôles et permissions", icon: "♙" },
              { id: "teams", label: "Équipes", icon: "♧" },
              { id: "kpi", label: "Objectifs KPI", icon: "▥" },
              { id: "levels", label: "Niveaux", icon: "◎" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeTab === tab.id ? "active" : ""}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSavedMessage("");
                }}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "general" && (
            <div className="settings-panel">
              <div className="settings-panel-heading">
                <div>
                  <h3>Paramètres généraux</h3>
                  <p>Informations principales de l'application.</p>
                </div>
              </div>

              <div className="settings-form-grid">
                <div className="settings-field full">
                  <label htmlFor="system-name">Nom de l'application</label>
                  <input
                    id="system-name"
                    value={systemName}
                    onChange={(event) => setSystemName(event.target.value)}
                  />
                </div>

                <div className="settings-field">
                  <label>Technologie frontend</label>
                  <input value="Next.js / TypeScript" readOnly />
                </div>

                <div className="settings-field">
                  <label>Technologie backend</label>
                  <input value="NestJS / TypeScript" readOnly />
                </div>

                <div className="settings-field full">
                  <label>Base de données</label>
                  <input value="PostgreSQL" readOnly />
                </div>
              </div>
            </div>
          )}

          {activeTab === "roles" && (
            <div className="settings-panel">
              <div className="settings-panel-heading">
                <div>
                  <h3>Rôles et responsabilités</h3>
                  <p>
                    Présentation des permissions prévues pour chaque rôle.
                  </p>
                </div>
              </div>

              <div className="settings-role-list">
                <article className="settings-role-card">
                  <div className="settings-role-title">
                    <span className="settings-role-icon admin-role">A</span>
                    <div>
                      <strong>Administrateur</strong>
                      <small>ADMIN</small>
                    </div>
                  </div>
                  <ul>
                    <li>Gestion des agents et des comptes.</li>
                    {/* <li>Gestion des équipes et des transferts.</li> */}
                    <li>Consultation des performances et présences.</li>
                    <li>Configuration des objectifs et paramètres.</li>
                  </ul>
                </article>

                <article className="settings-role-card">
                  <div className="settings-role-title">
                    <span className="settings-role-icon mailing-role">M</span>
                    <div>
                      <strong>Agent Mailing</strong>
                      <small>MAILING_AGENT</small>
                    </div>
                  </div>
                  <ul>
                    <li>Création et gestion de ses prospects.</li>
                    <li>Gestion de ses conversations écrites.</li>
                    <li>Relance de ses propres prospects.</li>
                    <li>Demande de transfert de prospect.</li>
                  </ul>
                </article>

                <article className="settings-role-card">
                  <div className="settings-role-title">
                    <span className="settings-role-icon gold-role">G</span>
                    <div>
                      <strong>Gold Caller</strong>
                      <small>GOLD_CALLER</small>
                    </div>
                  </div>
                  <ul>
                    <li>Gestion des appels et des lives.</li>
                    <li>Envoi des liens de paiement.</li>
                    <li>Suivi des paiements et des ventes.</li>
                    <li>Pas de gestion des conversations écrites.</li>
                  </ul>
                </article>
              </div>
            </div>
          )}

          {activeTab === "teams" && (
            <div className="settings-panel">
              <div className="settings-panel-heading">
                <div>
                  <h3>Configuration des équipes</h3>
                  <p>
                    Organisation prévue des cinq équipes du centre d'appels.
                  </p>
                </div>
              </div>

              <div className="settings-form-grid">
                <div className="settings-field">
                  <label htmlFor="max-mailing">
                    Agents Mailing maximum par équipe
                  </label>
                  <input
                    id="max-mailing"
                    type="number"
                    min="1"
                    max="10"
                    value={maxMailing}
                    onChange={(event) =>
                      setMaxMailing(Number(event.target.value))
                    }
                  />
                </div>

                <div className="settings-field">
                  <label htmlFor="max-gold">
                    Gold Caller maximum par équipe
                  </label>
                  <input
                    id="max-gold"
                    type="number"
                    min="1"
                    max="10"
                    value={maxGold}
                    onChange={(event) =>
                      setMaxGold(Number(event.target.value))
                    }
                  />
                </div>
              </div>

              <div className="settings-team-list">
                {teams.map((team) => (
                  <div className="settings-team-row" key={team}>
                    <strong>{team}</strong>
                    <span>{maxMailing} Mailing maximum</span>
                    <span>{maxGold} Gold Caller maximum</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "kpi" && (
            <div className="settings-panel">
              <div className="settings-panel-heading">
                <div>
                  <h3>Objectifs de performance</h3>
                  <p>
                    Modifiez les objectifs indicatifs par rôle et par KPI.
                  </p>
                </div>
              </div>

              <div className="settings-kpi-group">
                <h4>Indicateurs Mailing</h4>
                {kpis
                  .filter((item) => item.role === "MAILING")
                  .map((item) => (
                    <div className="settings-kpi-row" key={item.id}>
                      <label htmlFor={item.id}>{item.label}</label>
                      <div>
                        <input
                          id={item.id}
                          type="number"
                          min="0"
                          value={item.target}
                          onChange={(event) =>
                            updateKpi(item.id, Number(event.target.value))
                          }
                        />
                        <span>objectif</span>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="settings-kpi-group">
                <h4>Indicateurs Gold Caller</h4>
                {kpis
                  .filter((item) => item.role === "GOLD")
                  .map((item) => (
                    <div className="settings-kpi-row" key={item.id}>
                      <label htmlFor={item.id}>{item.label}</label>
                      <div>
                        <input
                          id={item.id}
                          type="number"
                          min="0"
                          value={item.target}
                          onChange={(event) =>
                            updateKpi(item.id, Number(event.target.value))
                          }
                        />
                        <span>objectif</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {activeTab === "levels" && (
            <div className="settings-panel">
              <div className="settings-panel-heading">
                <div>
                  <h3>Niveaux de performance</h3>
                  <p>
                    Seuils indicatifs exprimés en pourcentage de l'objectif.
                  </p>
                </div>
              </div>

              <div className="settings-level-list">
                <div className="settings-level-row">
                  <span className="settings-level-dot red-dot" />
                  <div>
                    <strong>Rouge</strong>
                    <small>En dessous du seuil Vert</small>
                  </div>
                  <span className="settings-level-description">
                    Objectif non atteint
                  </span>
                </div>

                <div className="settings-level-row">
                  <span className="settings-level-dot green-dot" />
                  <div>
                    <strong>Vert</strong>
                    <small>Objectif atteint</small>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="200"
                    value={levels.green}
                    onChange={(event) =>
                      setLevels({
                        ...levels,
                        green: Number(event.target.value),
                      })
                    }
                  />
                  <span>%</span>
                </div>

                <div className="settings-level-row">
                  <span className="settings-level-dot violet-dot" />
                  <div>
                    <strong>Violet</strong>
                    <small>Très bonne performance</small>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="300"
                    value={levels.violet}
                    onChange={(event) =>
                      setLevels({
                        ...levels,
                        violet: Number(event.target.value),
                      })
                    }
                  />
                  <span>%</span>
                </div>

                <div className="settings-level-row">
                  <span className="settings-level-dot gold-dot" />
                  <div>
                    <strong>Or</strong>
                    <small>Performance exceptionnelle</small>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="500"
                    value={levels.gold}
                    onChange={(event) =>
                      setLevels({
                        ...levels,
                        gold: Number(event.target.value),
                      })
                    }
                  />
                  <span>%</span>
                </div>
              </div>

              <p className="settings-level-warning">
                Ces seuils sont des valeurs initiales de démonstration.
                Ils devront être validés et enregistrés dans le backend
                avant leur utilisation dans les calculs de performance.
              </p>
            </div>
          )}

          <div className="settings-save-area">
            <button
              type="button"
              className="settings-save-button"
              onClick={showSavedMessage}
            >
              Appliquer les modifications
            </button>
            {savedMessage && (
              <p className="settings-save-message">{savedMessage}</p>
            )}
          </div>
        </section>

        <footer className="admin-footer">
          CALL CENTER MANAGER <span>•</span> Paramètres
        </footer>
    </>
  );
}
