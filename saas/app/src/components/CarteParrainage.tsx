"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Gift, X } from "lucide-react";

/** Carte de parrainage proposée au bon moment (jamais bloquante, se ferme d'un clic, au plus une fois par semaine). */
export function CarteParrainage({ moment, gratuit }: { moment: "publication" | "devis" | "maquette"; gratuit?: boolean }) {
  const [voir, setVoir] = useState(false);
  useEffect(() => {
    fetch("/api/parrainage/carte").then((r) => r.json()).then((j) => setVoir(!!j.afficher)).catch(() => {});
  }, []);
  if (!voir) return null;
  return (
    <aside className="carte carte-parrainage" aria-label="Parrainage">
      <span className="pastille p-rose" aria-hidden><Gift /></span>
      <div>
        <strong>{moment === "publication" ? "Bravo pour ce site en ligne ! 🎉" : moment === "devis" ? "Devis accepté, bravo ! 🎉" : "Vous avez créé votre première maquette 🎉"}</strong>
        <p>{moment === "maquette" ? "Vous connaissez quelqu'un qui veut vendre des sites ? Invitez-le : il a -20 % sur son 1er paiement" : "Tu connais quelqu'un que MySite aiderait ? Invite-le : il a -20 % sur son 1er paiement"}{gratuit ? ", et vous gagnez 1 mois de Pro offert quand il paie son 2e mois." : ", et tu gagnes 29 € de crédit quand il paie son 2e mois."}</p>
        <Link className="btn p" href="/espace/parrainage">{moment === "maquette" ? "Inviter quelqu'un" : "Inviter un ami"}</Link>
      </div>
      <button type="button" className="ed-ico fermer-carte" aria-label="Fermer" onClick={() => setVoir(false)}><X aria-hidden /></button>
    </aside>
  );
}
