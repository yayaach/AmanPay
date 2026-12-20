import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { money, prepareUpload } from "../utils";

export default function MyProducts({ user, navigate, showMessage }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [fileKey, setFileKey] = useState(0);

  const load = useCallback(async () => {
    try {
      setProducts(await api.myProducts());
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showMessage]);

  useEffect(() => {
    if (user.seller) load();
  }, [user.seller, load]);

  if (!user.seller) {
    return (
      <div className="page-content">
        <div className="page-title"><span className="section-eyebrow">ESPACE VENDEUR</span><h1>Mes produits</h1></div>
        <section className="content-card seller-card">
          <div>
            <h2>Devenez vendeur pour publier vos produits</h2>
            <p>Complétez l'étape de vérification dans votre compte.</p>
          </div>
          <button className="primary-button" onClick={() => navigate("account")}>Aller à mon compte →</button>
        </section>
      </div>
    );
  }

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImageUrl(await prepareUpload(file, { max: 640 }));
    } catch (err) {
      showMessage(err.message, "error");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await api.createProduct({
        title: title.trim(),
        amount: Number(amount),
        description: description.trim(),
        imageUrl,
      });
      setProducts((list) => [created, ...list]);
      setTitle("");
      setAmount("");
      setDescription("");
      setImageUrl("");
      setFileKey((k) => k + 1);
      showMessage("Produit publié sur la marketplace.");
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`Retirer « ${product.title} » de la marketplace ?`)) return;
    try {
      await api.deleteProduct(product.id);
      setProducts((list) => list.filter((p) => p.id !== product.id));
      showMessage("Produit retiré.");
    } catch (err) {
      showMessage(err.message, "error");
    }
  };

  return (
    <div className="page-content">
      <div className="page-title">
        <span className="section-eyebrow">ESPACE VENDEUR</span>
        <h1>Mes produits</h1>
        <p>Publiez vos produits. Les commandes arrivent dans « Transactions » (onglet Mes ventes).</p>
      </div>

      <div className="two-column">
        <section className="content-card">
          <h2>Nouveau produit</h2>
          <form className="standard-form" onSubmit={submit}>
            <label>Nom du produit<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. iPad Air 5" required maxLength={120} /></label>
            <label>Prix (MAD)<input type="number" min="1" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Ex. 4500" required /></label>
            <label>Description<textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="État, accessoires, garantie..." maxLength={2000} /></label>
            <label>Photo (facultatif)<input key={fileKey} type="file" accept="image/*" onChange={onFile} /></label>
            {imageUrl && <img src={imageUrl} alt="Aperçu" className="profile-preview" />}
            <button className="primary-button" disabled={saving}>{saving ? "Publication..." : "Publier le produit"} <span>→</span></button>
          </form>
        </section>

        <section className="content-card">
          <h2>Mes produits publiés</h2>
          {loading ? (
            <p className="loading">Chargement...</p>
          ) : products.length === 0 ? (
            <p className="empty-state">Vous n'avez publié aucun produit.</p>
          ) : (
            products.map((p) => (
              <div className="my-product-line" key={p.id}>
                <img src={p.imageUrl} alt="" />
                <div><strong>{p.title}</strong><span>{p.description || "Sans description"}</span></div>
                <strong>{money(p.amount)}</strong>
                <button className="danger-link" onClick={() => remove(p)}>Retirer</button>
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
