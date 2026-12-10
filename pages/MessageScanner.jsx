import { useState } from "react";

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

  // Scan History State
  const [history, setHistory] = useState(() => {
    return JSON.parse(localStorage.getItem("scanHistory")) || [];
  });

  // Scam Detection Function
  const handleScan = () => {
    if (message.trim() === "") {
      setNotice("Please enter a message first.");
      setResult(null);
      return;
    }

    setNotice("");

    let score = 0;
    let reasons = [];

    const text = message.toLowerCase();

    // 1. Suspicious Keywords
    const suspiciousWords = [
      "otp",
      "password",
      "bank details",
      "pin",
      "cvv",
      "verify account",
    ];

    const foundSuspicious = suspiciousWords.filter((word) =>
      text.includes(word),
    );

    if (foundSuspicious.length > 0) {
      score += 30;
      reasons.push(
        "Sensitive information requested: " + foundSuspicious.join(", "),
      );
    }

    // 2. Urgent Language
    const urgentWords = [
      "urgent",
      "immediately",
      "act now",
      "account blocked",
      "limited time",
      "within 24 hours",
    ];

    const foundUrgent = urgentWords.filter((word) => text.includes(word));

    if (foundUrgent.length > 0) {
      score += 20;
      reasons.push(
        "Urgent or pressuring language detected: " + foundUrgent.join(", "),
      );
    }

    // 3. Fake Prize or Reward
    const prizeWords = [
      "you won",
      "winner",
      "lottery",
      "free gift",
      "claim your prize",
      "cash reward",
      "congratulations",
    ];

    const foundPrize = prizeWords.filter((word) => text.includes(word));

    if (foundPrize.length > 0) {
      score += 30;
      reasons.push("Possible fake prize or reward: " + foundPrize.join(", "));
    }

    // 4. Threatening Language
    const threatWords = [
      "legal action",
      "police case",
      "account suspended",
      "account will be blocked",
      "arrest warrant",
    ];

    const foundThreat = threatWords.filter((word) => text.includes(word));

    if (foundThreat.length > 0) {
      score += 25;
      reasons.push("Threatening or intimidating language detected.");
    }

    // 5. Suspicious Links
    const hasLink = /https?:\/\/|www\./i.test(message);

    const hasShortLink = /bit\.ly|tinyurl\.com|t\.co|is\.gd/i.test(message);

    if (hasShortLink) {
      score += 35;
      reasons.push("URL shortener detected. Destination is hidden.");
    } else if (hasLink) {
      score += 25;
      reasons.push("A link was detected. Verify its destination.");
    }

    // Calculate Final Score
    score = Math.min(score, 100);

    // Determine Risk Level
    let risk = "";
    let description = "";

    if (score >= 60) {
      risk = "High Risk";
      description = "Multiple scam indicators were detected.";
    } else if (score >= 20) {
      risk = "Suspicious";
      description = "Some suspicious indicators were detected. Be careful.";
    } else {
      risk = "Safe";
      description = "No major indicators were detected by our basic rules.";
    }

    // Dynamic Risk Colors
    let riskClass = "";

    if (risk === "High Risk") {
      riskClass = "high-risk";
    } else if (risk === "Suspicious") {
      riskClass = "suspicious-risk";
    } else {
      riskClass = "safe-risk";
    }

    // Save Scan Result
    setResult({
      score,
      risk,
      description,
      reasons,
      riskClass,
    });

    // Save Scan History
    const scanData = {
      id: Date.now(),
      message: message,
      score: score,
      risk: risk,
      reasons: reasons,
      date: new Date().toLocaleString(),
    };

    const updatedHistory = [scanData, ...history];

    setHistory(updatedHistory);

    localStorage.setItem("scanHistory", JSON.stringify(updatedHistory));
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

        <button className="scan-message-btn" onClick={handleScan} type="button">
          <ScanSearch size={20} />
          Scan Message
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
