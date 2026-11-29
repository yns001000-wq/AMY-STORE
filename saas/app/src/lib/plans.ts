import { coutAction } from "./cout-ia";

/** Offres MySite : source unique pour la page Tarifs, les quotas et Stripe. Prix TTC en euros. */
export type PlanId = "gratuit" | "pro" | "premium" | "ultra";
export type Periode = "mensuel" | "annuel";
export type TypeQuota = "prospects" | "messages_ia" | "sites_ia" | "retouches_ia";

/** Puissance du Studio selon l'offre. */
export interface CapacitesStudio {
  effortIA: "medium" | "high" | "xhigh" | null; // profondeur de réflexion de l'IA (null = pas d'IA)
  editionComplete: boolean;   // carte/services, horaires, FAQ, infos (sinon : textes principaux, couleurs prédéfinies, sections)
  couleursLibres: boolean;    // nuancier libre (sinon 6 palettes prédéfinies)
  choixModele: boolean;       // changer de type de site (pizzeria, restaurant, artisan…)
  polices: boolean;           // choix de la police des titres
  photosPerso: boolean;       // envoi des photos du client
  versions: number;           // versions conservées (retour en arrière)
  filigrane: boolean;         // mention « Fait avec MySite » sur l'aperçu et le téléchargement
  marqueBlanche: boolean;     // aucune mention MySite, même dans le bandeau de maquette
  sitesMax: number;           // sites conservés dans le Studio
  banquePerso: number;        // photos gardées dans la banque personnelle (réutilisables sur les prochains sites)
  publications: number;       // sites mis en ligne en même temps (hébergement MySite)
  domainePerso: boolean;      // branchement du nom de domaine du client
}

export interface Plan {
  id: PlanId;
  nom: string;
  accroche: string;
  prixMensuel: number;
  prixAnnuel: number;
  departements: number; // Infinity = France entière
  quotas: Record<TypeQuota, number>; // par mois
  export: boolean;
  facturation: boolean;
  mentionMySite: boolean;
  utilisateurs: number;
  /** Académie : « decouverte » = les modules gratuits (voir MODULES_GRATUITS), « complete » = tous les modules. */
  academie: "decouverte" | "complete";
  studio: CapacitesStudio;
  misEnAvant?: boolean;
}

export const PLANS: Record<PlanId, Plan> = {
  gratuit: {
    id: "gratuit", nom: "Gratuit", accroche: "Pour découvrir avec vos premiers prospects",
    prixMensuel: 0, prixAnnuel: 0, departements: 1,
    quotas: { prospects: 15, messages_ia: 5, sites_ia: 0, retouches_ia: 0 },
    export: false, facturation: false, mentionMySite: true, utilisateurs: 1, academie: "decouverte",
    studio: { effortIA: null, editionComplete: false, couleursLibres: false, choixModele: false, polices: false, photosPerso: false, versions: 0, filigrane: true, marqueBlanche: false, sitesMax: 3, banquePerso: 0, publications: 0, domainePerso: false },
  },
  pro: {
    id: "pro", nom: "Pro", accroche: "Pour démarcher sérieusement autour de chez vous",
    prixMensuel: 29, prixAnnuel: 290, departements: 3, misEnAvant: true,
    quotas: { prospects: 300, messages_ia: 100, sites_ia: 5, retouches_ia: 12 },
    export: true, facturation: false, mentionMySite: false, utilisateurs: 1, academie: "complete",
    studio: { effortIA: "medium", editionComplete: true, couleursLibres: true, choixModele: true, polices: false, photosPerso: false, versions: 5, filigrane: false, marqueBlanche: false, sitesMax: 100, banquePerso: 0, publications: 3, domainePerso: true },
  },
  premium: {
    id: "premium", nom: "Premium", accroche: "Pour vendre chaque semaine, devis et factures inclus",
    prixMensuel: 59, prixAnnuel: 590, departements: 10,
    quotas: { prospects: 1000, messages_ia: 200, sites_ia: 12, retouches_ia: 22 },
    export: true, facturation: true, mentionMySite: false, utilisateurs: 1, academie: "complete",
    studio: { effortIA: "high", editionComplete: true, couleursLibres: true, choixModele: true, polices: true, photosPerso: true, versions: 20, filigrane: false, marqueBlanche: false, sitesMax: 500, banquePerso: 300, publications: 20, domainePerso: true },
  },
  ultra: {
    id: "ultra", nom: "Ultra", accroche: "Pour les agences et les gros volumes",
    prixMensuel: 119, prixAnnuel: 1190, departements: Infinity,
    quotas: { prospects: 3000, messages_ia: 400, sites_ia: 25, retouches_ia: 44 },
    export: true, facturation: true, mentionMySite: false, utilisateurs: 3, academie: "complete",
    studio: { effortIA: "xhigh", editionComplete: true, couleursLibres: true, choixModele: true, polices: true, photosPerso: true, versions: 50, filigrane: false, marqueBlanche: true, sitesMax: 2000, banquePerso: 2000, publications: 150, domainePerso: true },
  },
};

export const ORDRE_PLANS: PlanId[] = ["gratuit", "pro", "premium", "ultra"];

/** « Offre gratuite », « Offre Pro »… (accord correct pour l'offre Gratuite). */
export const libelleOffre = (plan: PlanId) => (plan === "gratuit" ? "Offre gratuite" : `Offre ${PLANS[plan].nom}`);

export function estPlan(v: unknown): v is PlanId {
  return typeof v === "string" && (ORDRE_PLANS as string[]).includes(v);
}

