import { Star } from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { MENTION_AVIS } from "@/lib/avis";

/**
 * Avis des utilisateurs sur la page d'accueil : seulement de VRAIS avis, laissés depuis l'application, avec l'accord de la personne
 * et publiés par l'éditrice (lib/avis.ts). Rien ne s'affiche tant qu'il n'y en a pas : aucun avis, logo ni chiffre inventé.
 * Présentation volontairement légère : 3 avis au plus, une ligne de mention.
 */
export async function Temoignages() {
  let avis: { id: string; note: number; texte: string; nom_affiche: string; zone: string | null; publie_le: string }[] = [];
  try {
    const { data } = await supabaseAdmin().from("avis").select("id, note, texte, nom_affiche, zone, publie_le").eq("publie", true).eq("accord_publication", true).order("publie_le", { ascending: false }).limit(3);
    avis = data ?? [];
  } catch { avis = []; }
  if (!avis.length) return null;
  return (
    <section className="bloc avis-bloc" id="avis" style={{ paddingTop: 0 }}>
      <div className="conteneur">
        <div className="tete"><h2>Ce qu&apos;en disent les utilisateurs</h2></div>
        <div className="avis-liste">
          {avis.map((a) => (
            <figure key={a.id} className="avis">
              <p className="avis-note" aria-label={`${a.note} sur 5`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden className={n <= a.note ? "pleine" : ""} />)}</p>
              <blockquote>« {a.texte} »</blockquote>
              <figcaption>{a.nom_affiche}{a.zone ? ` · ${a.zone}` : ""} · {new Date(a.publie_le).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</figcaption>
            </figure>
          ))}
        </div>
        <p className="avis-mention">{MENTION_AVIS}</p>
      </div>
    </section>
  );
}
