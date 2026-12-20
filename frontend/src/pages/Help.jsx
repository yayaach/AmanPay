export default function Help() {
  return (
    <div className="page-content">
      <div className="page-title"><span className="section-eyebrow">CENTRE D'ASSISTANCE</span><h1>Comment pouvons-nous vous aider ?</h1><p>Les informations essentielles sur le fonctionnement d'AmanPay.</p></div>
      <div className="help-grid">
        <div className="content-card"><div className="help-icon">✓</div><h2>Paiement sécurisé</h2><p>Le concept AmanPay prévoit de protéger le paiement jusqu'à la réception et la validation du produit.</p></div>
        <div className="content-card"><div className="help-icon">⌕</div><h2>Suivi de transaction</h2><p>Chaque transaction dispose d'une référence permettant de suivre son avancement. Vous êtes notifié à chaque étape.</p></div>
        <div className="content-card"><div className="help-icon">◇</div><h2>Inspection</h2><p>Un contrôle du produit peut aider l'acheteur à vérifier sa conformité avant de libérer le paiement.</p></div>
        <div className="content-card"><div className="help-icon">?</div><h2>Réclamation</h2><p>Une réclamation permet de signaler un problème rencontré pendant l'achat ou la vente.</p></div>
      </div>
      <p className="disclaimer">AmanPay est un prototype pédagogique. Il ne traite pas de vrais paiements et ne remplace pas un prestataire financier agréé.</p>
    </div>
  );
}
