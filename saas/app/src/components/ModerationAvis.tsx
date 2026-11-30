"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface Avis { id: string; note: number; texte: string; nom_affiche: string; zone: string | null; accord_publication: boolean; publie: boolean; cree_le: string }

/** Avis reçus (page de suivi de l'éditrice) : publier ou retirer. Règle : ne jamais choisir selon la note. */
export function ModerationAvis({ avis }: { avis: Avis[] }) {
  const router = useRouter();
  const [charge, setCharge] = useState<string | null>(null);
  async function basculer(id: string, publier: boolean) {
    setCharge(id);
    await fetch(`/api/avis/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ publier }) }).catch(() => {});
    setCharge(null); router.refresh();
  }
  if (!avis.length) return <p className="note">Aucun avis pour l&apos;instant. Le formulaire apparaît aux utilisateurs après leur première maquette.</p>;
  return (
    <ul className="moderation-avis">
      {avis.map((a) => (
        <li key={a.id} className="carte">
          <p style={{ margin: 0 }}><b>{"★".repeat(a.note)}{"☆".repeat(5 - a.note)}</b> · {a.nom_affiche}{a.zone ? ` · ${a.zone}` : ""} · {new Date(a.cree_le).toLocaleDateString("fr-FR")}</p>
          <p style={{ margin: ".4rem 0" }}>« {a.texte} »</p>
          {a.accord_publication
            ? <button className="btn petit" type="button" disabled={charge === a.id} onClick={() => basculer(a.id, !a.publie)}>{a.publie ? "Retirer du site" : "Publier sur le site"}</button>
            : <span className="note">Pas d&apos;accord de publication : avis privé.</span>}
        </li>
      ))}
    </ul>
  );
}
