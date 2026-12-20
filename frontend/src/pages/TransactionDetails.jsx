import { useEffect, useState } from "react";
import { api } from "../api";
import StatusPill from "../components/StatusPill";
import { ACTION_LABELS, STAGES, dateTime, money } from "../utils";

function waitingText(tx) {
  if (tx.status === "RELEASED") return null;
  const buyer = tx.role === "BUYER";
  switch (tx.status) {
    case "SECURED":
      return buyer ? "Paiement sécurisé. En attente de l'expédition par le vendeur." : null;
    case "SHIPPED":
      return buyer ? null : "Colis expédié. En attente de la confirmation de livraison par le client.";
    case "DELIVERED":
    case "INSPECTION":
      return buyer ? null : "En attente de la confirmation de réception par le client.";
    default:
      return null;
  }
}

export default function TransactionDetails({ reference, onChanged, onBack, showMessage }) {
  const [tx, setTx] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setTx(null);
    setError("");
    api.transaction(reference)
      .then((data) => !cancelled && setTx(data))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [reference]);

  const perform = async (action) => {
    setBusy(true);
    try {
      const updated = await api.doAction(tx.reference, action);
      setTx(updated);
      onChanged(updated);
      showMessage(
        action === "CONFIRM"
          ? "Réception confirmée : le paiement est libéré (simulation)."
          : "Étape mise à jour."
      );
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <div className="page-content">
        <button className="back-link" onClick={onBack}>← Retour aux transactions</button>
        <p className="empty-state">{error}</p>
      </div>
    );
  }
  if (!tx) {
    return <div className="page-content"><p className="loading">Chargement de la transaction...</p></div>;
  }

  const eventAt = (status) => tx.events.find((e) => e.status === status)?.at;
  const wait = waitingText(tx);

  return (
    <div className="page-content">
      <button className="back-link" onClick={onBack}>← Retour aux transactions</button>
      <div className="page-title">
        <span className="section-eyebrow">SUIVI DE TRANSACTION</span>
        <h1>{tx.role === "BUYER" ? "Détails de votre achat" : "Détails de votre vente"}</h1>
        <p>Référence : {tx.reference}</p>
      </div>

      <div className="details-layout">
        <section className="content-card transaction-summary">
          <img src={tx.imageUrl} alt={tx.productTitle} />
          <div>
            <span className="muted">Produit</span>
            <h2>{tx.productTitle}</h2>
            <strong className="detail-price">{money(tx.amount)}</strong>
            <StatusPill status={tx.status} label={tx.statusLabel} />
            <p className="muted" style={{ marginTop: 12 }}>
              {tx.role === "BUYER"
                ? tx.sellerName ? `Vendeur : ${tx.sellerName}` : "Transaction de démonstration (sans vendeur)"
                : `Acheteur : ${tx.buyerName}`}
            </p>
          </div>
        </section>

        <section className="content-card">
          <h2>Étapes de la transaction</h2>
          <div className="timeline">
            {STAGES.map((stage, index) => {
              const at = index === 0 ? tx.createdAt : eventAt(stage.status);
              const done = index === 0 || Boolean(at);
              const skipped = !done && index < tx.step;
              const current = index === tx.step;
              const cls = ["timeline-step", done ? "completed" : "", skipped ? "skipped" : "", current ? "current" : ""]
                .filter(Boolean).join(" ");
              return (
                <div className={cls} key={stage.label}>
                  <span>{done && !current ? "✓" : index + 1}</span>
                  <div>
                    <strong>{stage.label}</strong>
                    <small>{done ? dateTime(at) : skipped ? "Non demandée" : "En attente"}</small>
                  </div>
                </div>
              );
            })}
          </div>

          {tx.actions.length > 0 && (
            <div className="action-bar">
              {tx.actions.map((action) => (
                <button
                  key={action}
                  className={action === "INSPECT" ? "secondary-button" : "primary-button"}
                  disabled={busy}
                  onClick={() => perform(action)}
                >
                  {ACTION_LABELS[action] || action} {action !== "INSPECT" && "→"}
                </button>
              ))}
            </div>
          )}
          {tx.actions.length === 0 && wait && <p className="wait-note">{wait}</p>}
          {tx.status === "RELEASED" && <p className="success-note">✓ Cette transaction est terminée : le paiement a été libéré (simulation).</p>}
        </section>
      </div>

      <p className="disclaimer">Simulation uniquement : aucun fonds n'est réellement bloqué ou transféré par cette application.</p>
    </div>
  );
}
