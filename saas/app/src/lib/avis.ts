/**
 * Avis des utilisateurs : validation de ce qui est envoyé depuis l'application. Logique pure (testée dans avis.test.ts).
 * Règles d'affichage (Code de la consommation, art. L111-7-2 et D111-17) : on indique que les avis viennent de comptes réels,
 * qu'ils sont contrôlés avant publication et selon quels critères, avec leur date ; aucun avis n'est rémunéré ni réécrit.
 */
export interface AvisSaisi { note: number; texte: string; nomAffiche: string; accord: boolean }

export const MENTION_AVIS = "Avis laissés depuis l'application par des utilisateurs inscrits, publiés avec leur accord. Contrôlés avant publication (contenus illicites, injurieux ou hors sujet écartés), jamais selon la note. Ni rémunérés ni modifiés.";

export function validerAvis(v: unknown): { ok: true; avis: AvisSaisi } | { ok: false; erreur: string } {
  const o = (v ?? {}) as Record<string, unknown>;
  const note = Number(o.note), texte = String(o.texte ?? "").trim().replace(/\s+/g, " ");
  const nomAffiche = String(o.nomAffiche ?? "").trim().replace(/[<>]/g, "").slice(0, 40) || "Utilisateur MySite";
  if (!Number.isInteger(note) || note < 1 || note > 5) return { ok: false, erreur: "Choisissez une note de 1 à 5." };
  if (texte.length < 10) return { ok: false, erreur: "Quelques mots de plus, s'il vous plaît (10 caractères au moins)." };
  if (texte.length > 600) return { ok: false, erreur: "600 caractères au plus." };
  return { ok: true, avis: { note, texte, nomAffiche, accord: o.accord === true } };
}
