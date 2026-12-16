"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./login.css";

const headingFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const bodyFont = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

/** Hauteurs de base des barres de l'onde sonore (en %). */
const WAVE = [
  28, 46, 70, 38, 86, 54, 32, 78, 100, 62, 40, 90, 58, 34, 72, 96, 50, 30, 82,
  66, 44, 88, 36, 60, 76, 42, 92, 52, 34, 68, 48, 26,
];

function Logo() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="login-logo login-logo--fallback" aria-hidden="true">
        MC
      </span>
    );
  }

  return (
    <span className="login-logo">
      {/* Placez votre logo dans /public/logo.png */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="Logo MPIARAKANDRO CONCEPT SARL"
        onError={() => setFailed(true)}
      />
    </span>
  );
}

function CompanyName() {
  return (
    <span className="login-company__name">
      <strong>MPIARAKANDRO</strong>
      <span>CONCEPT SARL</span>
    </span>
  );
}

export default function Home() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          Array.isArray(data.message)
            ? data.message.join(", ")
            : data.message || "E-mail ou mot de passe incorrect.",
        );
      }

      if (!data.accessToken || !data.user?.role) {
        throw new Error("Réponse du serveur invalide.");
      }

      sessionStorage.setItem("accessToken", data.accessToken);
      sessionStorage.setItem("user", JSON.stringify(data.user));

      switch (data.user.role) {
        case "ADMIN":
          router.push("/admin");
          break;
        case "MAILING_AGENT":
          router.push("/mailing");
          break;
        case "GOLD_CALLER":
          router.push("/gold");
          break;
        default:
          throw new Error("Rôle utilisateur non reconnu.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de contacter le serveur. Vérifiez votre connexion.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={`login-page ${headingFont.variable} ${bodyFont.variable}`}>
      {/* ───────── Panneau de marque ───────── */}
      <section className="login-brand">
        <div className="login-company">
          <Logo />
          <CompanyName />
        </div>

        <div className="login-brand__body">
          <h1>Chaque appel et chaque message, au même endroit.</h1>
          <p>
            Pilotez vos équipes, suivez vos campagnes et gardez le fil de
            chaque conversation.
          </p>
        </div>

        <div className="login-wave" aria-hidden="true">
          {WAVE.map((h, i) => (
            <span
              key={i}
              className={i % 5 === 3 ? "is-gold" : undefined}
              style={{ "--h": `${h}%`, "--i": i } as React.CSSProperties}
            />
          ))}
        </div>
      </section>

      {/* ───────── Formulaire ───────── */}
      <section className="login-form-section">
        <div className="login-form-container">
          <div className="login-company login-company--mobile">
            <Logo />
            <CompanyName />
          </div>

          <h2>Connexion</h2>
          <p className="login-description">
            Entrez vos identifiants pour accéder à votre espace de travail.
          </p>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="email">Adresse e-mail</label>
              <input
                id="email"
                type="email"
                placeholder="nom@entreprise.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="password-field">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Votre mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                      <path d="M9.9 5.1A9.8 9.8 0 0 1 12 5c5 0 8.6 3.4 10 7a11.6 11.6 0 0 1-2.9 4.2M6.6 6.6A11.4 11.4 0 0 0 2 12c1.4 3.6 5 7 10 7a9.7 9.7 0 0 0 4.2-.9" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2 12c1.4-3.6 5-7 10-7s8.6 3.4 10 7c-1.4 3.6-5 7-10 7S3.4 15.6 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
              aria-busy={loading}
            >
              {loading && <span className="login-spinner" aria-hidden="true" />}
              {loading ? "Connexion en cours…" : "Se connecter"}
            </button>
          </form>

          <p className="login-help">
            Mot de passe oublié ? Contactez votre administrateur.
          </p>

          <p className="login-copyright">© 2026 MPIARAKANDRO CONCEPT SARL</p>
        </div>
      </section>
    </main>
  );
}