# Connexion Google — installation

## 1. Installer le paquet
    npm install jose server-only

## 2. Google Cloud Console (gratuit)
1. console.cloud.google.com → créer un projet.
2. « API et services » → « Écran de consentement OAuth » → type Externe, nom « Le Nguu », e-mail de contact. Publier l'application.
3. « Identifiants » → Créer des identifiants → « ID client OAuth » → Application Web.
4. « Origines JavaScript autorisées » : ajouter http://localhost:3000 et https://VOTRE-DOMAINE.
   (Pas besoin d'URI de redirection ni de « Client Secret ».)
5. Copier l'ID client.

## 3. .env.local (et variables d'environnement de l'hébergeur)
    NEXT_PUBLIC_GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
    AUTH_SECRET=une-longue-phrase-aleatoire-d-au-moins-32-caracteres
(Pour générer : `openssl rand -base64 32`)

## 4. app/layout.tsx : 2 lignes
En haut :
    import AuthProvider from "./AuthProvider";
Dans <body>, entourer tout le contenu :
    <body className={...}>
      <AuthProvider>
        <div className="only-desktop"><Header /></div>
        <div className="only-mobile"><MobileHeader /></div>
        {children}
        <Footer />
      </AuthProvider>
    </body>

## 5. app/api/journal/route.ts : verrou côté serveur (indispensable)
En haut du fichier :
    import { getUser } from "../../lib/session";
Au début de la fonction GET :
    if (!(await getUser())) return new Response("Connexion requise.", { status: 401 });

## 6. (facultatif) Bouton dans l'en-tête
    import { LoginButton } from "../AuthProvider";   // adapter le chemin
    <LoginButton />
