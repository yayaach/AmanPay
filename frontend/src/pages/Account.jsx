import { useState } from "react";
import { api } from "../api";
import { initial, prepareUpload } from "../utils";

export default function Account({ user, onUserChanged, showMessage }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");
  const [country, setCountry] = useState(user.country || "Maroc");
  const [photo, setPhoto] = useState("");
  const [saving, setSaving] = useState(false);

  const [showSellerForm, setShowSellerForm] = useState(false);
  const [idFile, setIdFile] = useState("");
  const [selfie, setSelfie] = useState("");
  const [sending, setSending] = useState(false);

  const pick = (setter, options) => async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setter(await prepareUpload(file, options));
    } catch (err) {
      showMessage(err.message, "error");
      e.target.value = "";
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateProfile({ name: name.trim(), phone: phone.trim(), country, profileImage: photo });
      onUserChanged(updated);
      setEditing(false);
      setPhoto("");
      showMessage("Votre profil a été mis à jour.");
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const submitSeller = async (e) => {
    e.preventDefault();
    if (!idFile || !selfie) {
      showMessage("Ajoutez les deux fichiers pour continuer.", "error");
      return;
    }
    setSending(true);
    try {
      const updated = await api.requestSeller(idFile, selfie);
      onUserChanged(updated);
      setShowSellerForm(false);
      showMessage(updated.seller ? "Votre compte vendeur est activé." : "Votre demande de vérification a été envoyée.");
    } catch (err) {
      showMessage(err.message, "error");
    } finally {
      setSending(false);
    }
  };

  const roleLabel = user.seller ? "Vendeur" : user.sellerStatus === "PENDING" ? "Acheteur · vérification vendeur en cours" : "Acheteur";

  return (
    <div className="page-content">
      <div className="page-title"><span className="section-eyebrow">ESPACE PERSONNEL</span><h1>Mon compte</h1><p>Gérez vos informations et votre profil.</p></div>

      <section className="content-card account-card">
        <div className="account-avatar">{user.profileImage ? <img src={user.profileImage} alt="Profil" /> : initial(user.name)}</div>
        <div className="account-details"><h2>{user.name}</h2><p>{user.email}</p><span className="role-pill">{roleLabel}</span></div>
      </section>

      <section className="content-card account-info">
        <div className="section-heading">
          <h2>Informations personnelles</h2>
          <button className="text-link" onClick={() => setEditing(!editing)}>{editing ? "Annuler" : "Modifier"}</button>
        </div>
        {editing ? (
          <form className="standard-form" onSubmit={saveProfile}>
            <label>Nom complet<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
            <label>Téléphone<input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
            <label>Pays
              <select value={country} onChange={(e) => setCountry(e.target.value)}>
                <option>Maroc</option><option>France</option><option>Belgique</option><option>Espagne</option><option>Autre</option>
              </select>
            </label>
            <label>Nouvelle photo de profil (facultatif)<input type="file" accept="image/*" onChange={pick(setPhoto, { max: 320 })} /></label>
            {photo && <img src={photo} alt="Aperçu" className="profile-preview" />}
            <button className="primary-button" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"} →</button>
          </form>
        ) : (
          <div className="info-grid">
            <div><span>Nom</span><strong>{user.name}</strong></div>
            <div><span>E-mail</span><strong>{user.email}</strong></div>
            <div><span>Téléphone</span><strong>{user.phone || "Non renseigné"}</strong></div>
            <div><span>Pays</span><strong>{user.country || "Maroc"}</strong></div>
          </div>
        )}
      </section>

      {!user.seller && user.sellerStatus !== "PENDING" && (
        <section className="content-card seller-card">
          <div>
            <span className="section-eyebrow">AMANPAY SELLER</span>
            <h2>Vous souhaitez vendre sur AmanPay ?</h2>
            <p>Complétez l'étape de vérification pour publier vos produits.</p>
          </div>
          <button className="primary-button" onClick={() => setShowSellerForm(!showSellerForm)}>{showSellerForm ? "Fermer" : "Devenir vendeur →"}</button>
        </section>
      )}

      {user.sellerStatus === "PENDING" && (
        <section className="content-card"><p className="success-note">Demande envoyée : votre vérification vendeur est en cours.</p></section>
      )}

      {showSellerForm && !user.seller && (
        <section className="content-card">
          <h2>Vérification vendeur</h2>
          <p className="muted">Les fichiers sont envoyés au serveur de démonstration. Ils ne sont pas vérifiés par un service d'identité réel et n'apparaissent jamais dans l'API.</p>
          <form className="standard-form" onSubmit={submitSeller}>
            <label>Document d'identité (image ou PDF, 450 Ko max.)<input type="file" accept="image/*,.pdf" onChange={pick(setIdFile, { max: 900, allowPdf: true })} required /></label>
            <label>Photo de vérification<input type="file" accept="image/*" onChange={pick(setSelfie, { max: 640 })} required /></label>
            <button className="primary-button" disabled={sending}>{sending ? "Envoi..." : "Soumettre la demande"} →</button>
          </form>
        </section>
      )}
    </div>
  );
}
