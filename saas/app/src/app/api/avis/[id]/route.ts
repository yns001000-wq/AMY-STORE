import { NextResponse } from "next/server";
import { utilisateurConnecte } from "@/lib/supabase/serveur";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { estAdmin } from "@/lib/croissance";

/** Publication ou retrait d'un avis par l'éditrice (comptes ADMIN_EMAILS). Seuls les avis avec accord de publication peuvent être publiés. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await utilisateurConnecte();
  if (!session || !estAdmin(session.user.email)) return NextResponse.json({ erreur: "Non autorisé" }, { status: 403 });
  const { id } = await params;
  const publier = (await req.json().catch(() => ({}))).publier === true;
  const admin = supabaseAdmin();
  const { data: a } = await admin.from("avis").select("accord_publication").eq("id", id).maybeSingle();
  if (!a) return NextResponse.json({ erreur: "Avis introuvable" }, { status: 404 });
  if (publier && !a.accord_publication) return NextResponse.json({ erreur: "Cette personne n'a pas donné son accord de publication." }, { status: 400 });
  const { error } = await admin.from("avis").update({ publie: publier, publie_le: publier ? new Date().toISOString() : null }).eq("id", id);
  if (error) return NextResponse.json({ erreur: "Mise à jour impossible" }, { status: 500 });
  return NextResponse.json({ ok: true, publie: publier });
}
