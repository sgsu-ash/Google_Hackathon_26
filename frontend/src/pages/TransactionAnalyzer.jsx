
import { useState } from "react";
import { apiRequest } from "../services/api";

function TransactionAnalyzer() {
  const [amount, setAmount] = useState("");
  const [receiver, setReceiver] = useState("");
  const [account, setAccount] = useState("");
  const [purpose, setPurpose] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [unknownReceiver, setUnknownReceiver] = useState(false);
  const [newDevice, setNewDevice] = useState(false);
  const [unusualActivity, setUnusualActivity] = useState(false);
  const [loading, setLoading] = useState(false);

  
const analyzeTransaction = async () => {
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

  setLoading(true);

  try {
    const data = await apiRequest("/api/analyze/transaction", {
      amount: transactionAmount,
      unknown_receiver: unknownReceiver,
      new_device: newDevice,
      unusual_activity: unusualActivity,
    });

    const category = data.risk_category ?? "Low";

    let status = "Safe";

    if (category === "High") {
      status = "High Risk";
    } else if (category === "Medium") {
      status = "Suspicious";
    }

    const reasons = Array.isArray(data.reasons)
      ? data.reasons
      : data.reasons
        ? [data.reasons]
        : ["No suspicious indicators detected."];

    setResult({
      score: Number(data.risk_score ?? 0),
      status,
      reasons,
    });

  } catch (error) {
    console.error("Transaction analysis failed:", error);
    setError(error.message || "Unable to analyze transaction. Please try again.");
  } finally {
    setLoading(false);
  }
};


  const clearForm = () => {
    setAmount("");
    setReceiver("");
    setAccount("");
    setPurpose("");
    setResult(null);
    setError("");
    setUnknownReceiver(false);
    setNewDevice(false);
    setUnusualActivity(false);
    setLoading(false);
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

          <label>Additional Risk Indicators</label>

<label>
  <input
    type="checkbox"
    checked={unknownReceiver}
    onChange={(e) => setUnknownReceiver(e.target.checked)}
  />
  Receiver is unknown or unverified
</label>

<label>
  <input
    type="checkbox"
    checked={newDevice}
    onChange={(e) => setNewDevice(e.target.checked)}
  />
  Transaction initiated from a new device
</label>

<label>
  <input
    type="checkbox"
    checked={unusualActivity}
    onChange={(e) => setUnusualActivity(e.target.checked)}
  />
  Unusual transaction activity detected
</label>
   
        </div>

        {error && (
          <p className="transaction-error">{error}</p>
        )}

        <div className="transaction-actions">

          <button
  className="analyze-button"
  onClick={analyzeTransaction}
  disabled={loading}
>
  {loading ? "Analyzing..." : "Analyze Transaction"}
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
