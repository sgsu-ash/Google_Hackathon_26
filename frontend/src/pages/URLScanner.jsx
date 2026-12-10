import { useState } from "react";
import { apiRequest } from "../services/api";

function URLScanner() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

const scanURL = async () => {
  setError("");
  setResult(null);

  const input = url.trim();

  if (!input) {
    setError("Please enter a URL to scan.");
    return;
  }

  let parsedURL;

  try {
    const normalizedURL = /^https?:\/\//i.test(input)
      ? input
      : `https://${input}`;

    parsedURL = new URL(normalizedURL);

    if (
      !["http:", "https:"].includes(parsedURL.protocol) ||
      !parsedURL.hostname.includes(".") ||
      !parsedURL.hostname.split(".").every(Boolean)
    ) {
      throw new Error("Invalid URL");
    }
  } catch {
    setError("Please enter a valid URL.");
    return;
  }

  setLoading(true);

  try {
    const data = await apiRequest("/api/analyze/url", {
      url: parsedURL.href,
    });

    const category = data.risk_category ?? "Low";

    let status = "Safe";

    if (data.prediction === "Phishing") {
      status = category === "High" ? "High Risk" : "Suspicious";
    }

    const reasons = Array.isArray(data.reason)
      ? data.reason
      : data.reason
        ? [data.reason]
        : ["No suspicious indicators detected."];

    setResult({
      score: Number(data.risk_score ?? 0),
      status,
      reasons,
      hostname: parsedURL.hostname,
      prediction: data.prediction,
      connectionSecurity: data.connection_security,
      securityWarning: data.security_warning,
    });

  } catch (error) {
    console.error("URL analysis failed:", error);
    setError(error.message || "Unable to analyze this URL. Please try again.");
  } finally {
    setLoading(false);
  }
};


  const clearScanner = () => {
    setUrl("");
    setResult(null);
    setError("");
  };

  return (
    <div className="scanner-page">
      <div className="page-header">
        <h2>URL Scanner</h2>
        <p>
          Analyze suspicious URLs and identify potential phishing indicators.
        </p>
      </div>

      <div className="scanner-card">
        <div className="scanner-icon">🔗</div>

        <h3>Enter Website URL</h3>

        <p>Paste a website link below to check for suspicious URL patterns.</p>

        <input
          type="text"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setError("");
            setResult(null);
          }}
          placeholder="https://example.com"
          className="url-input"
        />

        {error && <p className="scanner-error">{error}</p>}

        <div className="scanner-actions">
          <button
  onClick={scanURL}
  className="scan-button"
  disabled={loading}
>
  {loading ? "Analyzing..." : "Scan URL"}
</button>

          <button onClick={clearScanner} className="clear-button">
            Clear
          </button>
        </div>
      </div>

      {result && (
        <div className="url-result-card">
          <h3>URL Scan Results</h3>

          <p>
            <strong>Website:</strong> {result.hostname}
          </p>

          <div className="risk-score">
            <h2>{result.score}/100</h2>
            <p>Risk Score</p>
          </div>

          <h3
            className={
              result.status === "High Risk"
                ? "high-risk"
                : result.status === "Suspicious"
                  ? "suspicious"
                  : "safe"
            }
          >
            {result.status}
          </h3>

          <p>
            {result.status === "Safe"
              ? "No suspicious patterns were found in basic checks. This does not guarantee that the website is safe."
              : "Potentially suspicious indicators were detected. Avoid entering personal or banking information until verified."}
          </p>

          <h4>Detection Reasons</h4>

          <ul>
            {result.reasons.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>

          <p className="scanner-note">
            Note: This is a basic rule-based frontend analysis, not a real-time
            phishing database or malware scan.
          </p>
        </div>
      )}
    </div>
  );
}

export default URLScanner;
