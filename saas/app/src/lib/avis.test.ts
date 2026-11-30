import { describe, expect, it } from "vitest";
import { validerAvis } from "./avis";

describe("avis des utilisateurs", () => {
  it("accepte un avis complet et nettoie le texte", () => {
    const r = validerAvis({ note: 5, texte: "  Très pratique   pour trouver mes clients ", nomAffiche: "Léa B.", accord: true });
    expect(r).toEqual({ ok: true, avis: { note: 5, texte: "Très pratique pour trouver mes clients", nomAffiche: "Léa B.", accord: true } });
  });
  it("refuse une note invalide ou un texte trop court", () => {
    expect(validerAvis({ note: 6, texte: "Très bien vraiment" }).ok).toBe(false);
    expect(validerAvis({ note: 4, texte: "Bien" }).ok).toBe(false);
  });
  it("sans accord explicite, l'avis n'est pas publiable ; nom par défaut", () => {
    const r = validerAvis({ note: 3, texte: "Correct, à améliorer", accord: "oui" });
    expect(r.ok && r.avis.accord).toBe(false);
    expect(r.ok && r.avis.nomAffiche).toBe("Utilisateur MySite");
  });
});
