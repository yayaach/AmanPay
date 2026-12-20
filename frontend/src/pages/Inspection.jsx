import { useState } from "react";
import { api } from "../api";
import { money } from "../utils";

export default function Inspection({ transactions, openTransaction, onChanged, showMessage }) {
  const [busyRef, setBusyRef] = useState(null);

  const eligible = transactions.filter((t) => t.actions.includes("INSPECT"));
  const inProgress = transactions.filter((t) => t.status === "INSPECTION" && t.role === "BUYER");

  const request = async (t) => {
    setBusyRef(t.reference);
    try {
      const updated = await api.doAction(t.reference, "INSPECT");
      onChanged(updated);
      showMessage(`Inspection demandée pour ${t.productTitle}.`);
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setBusyRef(null);
    }
  };

  return (
    <div className="page-content">
      <div className="page-title"><span className="section-eyebrow">CONTRÔLE DU PRODUIT</span><h1>Inspection & Vérification</h1><p>Un contrôle supplémentaire pour acheter avec plus de confiance.</p></div>
      <div className="inspection-banner"><div><span className="section-eyebrow">AMANPAY INSPECT</span><h2>Vérifiez avant de confirmer.</h2><p>Une inspection permet de vérifier l'état du produit reçu avant la validation finale.</p></div><div className="inspection-illustration">✓</div></div>

      <section className="content-card" style={{ marginBottom: 19 }}>
        <h2>Vos achats concernés</h2>
        <p className="muted">Une inspection peut être demandée une fois le produit livré, avant de confirmer la réception.</p>
        {eligible.length === 0 && inProgress.length === 0 && <p className="empty-state">Aucun achat livré en attente d'inspection.</p>}
        {eligible.map((t) => (
          <div className="inspect-line" key={t.reference}>
            <img src={t.imageUrl} alt="" />
            <div><strong>{t.productTitle}</strong><span>{t.reference}</span></div>
            <strong>{money(t.amount)}</strong>
            <button className="secondary-button" disabled={busyRef === t.reference} onClick={() => request(t)}>Demander l'inspection</button>
          </div>
        ))}
        {inProgress.map((t) => (
          <div className="inspect-line" key={t.reference}>
            <img src={t.imageUrl} alt="" />
            <div><strong>{t.productTitle}</strong><span>{t.reference} · inspection en cours</span></div>
            <strong>{money(t.amount)}</strong>
            <button className="primary-button" onClick={() => openTransaction(t.reference)}>Voir le suivi →</button>
          </div>
        ))}
      </section>

      <div className="inspection-grid">
        <div className="content-card inspection-price"><div className="product-symbol">▣</div><h2>Smartphones</h2><p>Contrôle visuel et fonctionnel du téléphone.</p><strong>99 MAD</strong><span>Frais d'inspection indicatifs</span></div>
        <div className="content-card inspection-price"><div className="product-symbol lavender">⌨</div><h2>Ordinateurs</h2><p>Contrôle de l'état général et des fonctionnalités.</p><strong>149–199 MAD</strong><span>Selon le niveau de vérification</span></div>
      </div>
      <section className="content-card"><h2>Les étapes de vérification</h2><div className="steps-grid"><div><b>01</b><strong>Réception</strong><p>Le produit arrive pour être vérifié.</p></div><div><b>02</b><strong>Contrôle</strong><p>Son état et ses caractéristiques sont examinés.</p></div><div><b>03</b><strong>Rapport</strong><p>Un résultat est communiqué avant la confirmation.</p></div></div></section>
      <p className="disclaimer">Les prix et le processus sont des hypothèses de projet. Aucun service d'inspection réel n'est connecté.</p>
    </div>
  );
}
