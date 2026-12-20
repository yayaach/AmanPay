import { useState } from "react";
import { initial, dateTime } from "../utils";

export default function Topbar({
  user, search, onSearch, notifications, onOpenNotification, onReadAll, navigate, onLogout,
}) {
  const [profileMenu, setProfileMenu] = useState(false);
  const [notifMenu, setNotifMenu] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="topbar">
      <div className="search-box">
        <span>⌕</span>
        <input
          placeholder="Rechercher une transaction..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
        {search && (
          <button type="button" className="text-link" onClick={() => onSearch("")} aria-label="Effacer la recherche">×</button>
        )}
      </div>

      <div className="topbar-actions">
        <div className="notif-wrap">
          <button
            className="notification-button"
            title="Notifications"
            onClick={() => { setNotifMenu(!notifMenu); setProfileMenu(false); }}
          >
            ♧
            {unread > 0 && <span className="notif-badge">{unread > 9 ? "9+" : unread}</span>}
          </button>
          {notifMenu && (
            <div className="notif-dropdown">
              <div className="notif-head">
                <strong>Notifications</strong>
                {unread > 0 && <button className="text-link" onClick={onReadAll}>Tout marquer comme lu</button>}
              </div>
              {notifications.length === 0 && <p className="notif-empty">Aucune notification pour le moment.</p>}
              {notifications.map((n) => (
                <button
                  key={n.id}
                  className={n.read ? "notif-item" : "notif-item unread"}
                  onClick={() => { setNotifMenu(false); onOpenNotification(n); }}
                >
                  {n.message}
                  <small>{dateTime(n.createdAt)}</small>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="profile-wrap">
          <button className="top-avatar" onClick={() => { setProfileMenu(!profileMenu); setNotifMenu(false); }}>
            {user.profileImage ? <img src={user.profileImage} alt="Profil" /> : initial(user.name)}
          </button>
          {profileMenu && (
            <div className="profile-dropdown">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
              <button onClick={() => { navigate("account"); setProfileMenu(false); }}>Mon compte</button>
              <button onClick={onLogout}>↪ Déconnexion</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
