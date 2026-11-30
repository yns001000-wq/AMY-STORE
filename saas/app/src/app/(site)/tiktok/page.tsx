import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { DemoCodePostal } from "@/components/DemoCodePostal";
import { Confiance } from "@/components/Confiance";
import { Provenance } from "@/components/Provenance";

/**
 * Page d'arrivée des vidéos TikTok (lien de la bio) : courte, pensée pour le téléphone.
 * La vidéo d'abord, la démo par code postal, un seul bouton. Toutes les inscriptions sont marquées « tiktok ».
 */
export const metadata: Metadata = {
  title: "Vendre ton premier site",
  description: "Trouve les entreprises à démarcher autour de toi, montre-leur leur futur site avant même de les appeler. Gratuit pour commencer.",
  robots: { index: false, follow: true },
};

const INSCRIPTION = "/connexion?mode=inscription&src=tiktok";

export default function PageTiktok() {
  return (
    <section className="tt">
      <Provenance source="tiktok" />
      <div className="conteneur tt-grille">
        <div className="tt-texte">
          <p className="tt-sur">Tu viens de TikTok 👋</p>
          <h1>Montre à une entreprise son futur site <span className="degrade-texte">avant même de l&apos;appeler.</span></h1>
          <ul className="tt-points">
            <li><Check aria-hidden />MySite trouve les entreprises autour de toi</li>
            <li><Check aria-hidden />Il écrit ton premier message</li>
            <li><Check aria-hidden />Il crée la maquette à leur nom, en un clic</li>
          </ul>
          <Link className="btn p grand bloc" href={INSCRIPTION}>Commencer gratuitement <ArrowRight aria-hidden /></Link>
          <p className="note" style={{ textAlign: "center", margin: ".5rem 0 0" }}>Sans carte bancaire · offre gratuite sans limite de durée</p>
        </div>
        <figure className="tel-video tt-video">
          <video controls playsInline preload="metadata" poster="/video/mysite-etapes.jpg" aria-label="Vidéo : vendre ton premier site en 3 étapes avec MySite">
            <source src="/video/mysite-etapes.mp4" type="video/mp4" />
          </video>
        </figure>
      </div>
      <div className="conteneur tt-demo">
        <h2 className="demo-titre">Combien d&apos;entreprises à démarcher près de chez toi ?</h2>
        <DemoCodePostal source="tiktok" />
      </div>
      <div className="conteneur"><Confiance /></div>
      <div className="conteneur" style={{ textAlign: "center", paddingBottom: "2rem" }}>
        <Link className="note" href="/">Tout savoir sur MySite (offres, Académie, questions fréquentes)</Link>
      </div>
      <div className="cta-mobile"><Link className="btn p bloc" href={INSCRIPTION}>Commencer gratuitement <ArrowRight aria-hidden /></Link></div>
    </section>
  );
}
