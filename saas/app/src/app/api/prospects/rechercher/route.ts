import { NextResponse } from "next/server";
import { utilisateurConnecte } from "@/lib/supabase/serveur";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { consommation, consommer, etatLimites, profilEtPlan, reponseLimite } from "@/lib/quotas";
import { departementsAutorises, limite } from "@/lib/plans";
import { secteurParId } from "@/lib/secteurs";
import { chercherProspects } from "@/lib/sourcing";
import { scoreProspect } from "@/lib/score";

/** Ajoute de nouveaux prospects dans l'espace de l'utilisateur, dans la limite de son offre. */
export async function POST() {
  const session = await utilisateurConnecte();
  if (!session) return NextResponse.json({ erreur: "Non connecté" }, { status: 401 });
  const uid = session.user.id;
  const { profil, plan } = await profilEtPlan(uid);
  const secteur = secteurParId(profil.secteur as string);
  const deps = departementsAutorises(plan, (profil.departements as string[]) ?? []);
  if (!secteur || !deps.length) return NextResponse.json({ erreur: "Choisissez d'abord votre secteur et votre zone." }, { status: 400 });

  const etat = await etatLimites(uid);
  if (etat.moisEpuise) return reponseLimite("mois", plan);
  const deja = await consommation(uid);
  const reste = limite(plan, "prospects") - deja.prospects;
  if (reste <= 0) return reponseLimite("prospects", plan);
  const lot = Math.min(reste, 25);

  const admin = supabaseAdmin();
  // Exclusivité : on saute tout SIRET déjà attribué, à cet utilisateur ou à un autre.
  const [{ data: pris }, { data: opp }] = await Promise.all([
    admin.from("attributions").select("siret").in("departement", deps),
    admin.from("opposition").select("siren, siret"),
  ]);
  const dejaConnus = new Set((pris ?? []).map((x) => x.siret as string));
  const opposition = { sirens: new Set((opp ?? []).map((x) => x.siren).filter(Boolean) as string[]), sirets: new Set((opp ?? []).map((x) => x.siret).filter(Boolean) as string[]) };

  const trouves = [];
  for (const dep of deps) {
    if (trouves.length >= lot) break;
    const r = await chercherProspects({ secteur, dep, max: lot - trouves.length, dejaConnus, opposition });
    trouves.push(...r.prospects);
  }
  if (!trouves.length) return NextResponse.json({ ajoutes: 0, message: "Aucun nouveau prospect disponible dans votre zone pour ce secteur." });

  // Réservation atomique : si un autre utilisateur a pris une entreprise entre-temps, elle est écartée.
  const { data: obtenus, error: errRes } = await admin.rpc("reserver_prospects", { p_user: uid, p_sirets: trouves.map((p) => p.siret), p_departements: trouves.map((p) => p.departement) });
  if (errRes) return NextResponse.json({ erreur: "Réservation impossible" }, { status: 500 });
  const ok = new Set((obtenus as string[] | null) ?? []);
  const reserves = trouves.filter((p) => ok.has(p.siret));
  if (!reserves.length) return NextResponse.json({ ajoutes: 0, message: "Ces entreprises viennent d'être attribuées à d'autres utilisateurs. Relancez la recherche." });
  if (!(await consommer(uid, plan, "prospects", reserves.length))) {
    await admin.from("attributions").delete().in("siret", reserves.map((p) => p.siret)).eq("user_id", uid);
    return reponseLimite("prospects", plan);
  }

  const lignes = reserves.map((p) => ({
    user_id: uid, siret: p.siret, siren: p.siren, nom: p.nom, enseigne: p.enseigne, naf: p.naf, metier: p.metier, adresse: p.adresse,
    code_postal: p.code_postal, ville: p.ville, departement: p.departement, source: p.source, indices: p.indices, latitude: p.latitude, longitude: p.longitude,
    date_creation: p.date_creation, tranche_effectif: p.tranche_effectif,
    journal: [{ d: new Date().toISOString().slice(0, 10), t: "Trouvé dans la base Sirene (registre public)" }],
  }));
  let { data: inseres, error } = await admin.from("prospects").insert(lignes).select("id, naf, indices, telephone, date_creation, tranche_effectif");
  // Migration 0010 pas encore appliquée (colonnes du score absentes) : on enregistre sans elles plutôt que d'échouer.
  if (error && /date_creation|tranche_effectif/.test(error.message ?? "")) {
    ({ data: inseres, error } = await admin.from("prospects").insert(lignes.map(({ date_creation: _d, tranche_effectif: _t, ...reste }) => reste)).select("id, naf, indices, telephone"));
  }
  if (error) {
    await admin.from("attributions").delete().in("siret", reserves.map((p) => p.siret)).eq("user_id", uid);
    return NextResponse.json({ erreur: "Enregistrement impossible" }, { status: 500 });
  }
  // L'entreprise la plus prometteuse du lot : après la toute première recherche, l'appli l'ouvre directement (étape « maquette »).
  const meilleur = [...(inseres ?? [])].sort((a, b) => scoreProspect(b) - scoreProspect(a))[0]?.id ?? null;
  return NextResponse.json({ ajoutes: reserves.length, meilleur });
}
