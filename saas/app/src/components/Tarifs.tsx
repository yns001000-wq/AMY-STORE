"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { ORDRE_PLANS, PLANS, type Periode, type PlanId } from "@/lib/plans";
import { premierPaiementRemise } from "@/lib/parrainage";
import { prixParJour } from "@/lib/limites";
import { enLancement, finOffre, FIN_LANCEMENT, PRIX_APRES, prixOffre } from "@/lib/lancement";
import { CompteRebours } from "./CompteRebours";
import { useInvitation } from "./BandeauParrainage";

const fmt = (n: number) => n.toLocaleString("fr-FR");

/** Les 5 points qui distinguent chaque offre (tout vient de lib/plans.ts ; le détail complet est dans le tableau comparatif). */
const POUR_QUI: Record<PlanId, string> = {
  gratuit: "Pour essayer la méthode",
  pro: "Pour décrocher ses premiers clients",
  premium: "Pour vendre chaque semaine",
  ultra: "Pour les agences",
};
function pointsCles(id: PlanId): string[] {
  const p = PLANS[id], q = p.quotas, s = p.studio;
  const zone = Number.isFinite(p.departements) ? `${p.departements} département${p.departements > 1 ? "s" : ""}` : "France entière";
  const base = [`${fmt(q.prospects)} entreprises par mois · ${zone}`, `${fmt(q.messages_ia)} messages rédigés par l'IA par mois`];
  if (id === "gratuit") return [...base, `${s.sitesMax} maquettes express`, "Carte, suivi et score de priorité", "Académie : 2 modules"];
  if (id === "pro") return [...base, `${q.sites_ia} sites sur mesure par l'IA par mois`, "Mise en ligne en un clic, nom de domaine du client", "Académie complète et export CSV"];
  if (id === "premium") return [...base, `${q.sites_ia} sites sur mesure par l'IA par mois`, "Devis, factures et suivi des encaissements", `Photos du client, polices, ${s.publications} sites en ligne`];
  return [...base, `${q.sites_ia} sites sur mesure par l'IA par mois`, "Marque blanche : aucune mention MySite", `${p.utilisateurs} utilisateurs, ${fmt(s.publications)} sites en ligne`];
}

/** Tableau comparatif : une ligne par fonctionnalité, une colonne par offre. */
const COMPARATIF: { t: string; v: (p: (typeof PLANS)[PlanId]) => string | boolean }[] = [
  { t: "Départements", v: (p) => (Number.isFinite(p.departements) ? String(p.departements) : "France entière") },
  { t: "Prospects par mois", v: (p) => fmt(p.quotas.prospects) },
  { t: "Messages rédigés par l'IA par mois", v: (p) => fmt(p.quotas.messages_ia) },
  { t: "Maquettes express conservées", v: (p) => fmt(p.studio.sitesMax) },
  { t: "Sites sur mesure par l'IA par mois", v: (p) => String(p.quotas.sites_ia) },
  { t: "Retouches par l'IA par mois", v: (p) => String(p.quotas.retouches_ia) },
  { t: "Studio : édition complète et couleurs libres", v: (p) => p.studio.editionComplete },
  { t: "Studio : photos du client et polices", v: (p) => p.studio.photosPerso && p.studio.polices },
  { t: "Sites en ligne en même temps", v: (p) => (p.studio.publications ? fmt(p.studio.publications) : false) },
  { t: "Nom de domaine du client", v: (p) => p.studio.domainePerso },
  { t: "Pipeline, rappels et carte", v: () => true },
  { t: "Score de priorité des prospects", v: () => true },
  { t: "Académie", v: (p) => (p.academie === "complete" ? "7 modules" : "2 modules") },
  { t: "Export CSV", v: (p) => p.export },
  { t: "Devis, factures et suivi des encaissements", v: (p) => p.facturation },
  { t: "Marque blanche (aucune mention MySite)", v: (p) => p.studio.marqueBlanche },
  { t: "Utilisateurs", v: (p) => String(p.utilisateurs) },
];

