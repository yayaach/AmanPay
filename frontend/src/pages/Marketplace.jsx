import { useEffect, useState } from "react";
import { api } from "../api";
import { money } from "../utils";

export default function Marketplace({ onPurchased, showMessage }) {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [buyingId, setBuyingId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const list = await api.products(query);
        if (!cancelled) setProducts(list);
      } catch (err) {
        if (!cancelled) showMessage(err.message, "error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, showMessage]);

  const buy = async (product) => {
    const ok = window.confirm(`Acheter « ${product.title} » pour ${money(product.amount)} ?\n\nSimulation : aucun paiement réel n'est effectué.`);
    if (!ok) return;
    setBuyingId(product.id);
    try {
      const tx = await api.createTransaction({ productId: product.id });
      onPurchased(tx);
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <div className="page-content">
      <div className="page-title">
        <span className="section-eyebrow">ACHETER EN CONFIANCE</span>
        <h1>Marketplace</h1>
        <p>Parcourez les produits proposés par les vendeurs AmanPay. Votre paiement est protégé jusqu'à la réception.</p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span>⌕</span>
          <input placeholder="Rechercher un produit..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <p className="loading">Chargement des produits...</p>
      ) : products.length === 0 ? (
        <p className="empty-state">Aucun produit ne correspond à votre recherche.</p>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <article className="product-card" key={p.id}>
              <img src={p.imageUrl} alt={p.title} />
              <div className="product-body">
                <h3>{p.title}</h3>
                <span className="product-meta">Vendu par {p.sellerName}</span>
                {p.description && <p>{p.description}</p>}
                <div className="product-actions">
                  <span className="product-price">{money(p.amount)}</span>
                  {p.mine ? (
                    <span className="muted">Votre produit</span>
                  ) : (
                    <button className="primary-button" disabled={buyingId === p.id} onClick={() => buy(p)}>
                      {buyingId === p.id ? "..." : "Acheter"} <span>→</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="disclaimer">Prototype pédagogique : aucun paiement réel n'est effectué.</p>
    </div>
  );
}
