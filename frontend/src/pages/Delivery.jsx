import StatusPill from "../components/StatusPill";
import { shortDate } from "../utils";

export default function Delivery({ transactions, openTransaction }) {
  return (
    <div className="page-content">
      <div className="page-title"><span className="section-eyebrow">SUIVI LOGISTIQUE</span><h1>Livraison</h1><p>Visualisez les différentes étapes de livraison de vos achats et de vos ventes.</p></div>
      <div className="delivery-banner"><div><span className="section-eyebrow">SUIVI TRANSPARENT</span><h2>Votre achat, étape par étape.</h2><p>Gardez une vue claire sur l'avancement de vos transactions.</p></div><div className="delivery-art">⌁</div></div>

      {transactions.length === 0 && <p className="empty-state">Aucune livraison à suivre pour le moment.</p>}
      {transactions.map((t) => (
        <section className="content-card delivery-item" key={t.reference}>
          <div className="delivery-product">
            <img src={t.imageUrl} alt="" />
            <div>
              <strong>{t.productTitle}</strong>
              <span>{t.reference} · {shortDate(t.createdAt)} · {t.role === "BUYER" ? "Achat" : "Vente"}</span>
            </div>
            <StatusPill status={t.status} label={t.statusLabel} />
            <button className="text-link" onClick={() => openTransaction(t.reference)}>Détails →</button>
          </div>
          <div className="delivery-progress"><span style={{ width: `${(t.step / 5) * 100}%` }}></span></div>
          <div className="delivery-labels"><span>Commande</span><span>Expédition</span><span>Livraison</span><span>Validation</span></div>
        </section>
      ))}
      <p className="disclaimer">Le suivi affiché est simulé. Aucun transporteur n'est connecté au prototype.</p>
    </div>
  );
}