/**
 * Offre réellement appliquée (une valeur inconnue donne le gratuit). Il n'y a pas d'essai gratuit des offres payantes.
 * Un compte en Gratuit qui a gagné des jours de Pro par le parrainage profite de Pro jusqu'à la date acquise.
 */
export function planEffectif(p: { plan: string; pro_offert_jusqu?: string | null }, maintenant = new Date()): PlanId {
  const plan = estPlan(p.plan) ? p.plan : "gratuit";
  if (plan === "gratuit" && p.pro_offert_jusqu && new Date(p.pro_offert_jusqu).getTime() > maintenant.getTime()) return "pro";
  return plan;
}

export function limite(plan: PlanId, type: TypeQuota): number {
  return PLANS[plan].quotas[type];
}

/** Modèle d'IA par tâche : le plus capable pour le site entier (ce que l'abonné montre à son client), un modèle moitié moins cher pour les tâches courtes. */
export const MODELE_IA = { site: "claude-opus-5-5", message: "claude-sonnet-5-5", retouche: "claude-sonnet-5-5" } as const;

/**
 * Coût maximal de l'IA pour une action, en dollars : pire cas calculé dans cout-ia.ts (consignes les plus longues, réponse à sa longueur
 * maximale, partie fixe écrite dans le cache). Opus 5.5 pour le site sur mesure, Sonnet 5.5 pour les messages et les retouches.
 * À recalculer si un modèle, son tarif ou une longueur maximale change (la marge est vérifiée dans plans.test.ts).
 */
export const COUT_MAX_IA: Record<TypeQuota, number> = { prospects: 0, messages_ia: coutAction("message", "ecrit"), sites_ia: coutAction("site", "ecrit"), retouches_ia: coutAction("retouche", "ecrit") };

/** Dépense d'IA maximale par mois si tous les quotas sont utilisés jusqu'au bout, en dollars. */
export function coutMaxIA(quotas: Record<TypeQuota, number>): number {
  return Math.round((Object.keys(quotas) as TypeQuota[]).reduce((s, t) => s + quotas[t] * COUT_MAX_IA[t], 0) * 100) / 100;
}

export function departementsAutorises(plan: PlanId, demandes: string[]): string[] {
  const n = PLANS[plan].departements;
  return Number.isFinite(n) ? demandes.slice(0, n) : demandes;
}

/** Économie annuelle affichée (« 2 mois offerts »). */
export function economieAnnuelle(plan: PlanId): number {
  const p = PLANS[plan];
  return Math.max(0, p.prixMensuel * 12 - p.prixAnnuel);
}

/** Fin des prix de lancement (voir lancement.ts) : ensuite, les nouveaux abonnés paient les nouveaux prix (identifiants _APRES). */
export const FIN_LANCEMENT = new Date("2026-12-01T00:00:00+01:00");

/** Offre de bienvenue : 24 h après la création du compte, le prix de lancement reste accessible à ce compte (même après le 1er décembre). */
export const DUREE_BIENVENUE_MS = 24 * 3600 * 1000;

/**
 * Fin du prix de lancement pour un compte : le 1er décembre 2026 à minuit, ou 24 h après sa création si c'est plus tard.
 * Calculée sur le serveur à partir de la date de création enregistrée : elle ne peut pas être remise à zéro.
 */
export function finOffre(creeLe?: Date | string | null): Date {
  const t = creeLe ? new Date(creeLe).getTime() : NaN;
  return Number.isFinite(t) ? new Date(Math.max(FIN_LANCEMENT.getTime(), t + DUREE_BIENVENUE_MS)) : FIN_LANCEMENT;
}

/** Stripe en mode réel (clé « sk_live ») : les identifiants réels sont rangés à part, avec le suffixe _LIVE, pour un passage sans coupure. */
export const stripeReel = (env: Record<string, string | undefined> = process.env) => /^(sk|rk)_live_/.test(env.STRIPE_SECRET_KEY ?? ""); // clé secrète ou restreinte

/** Correspondance offre/période vers identifiant de prix Stripe (configuré dans l'environnement ; _LIVE en mode réel). */
export function priceIdStripe(plan: Exclude<PlanId, "gratuit">, periode: Periode, env: Record<string, string | undefined> = process.env, maintenant = new Date(), creeLe?: Date | string | null): string | undefined {
  const base = `STRIPE_PRICE_${plan.toUpperCase()}_${periode.toUpperCase()}${stripeReel(env) ? "_LIVE" : ""}`;
  // Après le lancement (et après les 24 h de bienvenue du compte) : nouveaux prix (les abonnements existants gardent leur prix chez Stripe).
  if (maintenant.getTime() >= finOffre(creeLe).getTime() && env[`${base}_APRES`]) return env[`${base}_APRES`];
  return env[base];
}

/** Inverse : retrouve l'offre à partir de l'identifiant de prix reçu de Stripe. Inconnu = gratuit (jamais d'accès offert par erreur). */
export function planDepuisPriceId(priceId: string | null | undefined, env: Record<string, string | undefined> = process.env): PlanId {
  if (!priceId) return "gratuit";
  for (const plan of ["pro", "premium", "ultra"] as const) {
    for (const periode of ["mensuel", "annuel"] as const) {
      for (const suffixe of ["", "_LIVE", "_APRES", "_LIVE_APRES"]) if (env[`STRIPE_PRICE_${plan.toUpperCase()}_${periode.toUpperCase()}${suffixe}`] === priceId) return plan;
    }
  }
  return "gratuit";
}

/** Statuts Stripe qui donnent accès à l'offre payée. */
export function abonnementActif(statut: string | null | undefined): boolean {
  return statut === "active" || statut === "trialing";
}
