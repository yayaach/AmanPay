import { useState } from "react";
import { api } from "../api";
import StatusPill from "../components/StatusPill";
import { money, shortDate } from "../utils";

export default function Dashboard({ user, transactions, openTransaction, navigate, showMessage }) {
  const [reference, setReference] = useState("");

  const totalAmount = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
  const activeCount = transactions.filter((t) => t.status !== "RELEASED").length;

  const track = async () => {
    const ref = reference.trim();
    if (!ref) return;
    const local = transactions.find((t) => t.reference.toLowerCase() === ref.toLowerCase());
    if (local) return openTransaction(local.reference);
    try {
      const found = await api.transaction(ref.toUpperCase());
      openTransaction(found.reference);
    } catch {
      showMessage("Référence introuvable. Vérifiez votre numéro de transaction.", "error");
    }
  };

  return (
    <div className="page-content dashboard-page">
      <div className="dashboard-layout">
        <div className="dashboard-main">
          <section className="dashboard-hero">
            <div className="hero-copy">
              <span className="section-eyebrow">BIENVENUE SUR AMANPAY</span>
              <h1>Bonjour, {user.name} !</h1>
              <p>Vos achats sont protégés à chaque étape.</p>
              <div className="hero-points"><span>✓ Paiement sécurisé</span><span>✓ Suivi transparent</span></div>
              <button className="primary-button" onClick={() => navigate("transactions")}>Voir mes transactions <span>→</span></button>
            </div>
            <div className="hero-art">
              <div className="hero-art-circle"></div>
              <div className="hero-phone"><div className="phone-notch"></div><div className="phone-shield">✓</div><strong>Paiement<br />protégé</strong><small>AMANPAY</small></div>
              <div className="hero-mini-shield">✓</div>
            </div>
          </section>

          <section className="stats-grid">
            <div className="stat-card"><div className="stat-icon green">⇄</div><div><span>Transactions</span><strong>{transactions.length}</strong></div></div>
            <div className="stat-card"><div className="stat-icon lavender">▤</div><div><span>Montant total</span><strong>{money(totalAmount)}</strong></div></div>
            <div className="stat-card"><div className="stat-icon mint">◷</div><div><span>En cours</span><strong>{activeCount}</strong></div></div>
          </section>

          <section className="section-block">
            <div className="section-heading">
              <div><span className="section-eyebrow">VOTRE ACTIVITÉ</span><h2>Dernières transactions</h2></div>
              <button className="text-link" onClick={() => navigate("transactions")}>Voir tout →</button>
            </div>
            <div className="recent-list">
              {transactions.slice(0, 4).map((t) => (
                <button className="recent-row" key={t.reference} onClick={() => openTransaction(t.reference)}>
                  <img src={t.imageUrl} alt={t.productTitle} />
                  <div className="recent-info">
                    <strong>{t.productTitle}</strong>
                    <span>{t.reference} · {shortDate(t.createdAt)} · {t.role === "BUYER" ? "Achat" : "Vente"}</span>
                  </div>
                  <strong className="recent-price">{money(t.amount)}</strong>
                  <StatusPill status={t.status} label={t.statusLabel} />
                  <span className="row-arrow">→</span>
                </button>
              ))}
              {transactions.length === 0 && <p className="empty-state">Aucune transaction pour le moment.</p>}
            </div>
          </section>
        </div>

        <aside className="dashboard-aside">
          <div className="quick-track card-panel">
            <div className="aside-icon">⌖</div>
            <h3>Suivi rapide</h3>
            <p>Suivez votre transaction en un clic.</p>
            <input
              placeholder="Entrez votre référence..."
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && track()}
            />
            <button className="primary-button full" onClick={track}>Suivre →</button>
          </div>
          <div className="security-card">
            <div className="security-card-icon">✓</div>
            <h3>Paiement sécurisé</h3>
            <p>Votre paiement reste protégé pendant les étapes de livraison et de vérification.</p>
            <button className="text-link" onClick={() => navigate("help")}>En savoir plus →</button>
          </div>
          <div className="mini-help card-panel">
            <span>Besoin d'aide ?</span>
            <strong>Nous sommes là pour vous.</strong>
            <button className="text-link" onClick={() => navigate("help")}>Centre d'aide →</button>
          </div>
        </aside>
      </div>
    </div>
  );
}
