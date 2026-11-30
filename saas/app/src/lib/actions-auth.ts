"use server";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { supabaseServeur } from "@/lib/supabase/serveur";
import { nettoyerSource, offrePayante } from "@/lib/croissance";
import { COOKIE_PARRAIN, normaliserCode } from "@/lib/parrainage";

/** Longueur minimale du mot de passe (la même règle est réglée dans Supabase : password_min_length = 6). */
const MDP_MIN = 6;
const sur = (s: FormDataEntryValue | null) => (typeof s === "string" && s.startsWith("/espace") ? s : "/espace");
// Adresse de retour des e-mails (confirmation, mot de passe) : toujours celle configurée, jamais l'en-tête Origin envoyé par le navigateur,
// qu'un attaquant peut falsifier pour recevoir le lien de réinitialisation d'un autre compte.
const origineSite = async () => process.env.NEXT_PUBLIC_SITE_URL || (await headers()).get("origin") || "";

export async function seConnecter(form: FormData) {
  const sb = await supabaseServeur();
  const { error } = await sb.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("mdp")) });
  if (error) redirect("/connexion?erreur=identifiants");
  redirect(sur(form.get("suite")));
}

export async function sInscrire(form: FormData) {
  const mdp = String(form.get("mdp"));
  const source = nettoyerSource(form.get("src")), offre = offrePayante(form.get("offre"));
  // Code du parrain : celui du lien suivi (transmis par le formulaire) ou de l'invitation gardée avec l'accord du visiteur (cookie).
  // La base vérifie qu'il existe et refuse l'auto-parrainage.
  const parrain = normaliserCode(form.get("ref")) ?? normaliserCode((await cookies()).get(COOKIE_PARRAIN)?.value);
  const retour = new URLSearchParams({ mode: "inscription", ...(offre ? { offre } : {}), ...(source ? { src: source } : {}), ...(parrain ? { ref: parrain } : {}) });
  if (mdp.length < MDP_MIN) redirect(`/connexion?${retour}&erreur=mdp`);
  const sb = await supabaseServeur();
  const { data, error } = await sb.auth.signUp({
    email: String(form.get("email")), password: mdp,
    options: { emailRedirectTo: `${await origineSite()}/auth/callback?suite=/espace/bienvenue`, data: { ...(source ? { source } : {}), ...(offre ? { offre } : {}), ...(parrain ? { parrain } : {}) } },
  });
  if (error) redirect(`/connexion?${retour}&erreur=inscription`);
  // Confirmation d'e-mail désactivée dans Supabase (21/11/2026) : la session est ouverte tout de suite, on entre dans l'appli.
  // Si la confirmation est réactivée un jour, Supabase ne renvoie pas de session et on affiche « vérifiez votre boîte mail ».
  // Code postal tapé dans la démo de l'accueil : il préremplit le département à l'étape suivante.
  const cp = String(form.get("cp") ?? "");
  if (data.session) redirect(/^\d{5}$/.test(cp) ? `/espace/bienvenue?cp=${cp}` : "/espace/bienvenue");
  redirect("/connexion?verifier=1");
}

/** Mot de passe oublié : envoie un lien. La réponse est la même que l'adresse existe ou non (on ne révèle pas qui est inscrit). */
export async function demanderNouveauMotDePasse(form: FormData) {
  const sb = await supabaseServeur();
  await sb.auth.resetPasswordForEmail(String(form.get("email")), { redirectTo: `${await origineSite()}/auth/callback?suite=/espace/compte/mot-de-passe` });
  redirect("/connexion?mode=oubli&envoye=1");
}

export async function changerMotDePasse(form: FormData) {
  const mdp = String(form.get("mdp"));
  if (mdp.length < MDP_MIN) redirect("/espace/compte/mot-de-passe?erreur=mdp");
  const sb = await supabaseServeur();
  const { error } = await sb.auth.updateUser({ password: mdp });
  if (error) redirect("/espace/compte/mot-de-passe?erreur=1");
  redirect("/espace/compte?mdp=ok");
}

export async function seDeconnecter() {
  const sb = await supabaseServeur();
  await sb.auth.signOut();
  redirect("/");
}
