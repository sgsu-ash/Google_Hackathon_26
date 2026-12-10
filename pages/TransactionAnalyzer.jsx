
import { useState } from "react";

function TransactionAnalyzer() {
  const [amount, setAmount] = useState("");
  const [receiver, setReceiver] = useState("");
  const [account, setAccount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const analyzeTransaction = () => {
    setError("");
    setResult(null);

    if (!amount || !receiver.trim() || !account.trim()) {
      setError("Please fill all required fields.");
      return;
    }

    const transactionAmount = Number(amount);

    if (!Number.isFinite(transactionAmount) || transactionAmount <= 0) {
      setError("Please enter a valid transaction amount.");
      return;
    }

    let score = 0;
    const reasons = [];

    if (transactionAmount >= 100000) {
      score += 30;
      reasons.push("High transaction amount detected.");
    } else if (transactionAmount >= 50000) {
      score += 15;
      reasons.push("Transaction amount is relatively high.");
    }

    if (account.length < 6) {
      score += 10;
      reasons.push("Receiver account detail appears unusually short.");
    }

    const suspiciousWords = [
      "urgent",
      "unknown",
      "prize",
      "lottery",
      "reward",
      "investment",
      "emergency",
      "otp"
    ];

    const matchedWords = suspiciousWords.filter(word =>
      purpose.toLowerCase().includes(word)
    );

    if (matchedWords.length > 0) {
      score += Math.min(matchedWords.length * 20, 40);
      reasons.push(
        `Suspicious purpose keywords: ${matchedWords.join(", ")}.`
      );
    }

    score = Math.min(score, 100);

    let status = "Safe";

    if (score >= 50) {
      status = "High Risk";
    } else if (score >= 20) {
      status = "Suspicious";
    }

    if (reasons.length === 0) {
      reasons.push("No suspicious indicators detected by basic checks.");
    }

    setResult({
      score,
      status,
      reasons
    });
  };

  const clearForm = () => {
    setAmount("");
    setReceiver("");
    setAccount("");
    setPurpose("");
    setResult(null);
    setError("");
  };

  return (
    <div className="transaction-page">

      <div className="page-header">
        <h2>Transaction Analyzer</h2>
        <p>
          Analyze transaction details and identify potential risk indicators.
        </p>
      </div>

      <div className="transaction-card">

        <h3>Enter Transaction Details</h3>

        <div className="transaction-form">

          <label>Transaction Amount (₹)</label>
          <input
            type="number"
            min="0"
            value={amount}
            onChange={e => {
              setAmount(e.target.value);
              setResult(null);
              setError("");
            }}
            placeholder="Enter amount"
          />

          <label>Receiver Name</label>
          <input
            type="text"
            value={receiver}
            onChange={e => {
              setReceiver(e.target.value);
              setResult(null);
              setError("");
            }}
            placeholder="Enter receiver name"
          />

          <label>Receiver Account / UPI ID</label>
          <input
            type="text"
            value={account}
            onChange={e => {
              setAccount(e.target.value);
              setResult(null);
              setError("");
            }}
            placeholder="Enter account number or UPI ID"
          />

          <label>Transaction Purpose (Optional)</label>
          <textarea
            value={purpose}
            onChange={e => {
              setPurpose(e.target.value);
              setResult(null);
              setError("");
            }}
            placeholder="Enter transaction purpose"
            rows="3"
          />

        </div>

        {error && (
          <p className="transaction-error">{error}</p>
        )}

        <div className="transaction-actions">

          <button
            className="analyze-button"
            onClick={analyzeTransaction}
          >
            Analyze Transaction
          </button>

          <button
            className="transaction-clear"
            onClick={clearForm}
          >
            Clear
          </button>

        </div>

      </div>

      {result && (
        <div className="transaction-result">

          <h3>Transaction Analysis Results</h3>

          <div className="transaction-score">
            <h2>{result.score}/100</h2>
            <p>Risk Score</p>
          </div>

          <h3 className={
            result.status === "High Risk"
              ? "high-risk"
              : result.status === "Suspicious"
              ? "suspicious"
              : "safe"
          }>
            {result.status}
          </h3>

          <h4>Detection Reasons</h4>

          <ul>
            {result.reasons.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>

          <p className="transaction-note">
            This is a basic rule-based demonstration.
            It does not verify actual bank transactions or receiver identities.
          </p>

        </div>
      )}

    </div>
  );
}

export default TransactionAnalyzer;
