import { Database, LockKeyhole, RotateCcw, ShieldCheck } from "lucide-react";

/** Signes de confiance, tous vérifiables (aucun chiffre ni avis inventé) : une ligne discrète. */
const ELEMENTS = [
  { ico: Database, t: "Données officielles", d: "Registre Sirene de l'INSEE" },
  { ico: LockKeyhole, t: "Paiement sécurisé", d: "Par Stripe" },
  { ico: RotateCcw, t: "Sans engagement", d: "Résiliable en ligne" },
  { ico: ShieldCheck, t: "Respect du RGPD", d: "Entreprises opposées exclues" },
];

export function Confiance() {
  return (
    <ul className="confiance" aria-label="Pourquoi faire confiance à MySite">
      {ELEMENTS.map(({ ico: Ico, t, d }) => <li key={t}><Ico aria-hidden /><span><b>{t}</b><small>{d}</small></span></li>)}
    </ul>
  );
}
