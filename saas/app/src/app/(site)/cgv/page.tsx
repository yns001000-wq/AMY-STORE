import Link from "next/link";
import { Info } from "@/components/Info";
import { EDITEUR as E } from "@/lib/editeur";
import { ORDRE_PLANS, PLANS } from "@/lib/plans";
import { PRIX_APRES } from "@/lib/lancement";

export const metadata = { title: "Conditions générales de vente" };

/** CGV des abonnements MySite. */
export default function Cgv() {
  return (
    <article className="legal">
      <h1 style={{ fontSize: "2rem" }}>Conditions générales de vente</h1>
      <p className="note">Version du 17 novembre 2026.</p>

      <h2>1. Vendeur</h2>
      <p><Info v={E.nom} manque="Prénom NOM" />, entrepreneur individuel (EI), SIREN {E.siren}, <Info v={E.adresse} manque="adresse" />, téléphone : <Info v={E.telephone} manque="téléphone" lien="tel" />, e-mail : <Info v={E.email} manque="e-mail" lien="mail" />. TVA non applicable, article 293 B du CGI.</p>

      <h2>2. Offres et prix</h2>
      <ul>
        <li>Gratuit : 0 €, sans limite de durée, avec les quotas indiqués sur la page Tarifs.</li>
        {ORDRE_PLANS.filter((id) => id !== "gratuit").map((id) => <li key={id}>{PLANS[id].nom} : {PLANS[id].prixMensuel} € TTC par mois, ou {PLANS[id].prixAnnuel} € TTC par an, pour tout abonnement souscrit jusqu&apos;au 30 novembre 2026 inclus (prix de lancement) ; {PRIX_APRES[id].mensuel} € TTC par mois, ou {PRIX_APRES[id].annuel.toLocaleString("fr-FR")} € TTC par an, pour tout abonnement souscrit à partir du 1er décembre 2026, sauf pendant l&apos;offre de bienvenue ci-dessous.</li>)}
      </ul>
      <p><b>Offre de bienvenue :</b> à partir du 1er décembre 2026, tout compte MySite peut souscrire un abonnement au prix de lancement pendant les 24 heures qui suivent sa création. La fin de cette offre est calculée à partir de la date de création du compte, enregistrée par MySite, et affichée par un compte à rebours dans l&apos;espace de l&apos;utilisateur. Elle ne se renouvelle pas. Un abonnement souscrit pendant ces 24 heures bénéficie du prix de lancement garanti décrit ci-dessous.</p>
      <p><b>Prix de lancement garanti :</b> un abonnement souscrit au prix de lancement conserve ce prix, au même rythme de paiement, tant qu&apos;il n&apos;est pas résilié, y compris lors de ses renouvellements. Un changement d&apos;offre est facturé au prix de lancement de la nouvelle offre. Après une résiliation, un nouvel abonnement est facturé au prix en vigueur à sa date.</p>
      <p>Le contenu de chaque offre (quotas mensuels, fonctions) est décrit sur la page Tarifs avant la commande. Les quotas se renouvellent chaque mois civil et ne se reportent pas.</p>

      <h2>3. Commande, paiement et factures</h2>
      <p>La commande se fait en ligne depuis « Mon abonnement ». Le paiement est traité par Stripe, qui intervient comme <b>revendeur officiel</b> (service « Managed Payments ») : Stripe encaisse le paiement, émet la facture, calcule et reverse la TVA éventuellement due, et traite les éventuelles contestations de paiement. Le nom de l&apos;entité Stripe concernée et ses conditions sont indiqués sur la page de paiement. Les prix affichés sont des prix TTC : aucune taxe ne s&apos;y ajoute. MySite n&apos;a jamais accès à votre numéro de carte. Les factures restent téléchargeables dans votre espace (« Changer d&apos;offre, factures, carte »). Le service lui-même (accès, assistance, résiliation, rétractation) reste fourni par l&apos;éditeur de MySite selon les présentes CGV.</p>

      <h2>4. Durée et renouvellement</h2>
      <p>L&apos;abonnement est <b>sans engagement</b>. Il est conclu pour un mois ou un an et se renouvelle automatiquement pour la même durée, jusqu&apos;à sa résiliation.</p>
      <p>Pour un abonnement annuel, vous êtes informé par e-mail de la date de renouvellement et de votre droit de ne pas le reconduire, entre trois mois et un mois avant l&apos;échéance (article L215-1 du Code de la consommation).</p>

      <h2>5. Résiliation</h2>
      <p>Vous pouvez résilier à tout moment, sans frais ni justification, depuis le bouton <b>« Résilier mon abonnement »</b>. Il est accessible dans « Mon abonnement » et depuis le lien <Link href="/resilier">Résilier mon abonnement</Link> présent en bas de toutes les pages.</p>
      <ul>
        <li>La résiliation prend effet à la fin de la période déjà payée. Jusque-là, vous gardez l&apos;accès à votre offre.</li>
        <li>Une confirmation vous est envoyée par e-mail.</li>
        <li>Votre compte repasse ensuite en offre Gratuite : vos prospects, sites, devis et factures restent accessibles.</li>
        <li>Vous pouvez annuler la résiliation avant la date d&apos;effet.</li>
      </ul>

      <h2>6. Droit de rétractation (consommateurs)</h2>
      <p>Si vous êtes un consommateur, vous disposez de <b>14 jours</b> à compter de la souscription pour vous rétracter, sans motif (article L221-18 du Code de la consommation).</p>
      <p>En commandant, vous demandez l&apos;accès immédiat au service. Si vous vous rétractez, l&apos;abonnement s&apos;arrête aussitôt et vous êtes remboursé du montant payé, déduction faite de la part du service déjà fournie, calculée au jour près (article L221-25). Le remboursement intervient au plus tard 14 jours après votre demande, sur le moyen de paiement utilisé.</p>
      <p>Pour exercer ce droit, vous pouvez :</p>
      <ul>
        <li>cliquer sur le bouton « Me rétracter » dans « Mon abonnement » ;</li>
        <li>ou nous envoyer le formulaire ci-dessous, ou toute déclaration dénuée d&apos;ambiguïté, par e-mail à <Info v={E.email} manque="e-mail" lien="mail" />.</li>
        <li>tout est aussi expliqué sur la page <a href="/abonnement">Abonnement</a>.</li>
      </ul>
      <blockquote className="carte" style={{ margin: "1rem 0" }}>
        <p><b>Formulaire de rétractation</b> (veuillez compléter et renvoyer le présent formulaire uniquement si vous souhaitez vous rétracter du contrat)</p>
        <p>À l&apos;attention de MySite, <Info v={E.nom} manque="Prénom NOM" />, <Info v={E.adresse} manque="adresse" />, <Info v={E.email} manque="e-mail" lien="mail" /> :</p>
        <p>Je vous notifie par la présente ma rétractation du contrat portant sur la prestation de services ci-dessous :</p>
        <p>Abonnement MySite, offre : ……… · Commandé le : ………</p>
        <p>Nom : ……… · Adresse e-mail du compte : ………</p>
        <p>Date : ……… · Signature (en cas d&apos;envoi papier) : ………</p>
      </blockquote>


      <h2>7. Changement de prix ou d&apos;offre</h2>
      <p>Vous pouvez changer d&apos;offre à tout moment. Le changement vers une offre supérieure est immédiat, avec un calcul au prorata. Le changement vers une offre inférieure prend effet à la prochaine échéance.</p>
      <p>Toute hausse de prix vous est annoncée au moins 30 jours avant son application. Vous pouvez résilier avant qu&apos;elle ne s&apos;applique.</p>

      <h2>7 bis. Parrainage</h2>
      <p>Un filleul bénéficie de -20 % sur son 1er paiement (1er mois ou 1re année), une seule fois, s&apos;il n&apos;a jamais été abonné. Le parrain reçoit 29 € de crédit déduit de ses prochaines factures, ou 30 jours de l&apos;offre Pro s&apos;il est en offre Gratuite, dans les conditions du <Link href="/reglement-parrainage">règlement du parrainage</Link>, qui fait partie des présentes CGV. Le crédit n&apos;est ni remboursable en argent, ni transférable.</p>

      <h2>8. Conformité du service</h2>
      <p>Pour les consommateurs, MySite est tenu de la garantie légale de conformité des contenus et services numériques pendant toute la durée de l&apos;abonnement (articles L224-25-12 et suivants du Code de la consommation). En cas de défaut, contactez-nous : nous le corrigerons ou, à défaut, vous pourrez obtenir une réduction de prix ou la résolution du contrat.</p>

      <h2>9. Fin de l&apos;abonnement : sites en ligne et données</h2>
      <p>Les sites publiés avec la mise en ligne en un clic (offres Pro et plus) sont hébergés tant que l&apos;abonnement est actif. Après la fin de l&apos;abonnement, ils restent en ligne 15 jours, puis sont retirés.</p>
      <p>Ils restent disponibles dans le Studio et téléchargeables pour être hébergés ailleurs. Il vous appartient d&apos;en informer vos propres clients. Vos devis et factures restent consultables même après un changement d&apos;offre.</p>

      <h2>10. Réclamations et médiation</h2>
      <p>Pour toute réclamation : <Info v={E.email} manque="e-mail" lien="mail" />.</p>
      <p>Si aucune solution amiable n&apos;est trouvée, le consommateur peut recourir gratuitement au médiateur de la consommation : <Info v={E.mediateur} manque="nom, adresse et site du médiateur choisi" />.</p>

      <h2>11. Droit applicable</h2>
      <p>Droit français.</p>
    </article>
  );
}
