import Link from "next/link";
import { redirect } from "next/navigation";
import { utilisateurConnecte } from "@/lib/supabase/serveur";
import { SECTEURS } from "@/lib/secteurs";
import { DEPARTEMENTS } from "@/lib/departements";
import { departementDuCp } from "@/lib/demo";
import { enregistrerAccueil } from "./actions";

export const metadata = { title: "Bienvenue" };

/**
 * Configuration du compte. Première visite : l'essentiel seulement (métier, département), le reste est replié.
 * Le département est prérempli avec le code postal tapé dans la démo de l'accueil (?cp=).
 */
export default async function Bienvenue({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await utilisateurConnecte();
  if (!session) redirect("/connexion");
  const q = await searchParams;
  const { data: p } = await session.sb.from("profils").select("prenom, secteur, departements, statut_utilisateur, cgu_acceptees_le").eq("id", session.user.id).single();
  const deps = (p?.departements as string[] | null) ?? [], premiere = !p?.cgu_acceptees_le;
  const depCp = q.cp ? departementDuCp(q.cp) : null;
  const depDefaut = deps[0] ?? (depCp && DEPARTEMENTS.some(([c]) => c === depCp) ? depCp : "");
  return (
    <section className="carte accueil-config" style={{ maxWidth: "44rem" }}>
      <span className="surtitre">{premiere ? "Dernière étape · 20 secondes" : "Réglages"}</span>
      <h1 style={{ fontSize: "1.9rem" }}>{premiere ? "Qui voulez-vous démarcher ?" : "Secteur et zone"}</h1>
      <p className="note">{premiere ? "Choisissez un métier et votre département : MySite cherche tout de suite vos premières entreprises. Tout se modifie ensuite." : "Votre secteur et votre zone déterminent les entreprises que MySite vous propose."}</p>
      {q.erreur && <p className="alerte" role="alert">Merci de choisir un métier et un département, et d&apos;accepter les conditions.</p>}
      <form className="pile" action={enregistrerAccueil}>
        <fieldset className="metiers" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>Métier des entreprises</legend>
          {SECTEURS.map((s, i) => <label key={s.id}><input type="radio" name="secteur" value={s.id} defaultChecked={p?.secteur ? p.secteur === s.id : i === 0} required /><span>{s.nom}</span></label>)}
        </fieldset>
        <label>Votre département{depCp && !deps.length && depDefaut ? <small className="note" style={{ fontWeight: 400 }}> (d&apos;après le code postal {q.cp})</small> : null}
          <select name="departements" defaultValue={depDefaut} required>
            <option value="" disabled>Choisir un département</option>
            {DEPARTEMENTS.map(([c, n]) => <option key={c} value={c}>{c} · {n}</option>)}
          </select>
        </label>
        <fieldset className="statut-ligne" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend>Vous êtes</legend>
          <label><input type="radio" name="statut" value="particulier" defaultChecked={p?.statut_utilisateur !== "professionnel"} required /><span>En train de me lancer</span></label>
          <label><input type="radio" name="statut" value="professionnel" defaultChecked={p?.statut_utilisateur === "professionnel"} /><span>Déjà déclaré (SIRET)</span></label>
        </fieldset>
        <details open={!premiere && deps.length > 1}>
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>Plus d&apos;options : prénom, autres départements</summary>
          <label style={{ marginTop: ".7rem" }}>Votre prénom (facultatif)<input name="prenom" defaultValue={p?.prenom ?? ""} maxLength={60} autoComplete="given-name" /></label>
          <p className="note" style={{ margin: ".7rem 0 .4rem" }}>Autres départements : Gratuit 1 · Pro 3 · Premium 10 · Ultra France entière.</p>
          <div className="cases-deps">
            {DEPARTEMENTS.map(([c, n]) => <label key={c} className="case"><input type="checkbox" name="departements" value={c} defaultChecked={deps.slice(1).includes(c)} /><span>{c} · {n}</span></label>)}
          </div>
        </details>
        <label className="case"><input type="checkbox" name="cgu" value="oui" required defaultChecked={!premiere} />
          <span>Je suis majeur et j&apos;accepte les <Link href="/cgu" target="_blank">CGU</Link> et les <Link href="/cgv" target="_blank">CGV</Link>, dont le respect des règles de prospection (messages identifiés, droit d&apos;opposition).</span>
        </label>
        <button className="btn p grand" type="submit">{premiere ? "Trouver mes premières entreprises" : "Enregistrer"}</button>
      </form>
    </section>
  );
}
