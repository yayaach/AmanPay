import { useCallback, useEffect, useState } from "react";
import "./App.css";
import "./extra.css";
import { api, getToken, setToken, setUnauthorizedHandler } from "./api";

import AuthScreen from "./components/AuthScreen";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

import Dashboard from "./pages/Dashboard";
import Marketplace from "./pages/Marketplace";
import MyProducts from "./pages/MyProducts";
import Transactions from "./pages/Transactions";
import TransactionDetails from "./pages/TransactionDetails";
import Inspection from "./pages/Inspection";
import Delivery from "./pages/Delivery";
import Complaints from "./pages/Complaints";
import Account from "./pages/Account";
import Help from "./pages/Help";

const REFRESH_MS = 20000;

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(() => Boolean(getToken()));
  const [authNotice, setAuthNotice] = useState("");

  const [page, setPage] = useState("dashboard");
  const [selectedRef, setSelectedRef] = useState(null);
  const [search, setSearch] = useState("");
  const [flash, setFlash] = useState(null); // { text, type }

  const [transactions, setTransactions] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const showMessage = useCallback((text, type = "info") => setFlash(text ? { text, type } : null), []);

  const logout = useCallback((notice = "") => {
    setToken(null);
    setUser(null);
    setTransactions([]);
    setComplaints([]);
    setNotifications([]);
    setSearch("");
    setFlash(null);
    setPage("dashboard");
    setSelectedRef(null);
    setAuthNotice(typeof notice === "string" ? notice : "");
  }, []);

  // Session expiree : le client HTTP nous previent.
  useEffect(() => {
    setUnauthorizedHandler(() => logout("Votre session a expiré. Veuillez vous reconnecter."));
  }, [logout]);

  // Reprise de session au chargement de la page.
  useEffect(() => {
    if (!getToken()) return undefined;
    let cancelled = false;
    api.me()
      .then((u) => !cancelled && setUser(u))
      .catch((err) => {
        if (err.status === 0) setAuthNotice(err.message);
        else setToken(null);
      })
      .finally(() => !cancelled && setBooting(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const [tx, co, no] = await Promise.all([api.transactions(), api.complaints(), api.notifications()]);
      setTransactions(tx);
      setComplaints(co);
      setNotifications(no);
    } catch {
      // Echec silencieux : le prochain rafraichissement reessaiera.
    }
  }, []);

  useEffect(() => {
    if (!user?.id) return undefined;
    refreshAll();
    const id = setInterval(refreshAll, REFRESH_MS);
    return () => clearInterval(id);
  }, [user?.id, refreshAll]);

  const navigate = useCallback((next) => {
    setPage(next);
    setFlash(null);
  }, []);

  const openTransaction = useCallback((reference) => {
    setSelectedRef(reference);
    setPage("transaction-details");
    setFlash(null);
  }, []);

  const upsertTransaction = useCallback((tx) => {
    setTransactions((list) =>
      list.some((t) => t.reference === tx.reference)
        ? list.map((t) => (t.reference === tx.reference ? tx : t))
        : [tx, ...list]
    );
    api.notifications().then(setNotifications).catch(() => {});
  }, []);

  const onTransactionCreated = (tx, open = true) => {
    upsertTransaction(tx);
    if (open) openTransaction(tx.reference);
  };

  const onPurchased = (tx) => {
    upsertTransaction(tx);
    openTransaction(tx.reference);
    showMessage("Commande créée : votre paiement est sécurisé (simulation).");
  };

  const onSearch = (value) => {
    setSearch(value);
    if (value.trim() && page !== "transactions") setPage("transactions");
  };

  const readAllNotifications = async () => {
    try {
      await api.readAllNotifications();
      setNotifications((list) => list.map((n) => ({ ...n, read: true })));
    } catch (err) {
      showMessage(err.message, "error");
    }
  };

  const openNotification = async (notification) => {
    if (!notification.read) {
      try {
        await api.readNotification(notification.id);
        setNotifications((list) => list.map((n) => (n.id === notification.id ? { ...n, read: true } : n)));
      } catch {
        // Non bloquant.
      }
    }
    if (notification.link) openTransaction(notification.link);
  };

  if (booting) return <p className="loading">Chargement...</p>;

  if (!user) {
    return (
      <AuthScreen
        notice={authNotice}
        onAuth={(u) => {
          setAuthNotice("");
          setUser(u);
          setPage("dashboard");
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        navigate={navigate}
        user={user}
        transactions={transactions}
        complaints={complaints}
        onLogout={() => logout()}
      />

      <main className="main-area">
        <Topbar
          user={user}
          search={search}
          onSearch={onSearch}
          notifications={notifications}
          onOpenNotification={openNotification}
          onReadAll={readAllNotifications}
          navigate={navigate}
          onLogout={() => logout()}
        />

        {flash && (
          <div className={flash.type === "error" ? "app-message error" : "app-message"}>
            {flash.text}
            <button onClick={() => setFlash(null)}>×</button>
          </div>
        )}

        {page === "dashboard" && (
          <Dashboard
            user={user}
            transactions={transactions}
            openTransaction={openTransaction}
            navigate={navigate}
            showMessage={showMessage}
          />
        )}

        {page === "marketplace" && <Marketplace onPurchased={onPurchased} showMessage={showMessage} />}

        {page === "my-products" && <MyProducts user={user} navigate={navigate} showMessage={showMessage} />}

        {page === "transactions" && (
          <Transactions
            user={user}
            transactions={transactions}
            search={search}
            openTransaction={openTransaction}
            onCreated={onTransactionCreated}
            showMessage={showMessage}
          />
        )}

        {page === "transaction-details" && selectedRef && (
          <TransactionDetails
            key={selectedRef}
            reference={selectedRef}
            onChanged={upsertTransaction}
            onBack={() => navigate("transactions")}
            showMessage={showMessage}
          />
        )}

        {page === "inspection" && (
          <Inspection
            transactions={transactions}
            openTransaction={openTransaction}
            onChanged={upsertTransaction}
            showMessage={showMessage}
          />
        )}

        {page === "delivery" && <Delivery transactions={transactions} openTransaction={openTransaction} />}

        {page === "complaints" && (
          <Complaints
            transactions={transactions}
            complaints={complaints}
            onCreated={(c) => setComplaints((list) => [c, ...list])}
            openTransaction={openTransaction}
            showMessage={showMessage}
          />
        )}

        {page === "account" && <Account user={user} onUserChanged={setUser} showMessage={showMessage} />}

        {page === "help" && <Help />}
      </main>
    </div>
  );
}
