/**
 * Page « Mon abonnement » : une seule proposition, choisie d'après la consommation réelle du mois.
 * Ordre de priorité (le plus utile au client d'abord, puis le plus durable pour MySite) :
 *  1. l'offre que la personne a choisie avant de s'inscrire (?offre=), si elle est au-dessus de la sienne ;
 *  2. offre Gratuite → Pro ;
 *  3. un compteur utilisé à 70 % ou plus → l'offre juste au-dessus ;
 *  4. sinon, abonné au mois → passer à l'année sur la même offre (2 mois offerts) ;
 *  5. sinon rien : on ne pousse pas une offre dont la personne n'a pas besoin.
 * Logique pure, testée dans recommandation.test.ts.
 */
import { argumentsOffre, OFFRE_SUIVANTE } from "./limites";
import { ORDRE_PLANS, PLANS, type Periode, type PlanId, type TypeQuota } from "./plans";

export const SEUIL_HAUSSE = 0.7;

export type Recommandation =
  | { type: "offre"; plan: Exclude<PlanId, "gratuit">; raisons: string[]; declencheur: TypeQuota | null }
  | { type: "annuel"; plan: Exclude<PlanId, "gratuit">; raisons: string[] }
  | null;

export interface Usage { utilise: number; limite: number }

/** Taux d'utilisation (0 à 1, plafonné) ; null si le compteur n'existe pas dans l'offre. */
export const taux = (u: Usage) => (u.limite > 0 ? Math.min(1, u.utilise / u.limite) : null);

export function recommander(e: { plan: PlanId; periode: Periode | null; abonne: boolean; usage: Partial<Record<TypeQuota, Usage>>; voulue?: PlanId | null; prixActuel?: { mensuel: number; annuel: number } }): Recommandation {
  const rang = (p: PlanId) => ORDRE_PLANS.indexOf(p);
  if (e.voulue && e.voulue !== "gratuit" && rang(e.voulue) > rang(e.plan)) {
    return { type: "offre", plan: e.voulue, raisons: argumentsOffre(e.plan, e.voulue), declencheur: null };
  }
  // Le compteur le plus utilisé (celui qui sera épuisé en premier).
  const [declencheur, max] = (Object.entries(e.usage) as [TypeQuota, Usage][])
    .map(([t, u]) => [t, taux(u)] as const).filter(([, r]) => r !== null)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0] ?? [null, 0];
  const suivante = OFFRE_SUIVANTE[e.plan];
  if (e.plan === "gratuit" && suivante) return { type: "offre", plan: suivante, raisons: argumentsOffre(e.plan, suivante, declencheur ?? undefined), declencheur };
  if (suivante && (max ?? 0) >= SEUIL_HAUSSE) return { type: "offre", plan: suivante, raisons: argumentsOffre(e.plan, suivante, declencheur ?? undefined), declencheur };
  if (e.plan !== "gratuit" && e.abonne && e.periode === "mensuel") {
    const P = e.prixActuel ?? { mensuel: PLANS[e.plan].prixMensuel, annuel: PLANS[e.plan].prixAnnuel }, eco = P.mensuel * 12 - P.annuel;
    return { type: "annuel", plan: e.plan, raisons: [`2 mois offerts : ${P.annuel.toLocaleString("fr-FR")} € par an au lieu de ${(P.mensuel * 12).toLocaleString("fr-FR")} € (${eco} € d'économie)`, "Les mêmes limites et le même prix garanti, payés une fois par an", "Toujours résiliable : l'abonnement s'arrête à la fin de l'année payée"] };
  }
  return null;
}
