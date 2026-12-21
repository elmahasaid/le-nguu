"use client";
// app/FooterAuthLink.tsx : lien « Se connecter » du pied de page
import { useAuth } from "./AuthProvider";

export default function FooterAuthLink() {
  const { user, ready, openLogin, logout } = useAuth();
  if (!ready) return <a href="#">👤 Se connecter</a>;

  return user ? (
    <a
      href="#"
      title={user.email}
      onClick={(e) => {
        e.preventDefault();
        logout();
      }}
    >
      👤 {user.name.split(" ")[0]} · Se déconnecter
    </a>
  ) : (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        openLogin();
      }}
    >
      👤 Se connecter
    </a>
  );
}
