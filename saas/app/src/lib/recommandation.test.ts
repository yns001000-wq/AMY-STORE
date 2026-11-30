import { describe, expect, it } from "vitest";
import { recommander } from "./recommandation";
import { PLANS } from "./plans";

const u = (utilise: number, limite: number) => ({ utilise, limite });

describe("recommandation de la page Mon abonnement", () => {
  it("offre Gratuite : Pro, avec en premier le compteur le plus utilisé", () => {
    const r = recommander({ plan: "gratuit", periode: null, abonne: false, usage: { prospects: u(4, 15), messages_ia: u(5, 5) } });
    expect(r?.type).toBe("offre");
    expect(r && r.type === "offre" && r.plan).toBe("pro");
    expect(r && r.type === "offre" && r.declencheur).toBe("messages_ia");
    expect(r?.raisons[0]).toContain(`${PLANS.pro.quotas.messages_ia} messages`);
  });
  it("l'offre choisie avant l'inscription passe en premier", () => {
    const r = recommander({ plan: "gratuit", periode: null, abonne: false, usage: {}, voulue: "premium" });
    expect(r && r.type === "offre" && r.plan).toBe("premium");
  });
  it("abonné proche de ses limites (70 % ou plus) : l'offre au-dessus", () => {
    const r = recommander({ plan: "pro", periode: "mensuel", abonne: true, usage: { prospects: u(220, 300), messages_ia: u(10, 100) } });
    expect(r && r.type === "offre" && r.plan).toBe("premium");
  });
  it("abonné au mois, loin de ses limites : passer à l'année", () => {
    const r = recommander({ plan: "pro", periode: "mensuel", abonne: true, usage: { prospects: u(40, 300) }, prixActuel: { mensuel: 29, annuel: 290 } });
    expect(r?.type).toBe("annuel");
    expect(r?.raisons[0]).toContain("290 € par an au lieu de 348 €");
  });
  it("rien à proposer : Ultra à l'année, ou abonné annuel loin de ses limites", () => {
    expect(recommander({ plan: "ultra", periode: "annuel", abonne: true, usage: { prospects: u(2900, 3000) } })).toBeNull();
    expect(recommander({ plan: "premium", periode: "annuel", abonne: true, usage: { prospects: u(10, 1000) } })).toBeNull();
  });
});
