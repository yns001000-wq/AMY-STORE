"use client";
import { useEffect, useState } from "react";
import { DATE_HAUSSE, FIN_LANCEMENT, PRIX_APRES, tempsRestant } from "@/lib/lancement";

const d2 = (n: number) => String(n).padStart(2, "0");

/**
 * Compte à rebours RÉEL du prix de lancement.
 *  - sans `fin` : la fin commune, le 1er décembre 2026 à minuit (Paris) ;
 *  - avec `fin` : la fin de l'offre de bienvenue du compte (24 h après sa création), calculée sur le serveur.
 * Il ne recommence jamais : à l'échéance, il disparaît et les nouveaux prix s'appliquent.
 */
export function CompteRebours({ compact, fin }: { compact?: boolean; fin?: string }) {
  const echeance = fin ? new Date(fin) : FIN_LANCEMENT;
  const bienvenue = echeance.getTime() > FIN_LANCEMENT.getTime();
  const [reste, setReste] = useState(() => tempsRestant(new Date(), echeance));
  useEffect(() => { const t = setInterval(() => setReste(tempsRestant(new Date(), echeance)), 1000); return () => clearInterval(t); }, [fin]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!reste) return null;
  const heures = reste.jours * 24 + reste.heures;
  return (
    <div className={`compte-rebours${compact ? " compact" : ""}`} role="timer" aria-live="off">
      <p className="cr-titre">{bienvenue ? <><b>Votre offre de bienvenue</b> se termine dans</> : <><b>Prix de lancement</b> jusqu&apos;au 30 novembre, minuit</>}</p>
      <p className="cr-chiffres" suppressHydrationWarning>
        {bienvenue || reste.jours === 0
          ? <><b suppressHydrationWarning>{d2(heures)}</b><i>h</i><b suppressHydrationWarning>{d2(reste.minutes)}</b><i>min</i><b suppressHydrationWarning>{d2(reste.secondes)}</b><i>s</i></>
          : <><b suppressHydrationWarning>{reste.jours}</b><i>j</i><b suppressHydrationWarning>{d2(reste.heures)}</b><i>h</i><b suppressHydrationWarning>{d2(reste.minutes)}</b><i>min</i></>}
      </p>
      {!compact && <p className="cr-texte">{bienvenue
        ? <>Pendant 24 h après la création de votre compte, vous pouvez vous abonner au prix de lancement : Pro à 29 €, Premium à 59 €, Ultra à 119 € par mois. Ensuite, les prix sont de {PRIX_APRES.pro.mensuel} €, {PRIX_APRES.premium.mensuel} € et {PRIX_APRES.ultra.mensuel} €. <b>Abonné dans les 24 h, vous gardez le prix de lancement tant que vous restez abonné.</b></>
        : <>À partir du {DATE_HAUSSE} : Pro {PRIX_APRES.pro.mensuel} €, Premium {PRIX_APRES.premium.mensuel} €, Ultra {PRIX_APRES.ultra.mensuel} € par mois pour les nouveaux abonnés. <b>Abonné avant, vous gardez le prix de lancement tant que vous restez abonné.</b></>}</p>}
    </div>
  );
}