function Comparatif() {
  return (
    <details className="comparatif">
      <summary><h3>Comparer les offres en détail</h3><span className="note">Voir le tableau</span></summary>
      <div className="table-wrap">
        <table>
          <caption className="cache">Fonctionnalités incluses dans chaque offre MySite</caption>
          <thead><tr><th scope="col">Fonctionnalité</th>{ORDRE_PLANS.map((id) => <th key={id} scope="col" className={PLANS[id].misEnAvant ? "avant" : ""}>{PLANS[id].nom}</th>)}</tr></thead>
          <tbody>
            {COMPARATIF.map((l) => (
              <tr key={l.t}><th scope="row">{l.t}</th>{ORDRE_PLANS.map((id) => {
                const v = l.v(PLANS[id]);
                return <td key={id} className={PLANS[id].misEnAvant ? "avant" : ""}>{v === true ? <Check aria-label="Inclus" /> : v === false ? <Minus aria-label="Non inclus" /> : v}</td>;
              })}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

/** Bouton de chaque offre : lien d'inscription (site public) ou formulaire de paiement Stripe (espace connecté). */
export function Action({ id, periode, mode, particulier, abonne, refCode, remise, enAvant }: { id: PlanId; periode: Periode; mode: "inscription" | "abonnement"; particulier?: boolean; abonne?: boolean; refCode?: string; remise?: boolean; enAvant?: boolean }) {
  const p = enAvant ? " noir" : "";
  if (mode === "inscription") return <Link className={`btn bloc${p}`} href={`/connexion?mode=inscription${id === "gratuit" ? "" : `&offre=${id}`}${refCode ? `&ref=${encodeURIComponent(refCode)}` : ""}`}>{id === "gratuit" ? "Commencer gratuitement" : `Choisir ${PLANS[id].nom}`}</Link>;
  if (id === "gratuit" || abonne) return null;
  return (
    <form action="/api/stripe/checkout" method="post" className="pile" style={{ gap: ".7rem" }}>
      <input type="hidden" name="plan" value={id} /><input type="hidden" name="periode" value={periode} />
      {particulier && (
        <label className="case" style={{ fontSize: ".8rem" }}><input type="checkbox" name="renonciation" value="oui" required />
          <span className="note" style={{ fontSize: ".8rem" }}>Je demande l&apos;accès immédiat au service. Si je me rétracte dans les 14 jours, je serai remboursé, déduction faite de la part du service déjà fournie (art. L221-25 C. conso.).</span></label>
      )}
      <p className="note" style={{ fontSize: ".78rem", margin: 0 }}>{remise && <>Parrainage : -20 % sur le 1er paiement uniquement, puis prix normal. </>}Sans engagement · renouvelé automatiquement chaque {periode === "annuel" ? "année" : "mois"} · résiliable à tout moment en ligne. En continuant, vous acceptez les <Link href="/cgv">CGV</Link> et les <Link href="/cgu">CGU</Link>. Paiement sécurisé par Stripe, revendeur officiel.</p>
      <button className={`btn bloc${p}`} type="submit">Passer à {PLANS[id].nom}</button>
    </form>
  );
}

/** Grille des offres, avec bascule mensuel/annuel. `creeLe` : date de création du compte (offre de bienvenue de 24 h). */
export function Tarifs({ mode, planActuel, particulier, abonne, voulue, remise, creeLe }: { mode: "inscription" | "abonnement"; planActuel?: PlanId; particulier?: boolean; abonne?: boolean; voulue?: PlanId | null; remise?: boolean; creeLe?: string | null }) {
  const [periode, setPeriode] = useState<Periode>("mensuel");
  // -20 % sur le 1er paiement : filleul connecté et éligible (vérifié par le serveur), ou visiteur arrivé par un lien de parrainage.
  const invite = useInvitation();
  const avecRemise = mode === "abonnement" ? !!remise : !!invite;
  const lancement = enLancement(new Date(), creeLe);
  const fin = finOffre(creeLe);
  // Après le 1er décembre, un visiteur pas encore inscrit voit les prix normaux et l'offre de bienvenue qui l'attend.
  const bienvenueAVenir = mode === "inscription" && !enLancement();
  return (
    <>
      {mode === "abonnement" && fin.getTime() > FIN_LANCEMENT.getTime() ? <CompteRebours fin={fin.toISOString()} /> : <CompteRebours />}
      {bienvenueAVenir && <p className="offre-a-venir"><b>Offre de bienvenue :</b> créez votre compte gratuit, puis vous avez 24 h pour vous abonner au prix de lancement (Pro à 29 € au lieu de {PRIX_APRES.pro.mensuel} € par mois), garanti tant que vous restez abonné.</p>}
      <div className="offres-barre">
        <div className="bascule" role="group" aria-label="Période de facturation">
          <button type="button" aria-pressed={periode === "mensuel"} onClick={() => setPeriode("mensuel")}>Mensuel</button>
          <button type="button" aria-pressed={periode === "annuel"} onClick={() => setPeriode("annuel")}>Annuel <span className="remise">2 mois offerts</span></button>
        </div>
      </div>
      <div className="offres offres-v2">
        {ORDRE_PLANS.map((id) => {
          const p0 = PLANS[id];
          // Prix du moment pour ce compte : lancement (ou bienvenue 24 h), sinon nouveaux prix (voir lib/lancement.ts).
          const p = { ...p0, prixMensuel: prixOffre(id, "mensuel", new Date(), null, creeLe), prixAnnuel: prixOffre(id, "annuel", new Date(), null, creeLe) };
          const annuel = periode === "annuel" && p.prixAnnuel > 0;
          const prix = annuel ? Math.round((p.prixAnnuel / 12) * 100) / 100 : p.prixMensuel;
          const enAvant = voulue ? voulue === id : !!p.misEnAvant;
          return (
            <article key={id} className={`offre2${enAvant ? " avant" : ""}`} aria-labelledby={`offre-${id}`}>
              <div className="offre2-tete">
                <h3 id={`offre-${id}`}>{p.nom}</h3>
                {voulue === id ? <span className="offre2-badge">Votre choix</span> : !voulue && p.misEnAvant && <span className="offre2-badge">Recommandé</span>}
              </div>
              <p className="offre2-pour">{POUR_QUI[id]}</p>
              <p className="offre2-prix"><b>{prix.toLocaleString("fr-FR", annuel ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {})}</b><span>€ TTC<br />par mois</span></p>
              {avecRemise && p.prixMensuel > 0 ? (() => {
                const plein = annuel ? p.prixAnnuel : p.prixMensuel, reduit = premierPaiementRemise(plein);
                const f2 = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
                return <p className="offre2-sous">Parrainage : 1er paiement à <b>{f2(reduit)} €</b> (-20 %), puis {f2(plein)} €{annuel ? "/an" : "/mois"}</p>;
              })() : <p className="offre2-sous">{annuel ? <>soit {fmt(p.prixAnnuel)} € payés une fois par an</> : p.prixAnnuel ? `Sans engagement · ${prixParJour(p.prixMensuel)}` : "Gratuit, sans limite de durée"}</p>}
              {lancement && id !== "gratuit" && <p className="offre2-lancement">Prix de lancement, garanti tant que vous restez abonné. Ensuite : {annuel ? `${fmt(PRIX_APRES[id].annuel)} €/an` : `${PRIX_APRES[id].mensuel} €/mois`} pour les nouveaux abonnés.</p>}
              <ul className="offre2-points">{pointsCles(id).map((t) => <li key={t}><Check aria-hidden /><span>{t}</span></li>)}</ul>
              <div className="offre2-pied">{planActuel === id ? <span className="badge-offre">Votre offre actuelle</span> : <Action id={id} periode={periode} mode={mode} particulier={particulier} abonne={abonne} refCode={invite?.code} remise={mode === "abonnement" && !!remise} enAvant={enAvant} />}</div>
            </article>
          );
        })}
      </div>
      <Comparatif />
    </>
  );
}
