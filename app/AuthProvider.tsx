"use client";
// app/AuthProvider.tsx
// Connexion Google + fenêtre (popup) fermable par la croix.
//  - useAuth().user            : l'utilisateur connecté (ou null)
//  - useAuth().requireLogin()  : à appeler avant un téléchargement ; ouvre la fenêtre si besoin
//  - <LoginButton />           : bouton « Se connecter / Se déconnecter » à mettre dans l'en-tête
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import "./auth.css";

type User = { email: string; name: string; picture?: string };
type Ctx = {
  user: User | null;
  ready: boolean;
  requireLogin: (message?: string) => boolean;
  openLogin: (message?: string) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Ctx>({
  user: null,
  ready: false,
  requireLogin: () => false,
  openLogin: () => {},
  logout: async () => {},
});
export const useAuth = () => useContext(AuthContext);

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
const DISMISS_KEY = "nguu_login_dismissed";

/* eslint-disable @typescript-eslint/no-explicit-any */
let gsiPromise: Promise<void> | null = null;
function loadGsi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as any).google?.accounts?.id) return Promise.resolve();
  gsiPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Google indisponible"));
    document.head.appendChild(s);
  });
  return gsiPromise;
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const btnRef = useRef<HTMLDivElement>(null);

  // Qui est connecté ?
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  // Fenêtre automatique à la première visite (une fois par session)
  useEffect(() => {
    if (!ready || user) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY)) return;
    } catch {}
    const t = setTimeout(() => setOpen(true), 1500);
    return () => clearTimeout(t);
  }, [ready, user]);

  const close = useCallback(() => {
    setOpen(false);
    setMessage("");
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  }, []);

  // Échap ferme la fenêtre
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Affiche le bouton Google quand la fenêtre est ouverte
  useEffect(() => {
    if (!open) return;
    if (!CLIENT_ID) {
      setError("NEXT_PUBLIC_GOOGLE_CLIENT_ID est absent de .env.local");
      return;
    }
    let annule = false;
    loadGsi()
      .then(() => {
        if (annule || !btnRef.current) return;
        const g = (window as any).google.accounts.id;
        g.initialize({
          client_id: CLIENT_ID,
          callback: async (resp: { credential: string }) => {
            const r = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: resp.credential }),
            });
            if (!r.ok) return setError("La connexion a échoué. Réessayez.");
            const d = await r.json();
            setUser(d.user);
            setOpen(false);
            setMessage("");
          },
        });
        g.renderButton(btnRef.current, { theme: "outline", size: "large", text: "continue_with", shape: "pill", locale: "fr", width: 280 });
      })
      .catch(() => setError("Impossible de charger la connexion Google."));
    return () => {
      annule = true;
    };
  }, [open]);

  const openLogin = useCallback((msg = "") => {
    setError("");
    setMessage(msg);
    setOpen(true);
  }, []);

  const requireLogin = useCallback(
    (msg = "Connectez-vous pour télécharger.") => {
      if (user) return true;
      openLogin(msg);
      return false;
    },
    [user, openLogin]
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    (window as any).google?.accounts?.id?.disableAutoSelect?.();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, requireLogin, openLogin, logout }}>
      {children}

      {open && (
        <div className="auth-overlay" onClick={close}>
          <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="auth-x" onClick={close} aria-label="Fermer">
              ×
            </button>
            <h2 id="auth-title">Connectez-vous à Le Nguu</h2>
            {message && <p className="auth-alert">{message}</p>}
            <p>
              Avec votre compte Google, téléchargez le journal en PDF et les classements du football.
              La lecture du journal reste libre pour tous.
            </p>
            <div ref={btnRef} className="auth-google" />
            {error && <p className="auth-error">{error}</p>}
            <button type="button" className="auth-skip" onClick={close}>
              Continuer sans me connecter
            </button>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

/** Petit bouton à placer dans l'en-tête. */
export function LoginButton({ className }: { className?: string }) {
  const { user, ready, openLogin, logout } = useAuth();
  if (!ready) return null;
  return user ? (
    <button type="button" className={className ?? "auth-link"} onClick={logout} title={user.email}>
      {user.name.split(" ")[0]} · Se déconnecter
    </button>
  ) : (
    <button type="button" className={className ?? "auth-link"} onClick={() => openLogin()}>
      Se connecter
    </button>
  );
}
