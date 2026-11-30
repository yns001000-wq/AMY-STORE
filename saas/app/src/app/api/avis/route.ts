import { NextResponse } from "next/server";
import { utilisateurConnecte } from "@/lib/supabase/serveur";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { profilEtPlan } from "@/lib/quotas";
import { nomDepartement } from "@/lib/departements";
import { validerAvis } from "@/lib/avis";

/** Avis de l'utilisateur connecté (un par compte, modifiable). Une modification le retire du site en attendant un nouveau contrôle. */
export async function POST(req: Request) {
  const session = await utilisateurConnecte();
  if (!session) return NextResponse.json({ erreur: "Connectez-vous pour laisser un avis." }, { status: 401 });
  const v = validerAvis(await req.json().catch(() => null));
  if (!v.ok) return NextResponse.json({ erreur: v.erreur }, { status: 400 });
  const { profil } = await profilEtPlan(session.user.id);
  const dep = ((profil.departements as string[] | null) ?? [])[0];
  const { error } = await supabaseAdmin().from("avis").upsert({
    user_id: session.user.id, note: v.avis.note, texte: v.avis.texte, nom_affiche: v.avis.nomAffiche, zone: dep ? nomDepartement(dep) ?? null : null,
    accord_publication: v.avis.accord, publie: false, publie_le: null, maj_le: new Date().toISOString(),
  }, { onConflict: "user_id" });
  if (error) return NextResponse.json({ erreur: "Enregistrement impossible pour le moment." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
