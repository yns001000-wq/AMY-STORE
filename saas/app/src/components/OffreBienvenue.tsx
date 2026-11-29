import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PLANS } from "@/lib/plans";
import { enLancement, finOffre, FIN_LANCEMENT, PRIX_APRES, prixOffre } from "@/lib/lancement";
import { CompteRebours } from "./CompteRebours";

/**
 * Offre de bienvenue, montrée dès l'arrivée dans l'espace (offre Gratuite) : le prix de lancement de Pro, avec le compte à rebours
 * RÉEL de ce compte (24 h après sa création, ou la fin commune du 30/11). Disparaît à l'échéance, ne recommence jamais.
 */
export function OffreBienvenue({ creeLe }: { creeLe: string | null }) {
  const maintenant = new Date();
  if (!enLancement(maintenant, creeLe)) return null;
  const fin = finOffre(creeLe), G = PLANS.gratuit.quotas, P = PLANS.pro.quotas;
  const personnelle = fin.getTime() > FIN_LANCEMENT.getTime();
  return (
    <section className="bienvenue-offre" aria-labelledby="titre-bienvenue-offre">
      <div className="bienvenue-offre-texte">
        <p className="bienvenue-offre-sur">{personnelle ? "Offre de bienvenue · 24 h" : "Prix de lancement · jusqu'au 30 novembre"}</p>
        <h2 id="titre-bienvenue-offre">Passez à Pro pour {prixOffre("pro", "mensuel", maintenant, null, creeLe)} € par mois</h2>
        <ul>
          <li><b>{P.prospects}</b> entreprises par mois au lieu de {G.prospects}</li>
          <li><b>{P.messages_ia}</b> messages rédigés par l&apos;IA au lieu de {G.messages_ia}</li>
          <li><b>{P.sites_ia}</b> sites sur mesure par mois, mise en ligne en un clic</li>
        </ul>
        <p className="bienvenue-offre-note">Prix garanti tant que vous restez abonné · sans engagement · ensuite {PRIX_APRES.pro.mensuel} € par mois pour les nouveaux abonnés.</p>
      </div>
      <div className="bienvenue-offre-action">
        <CompteRebours compact fin={fin.toISOString()} />
        <Link className="btn noir grand bloc" href="/espace/abonnement?offre=pro&depuis=bienvenue">Profiter de l&apos;offre <ArrowRight aria-hidden /></Link>
      </div>
    </section>
  );
}
