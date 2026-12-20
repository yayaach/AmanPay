const BASE_ITEMS = [
  ["dashboard", "Dashboard", "⌂"],
  ["marketplace", "Marketplace", "▦"],
  ["transactions", "Transactions", "⇄"],
  ["inspection", "Inspection", "◇"],
  ["delivery", "Delivery", "▣"],
  ["complaints", "Réclamations", "◉"],
  ["account", "My Account", "♙"],
  ["help", "Help", "?"],
];

export default function Sidebar({ page, navigate, user, transactions, complaints, onLogout }) {
  const items = user.seller
    ? [...BASE_ITEMS.slice(0, 2), ["my-products", "Mes produits", "✦"], ...BASE_ITEMS.slice(2)]
    : BASE_ITEMS;
  const active = page === "transaction-details" ? "transactions" : page;

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">✓</div>
        <span>AmanPay</span>
      </div>

      <div className="sidebar-label">MENU PRINCIPAL</div>
      <nav className="side-nav">
        {items.map(([key, label, icon]) => (
          <button key={key} className={active === key ? "nav-item active" : "nav-item"} onClick={() => navigate(key)}>
            <span className="nav-icon">{icon}</span>
            <span>{label}</span>
            {key === "transactions" && transactions.length > 0 && <small>{transactions.length}</small>}
            {key === "complaints" && complaints.length > 0 && <small>{complaints.length}</small>}
          </button>
        ))}
      </nav>

      <div className="sidebar-security">
        <div className="security-symbol">✓</div>
        <strong>Transactions sécurisées</strong>
        <span>Notre priorité</span>
      </div>
      <button className="sidebar-logout" onClick={onLogout}>↪ Déconnexion</button>
    </aside>
  );
}
