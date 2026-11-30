import { redirect } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { utilisateurConnecte } from "@/lib/supabase/serveur";
import { consommation, profilEtPlan } from "@/lib/quotas";
import { PLANS, type Periode, type TypeQuota } from "@/lib/plans";
import { enLancement, finOffre, prixOffre } from "@/lib/lancement";
import { libelleRemise, prochaineRemiseAZero } from "@/lib/limites";
import { recommander, taux, type Usage } from "@/lib/recommandation";
import { PaiementOffre } from "@/components/PaiementOffre";
import { CompteRebours } from "@/components/CompteRebours";
import { Tarifs } from "@/components/Tarifs";
import { GestionAbonnement } from "@/components/GestionAbonnement";
import { retractationPossible } from "@/lib/conformite";
import { offrePayante } from "@/lib/croissance";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const metadata = { title: "Mon abonnement" };

export default async function Abonnement({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await utilisateurConnecte();
  if (!session) redirect("/connexion");
  const q = await searchParams;
  const { profil, plan } = await profilEtPlan(session.user.id);
  const abonne = Boolean(profil.stripe_subscription_id);
  // Filleul neuf : la remise de 20 % sera appliquée au paiement (la vérification complète est refaite au moment de payer).
  const { data: par } = profil.parrain_id && !profil.a_deja_paye ? await supabaseAdmin().from("parrainages").select("statut").eq("filleul_id", session.user.id).maybeSingle() : { data: null };
  const remise = par?.statut === "inscrit" && !abonne;
  const proOffert = !abonne && profil.pro_offert_jusqu && new Date(profil.pro_offert_jusqu as string).getTime() > Date.now() ? new Date(profil.pro_offert_jusqu as string) : null;
  // Consommation du mois et proposition unique (lib/recommandation.ts).
  const creeLe = (profil.cree_le as string) ?? null, abonneLe = profil.abonnement_debut ? new Date(profil.abonnement_debut as string) : null;
  const periode = (profil.periode as Periode | null) ?? null;
  const [conso, { count: nbSites }] = await Promise.all([consommation(session.user.id), supabaseAdmin().from("sites").select("id", { count: "exact", head: true }).eq("user_id", session.user.id)]);
  const Q = PLANS[plan].quotas;
  const usage: Partial<Record<TypeQuota, Usage>> = { prospects: { utilise: conso.prospects, limite: Q.prospects }, messages_ia: { utilise: conso.messages_ia, limite: Q.messages_ia }, sites_ia: { utilise: conso.sites_ia, limite: Q.sites_ia }, retouches_ia: { utilise: conso.retouches_ia, limite: Q.retouches_ia } };
  const prixActuel = plan === "gratuit" ? null : { mensuel: prixOffre(plan, "mensuel", new Date(), abonneLe, creeLe), annuel: prixOffre(plan, "annuel", new Date(), abonneLe, creeLe) };
  const reco = recommander({ plan, periode, abonne, usage, voulue: abonne ? null : offrePayante(q.offre), prixActuel: prixActuel ?? undefined });
  const compteurs: { lib: string; u: Usage }[] = [
    { lib: "Entreprises trouvées", u: usage.prospects! }, { lib: "Messages rédigés par l'IA", u: usage.messages_ia! },
    { lib: "Sites sur mesure par l'IA", u: usage.sites_ia! }, { lib: "Retouches par l'IA", u: usage.retouches_ia! },
    { lib: "Maquettes conservées", u: { utilise: nbSites ?? 0, limite: PLANS[plan].studio.sitesMax } },
  ];
  const remiseLe = libelleRemise(prochaineRemiseAZero());
  const fin = finOffre(creeLe);
  return (
    <>
      <div className="barre-haut"><div><p className="note" style={{ margin: "0 0 .3rem" }}>Offre actuelle : {plan === "gratuit" ? "gratuite" : PLANS[plan].nom}</p><h1>Mon abonnement</h1></div></div>
      {q.erreur === "renonciation" && <p className="alerte" role="alert">Pour un accès immédiat, cochez la case de demande d&apos;accès immédiat (ou contactez-nous pour démarrer après le délai de rétractation de 14 jours).</p>}
      {offrePayante(q.offre) && !abonne && q.depuis === "sur-mesure" && <p className="alerte ok" role="status">✨ Les sites sur mesure par l&apos;IA sont inclus dans l&apos;offre {PLANS[offrePayante(q.offre)!].nom} : valide-la ci-dessous pour les débloquer tout de suite.</p>}
      {offrePayante(q.offre) && !abonne && q.depuis === "limite" && <p className="alerte ok" role="status">🚀 L&apos;offre {PLANS[offrePayante(q.offre)!].nom} reprend tout de suite là où vous vous êtes arrêté, avec des limites bien plus larges. Validez-la ci-dessous.</p>}
      {offrePayante(q.offre) && !abonne && q.depuis !== "sur-mesure" && q.depuis !== "limite" && <p className="alerte ok" role="status">Votre cockpit est prêt. Vous aviez choisi l&apos;offre {PLANS[offrePayante(q.offre)!].nom} : validez-la ci-dessous, ou <a href="/espace">commencez en Gratuit</a> et décidez plus tard.</p>}
      {q.erreur === "bientot" && <p className="alerte" role="status">Les abonnements payants ouvrent le 18 novembre 2026. D&apos;ici là, profite de l&apos;offre Gratuite : rien n&apos;a été prélevé.</p>}
      {q.erreur === "paiement" && <p className="alerte" role="alert">Le paiement n&apos;a pas pu démarrer : rien n&apos;a été prélevé. Réessayez dans un instant ; si le problème continue, contactez-nous.</p>}
      {q.annule && <p className="alerte" role="status">Paiement annulé : rien n&apos;a été prélevé.</p>}
      {remise && <p className="alerte ok" role="status">🎁 Tu as été invité : -20 % sur ton 1er paiement, appliqués automatiquement. Les paiements suivants sont au prix normal.</p>}
      {proOffert && <p className="alerte ok" role="status">🎁 Offre Pro offerte grâce au parrainage jusqu&apos;au {proOffert.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris" })}. Rien à payer : ensuite, ton compte repasse en Gratuit.</p>}
      <div className="abo-grille">
        <section className="carte abo-actuelle" aria-labelledby="titre-abo-actuelle">
          <div className="abo-tete">
            <div>
              <p className="abo-sur">Votre offre</p>
              <h2 id="titre-abo-actuelle">{plan === "gratuit" ? "Gratuite" : PLANS[plan].nom}</h2>
            </div>
            <p className="abo-prix">{prixActuel ? <><b>{periode === "annuel" ? prixActuel.annuel.toLocaleString("fr-FR") : prixActuel.mensuel} €</b> TTC / {periode === "annuel" ? "an" : "mois"}</> : <b>0 €</b>}</p>
          </div>
          <p className="note" style={{ margin: 0 }}>{abonne && profil.periode_fin ? `${profil.resiliation_prevue ? "Fin de l'abonnement" : "Prochain renouvellement"} le ${new Date(profil.periode_fin as string).toLocaleDateString("fr-FR")}. ` : ""}Compteurs remis à zéro {remiseLe}.</p>
          <ul className="abo-compteurs">
            {compteurs.map(({ lib, u }) => {
              const r = taux(u), pct = r === null ? 0 : Math.round(r * 100), etat = r === null ? "verrou" : r >= 1 ? "plein" : r >= 0.7 ? "haut" : "ok";
              return (
                <li key={lib} className={`abo-compteur ${etat}`}>
                  <div className="abo-compteur-ligne"><span>{lib}</span><b>{r === null ? "Non inclus" : `${u.utilise.toLocaleString("fr-FR")} / ${u.limite.toLocaleString("fr-FR")}`}</b></div>
                  {r !== null && <div className="jauge" role="img" aria-label={`${lib} : ${pct} % utilisés`}><i style={{ width: `${Math.max(pct, 2)}%` }} /></div>}
                </li>
              );
            })}
          </ul>
          {abonne && <form action="/api/stripe/portail" method="post"><button className="btn bloc" type="submit">Factures, carte bancaire, changer d&apos;offre</button></form>}
        </section>

        {reco ? (
          <section className="abo-reco" aria-labelledby="titre-abo-reco">
            <p className="abo-sur">{reco.type === "annuel" ? "Pour payer moins" : "Recommandé pour vous"}</p>
            <h2 id="titre-abo-reco">{reco.type === "annuel" ? `Passez ${PLANS[reco.plan].nom} à l'année` : `Passez à ${PLANS[reco.plan].nom}`}</h2>
            {reco.type === "offre" && reco.declencheur && usage[reco.declencheur] && (taux(usage[reco.declencheur]!) ?? 0) > 0 &&
              <p className="abo-pourquoi">Ce mois-ci, vous avez utilisé {Math.round((taux(usage[reco.declencheur]!) ?? 0) * 100)} % de vos {compteurs.find((c) => c.u === usage[reco.declencheur!])?.lib.toLowerCase()}.</p>}
            <ul>{reco.raisons.map((t) => <li key={t}><Check aria-hidden />{t}</li>)}</ul>
            {reco.type === "offre" && !abonne && enLancement(new Date(), creeLe) && <CompteRebours compact fin={fin.toISOString()} />}
            {reco.type === "offre" && !abonne
              ? <PaiementOffre plan={reco.plan} prix={{ mensuel: prixOffre(reco.plan, "mensuel", new Date(), null, creeLe), annuel: prixOffre(reco.plan, "annuel", new Date(), null, creeLe) }} particulier={profil.statut_utilisateur !== "professionnel"} remise={remise} />
              : <form action="/api/stripe/portail" method="post">
                  <p className="note">{reco.type === "annuel" ? "Le changement se fait dans votre espace Stripe, à la date de votre choix ; le montant déjà payé ce mois-ci est déduit." : `Le changement se fait dans votre espace Stripe : la différence est calculée au prorata, et votre prix ${enLancement(new Date(), creeLe) || (abonneLe && abonneLe < fin) ? "de lancement est conservé" : "suit la grille en vigueur"}.`}</p>
                  <button className="btn noir bloc grand" type="submit">{reco.type === "annuel" ? "Passer à l'année" : `Passer à ${PLANS[reco.plan].nom}`} <ArrowUpRight aria-hidden /></button>
                </form>}
          </section>
        ) : (
          <section className="carte abo-reco-vide"><h2>Votre offre vous convient</h2><p className="note" style={{ margin: 0 }}>Vous êtes loin de vos limites : rien à changer pour l&apos;instant. Si un compteur approche de sa limite, une proposition apparaîtra ici.</p></section>
        )}
      </div>

      {abonne && <div style={{ marginBottom: "1.6rem" }}><GestionAbonnement offre={PLANS[plan].nom} fin={(profil.periode_fin as string) ?? null} resiliationPrevue={!!profil.resiliation_prevue}
        retractation={(() => { const r = retractationPossible({ particulier: profil.statut_utilisateur !== "professionnel", debut: profil.abonnement_debut ? new Date(profil.abonnement_debut as string) : null, deja: !!profil.retractation_le }); return { ok: r.ok, jusquau: r.jusquau?.toISOString() ?? null }; })()} /></div>}
      <details className="abo-toutes">
        <summary>Comparer toutes les offres</summary>
        <Tarifs mode="abonnement" creeLe={(profil.cree_le as string) ?? null} planActuel={plan} particulier={profil.statut_utilisateur !== "professionnel"} abonne={abonne} voulue={abonne ? null : offrePayante(q.offre)} remise={remise} />
      </details>
      <p className="note" style={{ marginTop: "1.5rem", textAlign: "center" }}>Paiement sécurisé par Stripe · Prix TTC, TVA non applicable (art. 293 B du CGI) · Résiliable à tout moment</p>
    </>
  );
}
