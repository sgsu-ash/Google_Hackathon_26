import { useState } from "react";
import { apiRequest } from "../services/api";

import {
  MessageSquare,
  ShieldCheck,
  Lock,
  ScanSearch,
  Trash2,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";


function MessageScanner() {
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);


  // Scan History State
  const [history, setHistory] = useState(() => {
    return JSON.parse(localStorage.getItem("scanHistory")) || [];
  });

  // Scam Detection Function
const handleScan = async () => {
  if (message.trim() === "") {
    setNotice("Please enter a message first.");
    setResult(null);
    return;
  }

  setNotice("");
  setResult(null);
  setLoading(true);

  try {
    const data = await apiRequest("/api/analyze/message", {
      message: message.trim(),
    });

    const score = Number(data.risk_score ?? 0);
    const prediction = data.prediction ?? "Needs Verification";
    const category = data.risk_category ?? "Uncertain";

    let riskClass = "safe-risk";

    if (category === "High") {
      riskClass = "high-risk";
    } else if (category === "Medium" || category === "Uncertain") {
      riskClass = "suspicious-risk";
    }

    const reasons = Array.isArray(data.reason)
      ? data.reason
      : data.reason
        ? [data.reason]
        : [];

    let description = "Analysis completed.";

    if (prediction === "Scam") {
      description = "The AI model detected potential scam indicators.";
    } else if (prediction === "Genuine") {
      description = "The AI model classified this message as genuine.";
    } else {
      description = "The message needs further verification.";
    }

    const scanResult = {
      score,
      risk: category,
      description,
      reasons,
      riskClass,
      prediction,
    };

    setResult(scanResult);

    // Save scan history
    const scanData = {
      id: Date.now(),
      message,
      score,
      risk: scanResult.risk,
      prediction,
      reasons,
      date: new Date().toLocaleString(),
    };

    const updatedHistory = [scanData, ...history];

    setHistory(updatedHistory);
    localStorage.setItem("scanHistory", JSON.stringify(updatedHistory));

  } catch (error) {
    console.error("Message analysis failed:", error);
    setNotice(error.message || "Unable to analyze the message. Please try again.");
  } finally {
    setLoading(false);
  }
};

  // Clear Message
  const handleClear = () => {
    setMessage("");
    setNotice("");
    setResult(null);
  };

  return (
    <div className="message-scanner">
      {/* Page Heading */}

      <div className="scanner-heading">
        <h1>Message Scanner</h1>
        <p>Check suspicious SMS, WhatsApp and other text messages.</p>
      </div>

      {/* Scanner Card */}

      <div className="scanner-card">
        <div className="scanner-title">
          <div className="scanner-title-icon">
            <MessageSquare size={25} />
          </div>

          <div>
            <h2>Check a Suspicious Message</h2>
            <p>Paste your message below for security analysis.</p>
          </div>
        </div>

        {/* Message Input */}

        <div className="message-input-section">
          <label>Enter Your Message</label>

          <textarea
            placeholder="Paste your suspicious SMS or WhatsApp message here..."
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setNotice("");
              setResult(null);
            }}
            rows={7}
            maxLength={2000}
          />

          <div className="message-input-footer">
            <span>{message.length}/2000 characters</span>

            <button className="clear-btn" onClick={handleClear} type="button">
              <Trash2 size={15} />
              Clear
            </button>
          </div>
        </div>

        {/* Scan Button */}

        <button
  className="scan-message-btn"
  onClick={handleScan}
  type="button"
  disabled={loading}
>
  <ScanSearch size={20} />
  {loading ? "Analyzing..." : "Scan Message"}
</button>

        {notice && (
          <p className="scanner-notice" role="status">
            {notice}
          </p>
        )}

        {/* Scan Result */}

        {result && (
          <div className={`scan-result ${result.riskClass}`}>
            <h2>Scan Results</h2>

            <div className="risk-score">
              <h3>Risk Score: {result.score}/100</h3>

              {/* Risk Progress Bar */}
              <div className="risk-progress">
                <div
                  className={`risk-progress-fill ${result.riskClass}`}
                  style={{ width: `${result.score}%` }}
                ></div>
              </div>

              <h2>{result.risk}</h2>

              <p>{result.description}</p>
            </div>

            <h3>Detection Reasons</h3>

            {result.reasons.length > 0 ? (
              <ul>
                {result.reasons.map((reason, index) => (
                  <li key={index}>
                    <AlertTriangle size={17} />
                    {reason}
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                <CheckCircle size={17} />
                No major suspicious indicators found.
              </p>
            )}

            <p className="scanner-disclaimer">
              This is a basic rule-based demo. A low score does not guarantee
              that a message is genuine. Always verify suspicious requests
              independently.
            </p>
          </div>
        )}
      </div>

      {/* Information Cards */}

      <div className="scanner-info-grid">
        <div className="scanner-info-card">
          <ShieldCheck size={28} />

          <h3>Scam Detection</h3>

          <p>Identify suspicious words, fake offers and scam indicators.</p>
        </div>

        <div className="scanner-info-card">
          <Lock size={28} />

          <h3>Security Protection</h3>

          <p>Help users recognize potentially fraudulent messages.</p>
        </div>
      </div>
    </div>
  );
}

export default MessageScanner;
