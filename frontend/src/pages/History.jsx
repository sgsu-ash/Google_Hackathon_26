import { useState, useEffect } from "react";
import { apiRequest } from "../services/api";
import {
  ShieldCheck,
  AlertTriangle,
  XCircle,
  History as HistoryIcon,
} from "lucide-react";

function History() {
  const [history, setHistory] = useState([]);
  const [expandedItems, setExpandedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/history/reports");

      const formattedHistory = data.reports.map((item) => ({
        id: item.id,
        risk:
          item.risk_category === "Low" || item.risk_category === "Safe"
            ? "Safe"
            : item.risk_category === "Medium" ||
                item.risk_category === "Uncertain"
              ? "Suspicious"
              : "High Risk",
        message: item.content || item.url || item.type,
        score: item.risk_score ?? 0,
        reasons:
          item.reasons ||
          (item.reason ? [item.reason] : []),
        date: item.created_at
          ? new Date(item.created_at).toLocaleString()
          : "Date unavailable",
        type: item.type,
      }));

      setHistory(formattedHistory);
    } catch (err) {
      setError(err.message || "Failed to load history.");
    } finally {
      setLoading(false);
    }
  };

  fetchHistory();
}, []);

  const totalScans = history.length;

  const safeCount = history.filter((item) => item.risk === "Safe").length;

  const suspiciousCount = history.filter(
    (item) => item.risk === "Suspicious",
  ).length;

  const highRiskCount = history.filter(
    (item) => item.risk === "High Risk",
  ).length;

  // Clear History Function
  const handleClearHistory = () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete all scan history?",
    );

    if (confirmDelete) {
      localStorage.removeItem("scanHistory");
      setHistory([]);
    }
  };

  // Delete Individual Scan
  const handleDeleteScan = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this scan?",
    );

    if (confirmDelete) {
      const updatedHistory = history.filter((item) => item.id !== id);

      setHistory(updatedHistory);

      localStorage.setItem("scanHistory", JSON.stringify(updatedHistory));

      setExpandedItems((prev) => prev.filter((itemId) => itemId !== id));
    }
  };

  // View Details / Hide Details Function
  const toggleDetails = (id) => {
    setExpandedItems((prev) =>
      prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id],
    );
  };

  const summaryCards = [
    {
      title: "Total Scans",
      count: totalScans,
      icon: HistoryIcon,
    },
    {
      title: "Safe",
      count: safeCount,
      icon: ShieldCheck,
    },
    {
      title: "Suspicious",
      count: suspiciousCount,
      icon: AlertTriangle,
    },
    {
      title: "High Risk",
      count: highRiskCount,
      icon: XCircle,
    },
  ];

  return (
    <div className="history-page">
      <h1>Risk Analysis History</h1>

      <p>View your previously scanned messages and their results.</p>

      <button
        className="clear-history-btn"
        onClick={handleClearHistory}
        type="button"
      >
        Clear History
      </button>

      {/* Summary Cards */}
      <div className="history-summary-grid">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="history-summary-card" key={card.title}>
              <Icon size={25} />
              <h3>{card.title}</h3>
              <h2>{card.count}</h2>
            </div>
          );
        })}
      </div>

      {/* History Records */}
      <div className="history-list">
        <h2>Previous Scans</h2>

        {loading ? (
  <p>Loading history...</p>
) : error ? (
  <p>{error}</p>
) : history.length === 0 ? (
  <p>No scan history available yet.</p>
) : (
          history.map((item) => (
            <div className="history-card" key={item.id}>
              <h3
                className={`risk-badge ${
                  item.risk === "Safe"
                    ? "safe"
                    : item.risk === "Suspicious"
                      ? "suspicious"
                      : "high-risk"
                }`}
              >
                {item.risk}
              </h3>

              <p>{item.message}</p>

              <p>Risk Score: {item.score}/100</p>

              <button
                className="view-details-btn"
                type="button"
                onClick={() => toggleDetails(item.id)}
              >
                {expandedItems.includes(item.id)
                  ? "Hide Details"
                  : "View Details"}
              </button>

              {expandedItems.includes(item.id) && (
                <div className="detection-reasons">
                  <h4>Detection Reasons</h4>

                  {item.reasons && item.reasons.length > 0 ? (
                    <ul>
                      {item.reasons.map((reason, index) => (
                        <li key={index}>{reason}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No major suspicious indicators found.</p>
                  )}
                </div>
              )}
              <p>Date: {item.date}</p>

              <button
                className="delete-scan-btn"
                type="button"
                onClick={() => handleDeleteScan(item.id)}
              >
                Delete Scan
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default History;
