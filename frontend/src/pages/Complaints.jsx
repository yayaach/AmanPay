import { useState } from "react";
import { api } from "../api";
import { shortDate } from "../utils";

export default function Complaints({ transactions, complaints, onCreated, openTransaction, showMessage }) {
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await api.createComplaint({
        subject: subject.trim(),
        description: description.trim(),
        transactionRef: transactionRef || null,
      });
      onCreated(created);
      setSubject("");
      setDescription("");
      setTransactionRef("");
      showMessage("Votre réclamation a été enregistrée.");
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-title"><span className="section-eyebrow">ASSISTANCE CLIENT</span><h1>Réclamations</h1><p>Signalez un problème lié à une transaction.</p></div>
      <div className="two-column">
        <section className="content-card">
          <h2>Déposer une réclamation</h2>
          <form className="standard-form" onSubmit={submit}>
            <label>Transaction concernée (facultatif)
              <select value={transactionRef} onChange={(e) => setTransactionRef(e.target.value)}>
                <option value="">Aucune</option>
                {transactions.map((t) => (
                  <option key={t.reference} value={t.reference}>{t.reference} — {t.productTitle}</option>
                ))}
              </select>
            </label>
            <label>Sujet<input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Ex. Produit non conforme" required maxLength={150} /></label>
            <label>Description<textarea rows="5" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décrivez votre problème..." required maxLength={4000} /></label>
            <button className="primary-button" disabled={saving}>{saving ? "Envoi..." : "Envoyer la réclamation"} →</button>
          </form>
        </section>

        <section className="content-card">
          <h2>Mes réclamations</h2>
          {complaints.length === 0 ? (
            <p className="empty-state">Vous n'avez pas encore de réclamation.</p>
          ) : (
            complaints.map((c) => (
              <div className="complaint-line" key={c.reference}>
                <strong>{c.subject}</strong>
                <span>{c.reference} · {shortDate(c.createdAt)}</span>
                <p>{c.description}</p>
                <span className="status-pill pending">{c.status}</span>
                {c.transactionRef && (
                  <button className="text-link complaint-ref" onClick={() => openTransaction(c.transactionRef)}>
                    Transaction {c.transactionRef} →
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      </div>
      <p className="disclaimer">Les réclamations sont enregistrées sur le serveur. Aucun service client réel n'est connecté au prototype.</p>
    </div>
  );
}
