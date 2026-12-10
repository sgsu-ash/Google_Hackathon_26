
import { useState } from "react";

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
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      title: "High Risk URL Detected",
      message: "A suspicious URL containing banking and verification keywords was detected.",
      type: "High Risk",
      time: "Just now",
      read: false
    },
    {
      id: 2,
      title: "Suspicious Message Detected",
      message: "Urgent language and suspicious keywords were found in the scanned message.",
      type: "Suspicious",
      time: "5 minutes ago",
      read: false
    },
    {
      id: 3,
      title: "Transaction Risk Warning",
      message: "A high-value transaction requires additional verification.",
      type: "High Risk",
      time: "15 minutes ago",
      read: false
    },
    {
      id: 4,
      title: "Security Check Completed",
      message: "Your recent message scan completed without suspicious indicators.",
      type: "Safe",
      time: "30 minutes ago",
      read: true
    }
  ]);

  const pages = [
    "Dashboard",
    "Message Scanner",
    "History",
    "Alerts",
    "Transaction Analyzer",
    "URL Scanner"
  ];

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

  const markAsRead = (id) => {
    setAlerts(prev =>
      prev.map(alert =>
        alert.id === id
          ? { ...alert, read: true }
          : alert
      )
    );
  };

  const markAllRead = () => {
    setAlerts(prev =>
      prev.map(alert => ({ ...alert, read: true }))
    );
  };

  const clearAlerts = () => {
    setAlerts([]);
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
