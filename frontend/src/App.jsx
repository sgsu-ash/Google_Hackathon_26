import { useState, useEffect } from "react";
import { apiRequest } from "./services/api";

import MessageScanner from "./pages/MessageScanner";
import History from "./pages/History";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";

import Alerts from "./pages/Alerts";
import TransactionAnalyzer from "./pages/TransactionAnalyzer";
import URLScanner from "./pages/URLScanner";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [searchMessage, setSearchMessage] = useState("");

  // Shared notification data
const [alerts, setAlerts] = useState([]);

  const pages = [
    "Dashboard",
    "Message Scanner",
    "History",
    "Alerts",
    "Transaction Analyzer",
    "URL Scanner"
  ];

useEffect(() => {
  const fetchAlerts = async () => {
    try {
      const data = await apiRequest("/api/alerts");

      const formattedAlerts = data.alerts.map((alert) => ({
        id: alert.id,
        title: alert.alert_type || "Security Alert",
        message: alert.message,
        type: alert.alert_type || "Suspicious",
        time: alert.created_at
          ? new Date(alert.created_at).toLocaleString()
          : "Time unavailable",
        read: alert.is_read,
      }));

      setAlerts(formattedAlerts);
    } catch (error) {
      console.error("Failed to fetch alerts:", error);
    }
  };

  fetchAlerts();
}, []);
  const handleSearch = (value) => {
    setSearchMessage("");

    if (!value.trim()) {
      setActivePage("Dashboard");
      return;
    }

    const matchedPage = pages.find(page =>
      page.toLowerCase().includes(value.trim().toLowerCase())
    );

    if (matchedPage) {
      setActivePage(matchedPage);
    } else {
      setSearchMessage("No matching page found.");
    }
  };

  const markAsRead = async (id) => {
  try {
    await apiRequest(`/api/alerts/${id}/read`, null, "PATCH");

    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id ? { ...alert, read: true } : alert
      )
    );
  } catch (error) {
    console.error("Failed to mark alert as read:", error);
  }
};
  const markAllRead = async () => {
  try {
    await apiRequest("/api/alerts/read-all", null, "PATCH");

    setAlerts((prev) =>
      prev.map((alert) => ({ ...alert, read: true }))
    );
  } catch (error) {
    console.error("Failed to mark all alerts as read:", error);
  }
};

  const clearAlerts = async () => {
  const confirmDelete = window.confirm(
    "Are you sure you want to clear all alerts?"
  );

  if (!confirmDelete) return;

  try {
    await apiRequest("/api/alerts", null, "DELETE");

    setAlerts([]);
  } catch (error) {
    console.error("Failed to clear alerts:", error);
  }

};
  return (
    <div className="app-container">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">

        <Navbar
          activePage={activePage}
          onSearch={handleSearch}
          alerts={alerts}
          markAsRead={markAsRead}
          markAllRead={markAllRead}
          clearAlerts={clearAlerts}
          onNavigate={setActivePage}
        />

        <div className="page-content">

          {searchMessage && (
            <p className="search-message">
              {searchMessage}
            </p>
          )}

          {activePage === "Dashboard" && <Dashboard />}

          {activePage === "Message Scanner" && <MessageScanner />}

          {activePage === "History" && <History />}

          {activePage === "Alerts" && (
            <Alerts
              alerts={alerts}
              markAsRead={markAsRead}
              markAllRead={markAllRead}
              clearAlerts={clearAlerts}
            />
          )}

          {activePage === "Transaction Analyzer" && (
            <TransactionAnalyzer />
          )}

          {activePage === "URL Scanner" && <URLScanner />}

          {!pages.includes(activePage) && (
            <h2>{activePage} page coming soon...</h2>
          )}

        </div>

      </main>

    </div>
  );
}

export default App;
