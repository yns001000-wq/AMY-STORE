"use client";
import { useState } from "react";
import { Star, X } from "lucide-react";

/** Demande d'avis, après la première maquette : une note, quelques mots, et l'accord explicite pour une éventuelle publication. */
export function FormulaireAvis({ prenom }: { prenom: string | null }) {
  const [ferme, setFerme] = useState(false);
  const [note, setNote] = useState(0);
  const [texte, setTexte] = useState("");
  const [nom, setNom] = useState(prenom ?? "");
  const [accord, setAccord] = useState(false);
  const [etat, setEtat] = useState<{ charge?: boolean; ok?: boolean; erreur?: string }>({});
  if (ferme) return null;
  if (etat.ok) return <p className="alerte ok avis-merci" role="status">Merci pour votre avis ! Il nous aide beaucoup à améliorer MySite.</p>;

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setEtat({ charge: true });
    try {
      const r = await fetch("/api/avis", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ note, texte, nomAffiche: nom, accord }) });
      const j = await r.json();
      setEtat(r.ok ? { ok: true } : { erreur: j.erreur ?? "Envoi impossible." });
    } catch { setEtat({ erreur: "Connexion impossible." }); }
  }

  return (
    <form className="carte avis-form" onSubmit={envoyer} aria-labelledby="titre-avis">
      <button type="button" className="ed-ico fermer-carte" aria-label="Plus tard" onClick={() => setFerme(true)}><X aria-hidden /></button>
      <h2 id="titre-avis">Que pensez-vous de MySite ?</h2>
      <p className="note" style={{ margin: 0 }}>Votre avis, positif ou non, nous aide à améliorer l&apos;outil. 30 secondes.</p>
      <div className="avis-etoiles" role="radiogroup" aria-label="Votre note">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={note === n} aria-label={`${n} sur 5`} className={n <= note ? "pleine" : ""} onClick={() => setNote(n)}><Star aria-hidden /></button>
        ))}
      </div>
      <label>Votre avis<textarea rows={3} maxLength={600} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Ce qui vous a été utile, ce qui manque…" required /></label>
      <label>Nom affiché<input value={nom} maxLength={40} onChange={(e) => setNom(e.target.value)} placeholder="Prénom et initiale, ex. Léa B." /></label>
      <label className="case"><input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} /><span className="note">J&apos;accepte que cet avis soit publié sur mysite-app.com avec le nom affiché ci-dessus et mon département. Je peux le retirer à tout moment en écrivant à MySite.</span></label>
      {etat.erreur && <p className="alerte" role="alert" style={{ margin: 0 }}>{etat.erreur}</p>}
      <button className="btn noir" type="submit" disabled={etat.charge || note === 0}>{etat.charge ? "Envoi…" : "Envoyer mon avis"}</button>
    </form>
  );
}
