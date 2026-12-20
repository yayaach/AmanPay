import { useState } from "react";
import { api } from "../api";
import StatusPill from "../components/StatusPill";
import { money, shortDate } from "../utils";

export default function Transactions({ user, transactions, search, openTransaction, onCreated, showMessage }) {
  const [tab, setTab] = useState("ALL");
  const [product, setProduct] = useState("");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const hasSales = user.seller || transactions.some((t) => t.role === "SELLER");
  const q = search.trim().toLowerCase();

  const visible = transactions.filter((t) => {
    if (tab !== "ALL" && t.role !== tab) return false;
    if (!q) return true;
    return t.productTitle.toLowerCase().includes(q) || t.reference.toLowerCase().includes(q);
  });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const tx = await api.createTransaction({ productName: product.trim(), amount: Number(amount) });
      setProduct("");
      setAmount("");
      onCreated(tx, false);
      showMessage("Votre transaction de démonstration a été créée.");
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-title">
        <span className="section-eyebrow">GESTION DES PAIEMENTS</span>
        <h1>Mes transactions</h1>
        <p>Créez et suivez vos achats et vos ventes en toute tranquillité.</p>
      </div>

      <div className="two-column">
        <section className="content-card">
          <h2>Transaction de démonstration</h2>
          <p className="muted">Pour un vrai produit, passez par la Marketplace. Ici, vous simulez toutes les étapes vous-même.</p>
          <form className="standard-form" onSubmit={submit}>
            <label>Nom du produit<input value={product} onChange={(e) => setProduct(e.target.value)} placeholder="Ex. iPhone 15 Pro" required /></label>
            <label>Montant (MAD)<input type="number" min="1" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Ex. 6500" required /></label>
            <button className="primary-button" type="submit" disabled={saving}>{saving ? "Création..." : "Créer la transaction"} →</button>
          </form>
          <p className="disclaimer">Prototype pédagogique : aucun paiement réel n'est effectué.</p>
        </section>

        <section className="content-card">
          <h2>Comment ça marche ?</h2>
          <div className="simple-step"><b>01</b><div><strong>L'acheteur commande</strong><span>Le paiement est mis sous séquestre (simulé).</span></div></div>
          <div className="simple-step"><b>02</b><div><strong>Le vendeur expédie</strong><span>L'acheteur suit chaque étape de la livraison.</span></div></div>
          <div className="simple-step"><b>03</b><div><strong>L'acheteur confirme la réception</strong><span>Après inspection si besoin, le paiement est libéré au vendeur.</span></div></div>
        </section>
      </div>

      <section className="content-card table-card">
        <div className="section-heading">
          <h2>Historique des transactions</h2>
          <span className="muted">{visible.length} opération(s){q ? ` pour « ${search.trim()} »` : ""}</span>
        </div>

        {hasSales && (
          <div className="tab-row">
            <button className={tab === "ALL" ? "active" : ""} onClick={() => setTab("ALL")}>Toutes</button>
            <button className={tab === "BUYER" ? "active" : ""} onClick={() => setTab("BUYER")}>Mes achats</button>
            <button className={tab === "SELLER" ? "active" : ""} onClick={() => setTab("SELLER")}>Mes ventes</button>
          </div>
        )}

        {visible.length === 0 && <p className="empty-state">Aucune transaction à afficher.</p>}
        {visible.map((t) => (
          <button className="transaction-line" key={t.reference} onClick={() => openTransaction(t.reference)}>
            <img src={t.imageUrl} alt="" />
            <div>
              <strong>{t.productTitle}</strong>
              <span>
                {t.reference} · {shortDate(t.createdAt)} · {t.role === "BUYER" ? `Achat${t.sellerName ? ` chez ${t.sellerName}` : ""}` : `Vente à ${t.buyerName}`}
              </span>
            </div>
            <strong>{money(t.amount)}</strong>
            <StatusPill status={t.status} label={t.statusLabel} />
            <b>→</b>
          </button>
        ))}
      </section>
    </div>
  );
}
