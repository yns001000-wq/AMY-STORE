"use client";
import { useState } from "react";
import type { Periode, PlanId } from "@/lib/plans";
import { Action } from "./Tarifs";

/**
 * Paiement de l'offre recommandée (personne sans abonnement) : choix mensuel / annuel, puis le formulaire Stripe habituel
 * (case de demande d'accès immédiat pour un particulier, mentions avant paiement).
 */
export function PaiementOffre({ plan, prix, particulier, remise }: { plan: Exclude<PlanId, "gratuit">; prix: Record<Periode, number>; particulier: boolean; remise: boolean }) {
  const [periode, setPeriode] = useState<Periode>("mensuel");
  const eco = prix.mensuel * 12 - prix.annuel;
  return (
    <div className="paiement-offre">
      <div className="choix-periode" role="radiogroup" aria-label="Rythme de paiement">
        <label className={periode === "mensuel" ? "actif" : ""}><input type="radio" name="periode-reco" checked={periode === "mensuel"} onChange={() => setPeriode("mensuel")} /><span><b>{prix.mensuel} €</b> par mois</span><small>Sans engagement</small></label>
        <label className={periode === "annuel" ? "actif" : ""}><input type="radio" name="periode-reco" checked={periode === "annuel"} onChange={() => setPeriode("annuel")} /><span><b>{prix.annuel.toLocaleString("fr-FR")} €</b> par an</span><small>2 mois offerts ({eco} € d&apos;économie)</small></label>
      </div>
      <Action id={plan} periode={periode} mode="abonnement" particulier={particulier} remise={remise} enAvant />
    </div>
  );
}
