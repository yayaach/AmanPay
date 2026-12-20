import { useState } from "react";
import { api, setToken } from "../api";
import { prepareUpload } from "../utils";

export default function AuthScreen({ onAuth, notice }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Maroc");
  const [profileImage, setProfileImage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const switchMode = (next) => {
    setMode(next);
    setMessage("");
  };

  const handleImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setProfileImage(await prepareUpload(file, { max: 320 }));
    } catch (err) {
      setMessage(err.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setMessage("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (mode === "signup" && !name.trim()) {
      setMessage("Veuillez saisir votre nom complet.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      const res =
        mode === "login"
          ? await api.login(email.trim(), password)
          : await api.register({ name: name.trim(), email: email.trim(), password, phone, country, profileImage });
      setToken(res.token);
      onAuth(res.user);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const shownMessage = message || notice;

  return (
    <div className="auth-screen">
      <section className="auth-left">
        <div className="auth-brand">
          <div className="auth-logo">
            <svg viewBox="0 0 48 48" fill="none">
              <path d="M24 3L42 10V22C42 33 34 41 24 45C14 41 6 33 6 22V10L24 3Z" fill="#D8F2E5" />
              <path d="M24 7L38 13V22C38 30 32 37 24 41C16 37 10 30 10 22V13L24 7Z" fill="#16865D" />
              <path d="M16 24L22 30L33 18" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span>AmanPay</span>
        </div>

        <div className="auth-trust">SECURE <span>•</span> TRUSTED <span>•</span> RELIABLE</div>

        <div className="auth-intro">
          <span className="auth-eyebrow">LA CONFIANCE À CHAQUE TRANSACTION</span>
          <h1>Pay Safely.<br /><span>Buy Confidently.</span></h1>
          <p>Une nouvelle façon d'acheter et de vendre<br className="desktop-break" /> en toute sérénité.</p>
        </div>

        <div className="auth-benefits">
          <div className="auth-benefit"><span className="benefit-icon">♢</span><span>Paiement<br />sécurisé</span></div>
          <div className="auth-benefit"><span className="benefit-icon">⇄</span><span>Transactions<br />transparentes</span></div>
          <div className="auth-benefit"><span className="benefit-icon">✓</span><span>Suivi à chaque<br />étape</span></div>
        </div>

        <div className="auth-visual">
          <div className="visual-orbit orbit-one"></div>
          <div className="visual-orbit orbit-two"></div>
          <div className="visual-card">
            <div className="visual-card-top"><span className="visual-card-dot"></span><span>AMANPAY</span></div>
            <div className="visual-card-chip"></div>
            <div className="visual-card-number">•••• &nbsp; •••• &nbsp; ••••</div>
            <div className="visual-card-bottom"><span>SECURE PAYMENT</span><span>✓</span></div>
          </div>
          <div className="visual-shield">
            <svg viewBox="0 0 100 112" fill="none">
              <path d="M50 4L91 20V49C91 76 74 96 50 108C26 96 9 76 9 49V20L50 4Z" fill="#D9F4E6" stroke="#78CBA5" strokeWidth="3" />
              <path d="M50 14L81 26V49C81 69 69 85 50 96C31 85 19 69 19 49V26L50 14Z" fill="#16865D" />
              <path d="M33 53L45 65L68 41" stroke="white" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="visual-status"><span className="status-check">✓</span><div><strong>Paiement protégé</strong><small>Transaction sécurisée</small></div></div>
        </div>

        <div className="auth-footer-left"><span>↗</span> AmanPay — La confiance à chaque transaction</div>
      </section>

      <section className="auth-right">
        <div className="auth-form-card">
          <div className="auth-tabs">
            <button type="button" className={mode === "login" ? "auth-tab active" : "auth-tab"} onClick={() => switchMode("login")}>Se connecter</button>
            <button type="button" className={mode === "signup" ? "auth-tab active" : "auth-tab"} onClick={() => switchMode("signup")}>Créer un compte</button>
          </div>

          <div className="auth-heading">
            <span className="auth-heading-icon">✦</span>
            <h2>{mode === "login" ? "Bienvenue chez AmanPay" : "Rejoignez AmanPay"}</h2>
            <p>{mode === "login" ? "Connectez-vous à votre espace personnel." : "Créez votre compte et achetez en toute confiance."}</p>
          </div>

          <form className="auth-form" onSubmit={submit}>
            {mode === "signup" && (
              <>
                <label className="auth-field"><span>Nom complet</span><input type="text" placeholder="Votre nom complet" value={name} onChange={(e) => setName(e.target.value)} required /></label>
                <div className="auth-field-row">
                  <label className="auth-field"><span>Téléphone</span><input type="tel" placeholder="+212 6..." value={phone} onChange={(e) => setPhone(e.target.value)} required /></label>
                  <label className="auth-field"><span>Pays</span><select value={country} onChange={(e) => setCountry(e.target.value)}><option>Maroc</option><option>France</option><option>Belgique</option><option>Espagne</option><option>Autre</option></select></label>
                </div>
                <label className="auth-field"><span>Photo de profil (facultatif)</span><input type="file" accept="image/*" onChange={handleImage} /></label>
                {profileImage && <img src={profileImage} alt="Profil" className="profile-preview" />}
              </>
            )}

            <label className="auth-field"><span>Adresse e-mail</span><div className="auth-input-wrap"><span className="field-icon">✉</span><input type="email" placeholder="exemple@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div></label>
            <label className="auth-field"><span>Mot de passe</span><div className="auth-input-wrap"><span className="field-icon">♙</span><input type={showPassword ? "text" : "password"} placeholder="Votre mot de passe (6 caractères min.)" value={password} onChange={(e) => setPassword(e.target.value)} required /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>{showPassword ? "Masquer" : "Voir"}</button></div></label>

            {mode === "login" && (
              <div className="auth-options">
                <label className="remember-option"><input type="checkbox" /><span>Se souvenir de moi</span></label>
                <button type="button" className="forgot-password" onClick={() => setMessage("La réinitialisation du mot de passe sera disponible dans une prochaine version.")}>Mot de passe oublié ?</button>
              </div>
            )}

            {shownMessage && <p className="auth-message">{shownMessage}</p>}
            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Veuillez patienter..." : mode === "login" ? "Se connecter" : "Créer mon compte"} <span>→</span>
            </button>
          </form>

          <div className="auth-secure-note"><span>✓</span> Vos données sont traitées avec confidentialité.</div>
          <div className="auth-switch">
            {mode === "login" ? (
              <>Vous n'avez pas de compte ? <button type="button" onClick={() => switchMode("signup")}>S'inscrire</button></>
            ) : (
              <>Vous avez déjà un compte ? <button type="button" onClick={() => switchMode("login")}>Se connecter</button></>
            )}
          </div>
          {mode === "login" && (
            <p className="demo-hint">
              Comptes de démonstration (mot de passe <strong>demo1234</strong>) :<br />
              <strong>sara@amanpay.demo</strong> (acheteuse) · <strong>karim@amanpay.demo</strong> (vendeur)
            </p>
          )}
        </div>
        <div className="auth-bottom-note"><span>AMANPAY</span> · Une transaction plus sereine.</div>
      </section>
    </div>
  );
}
