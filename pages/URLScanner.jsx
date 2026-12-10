import { useState } from "react";

function URLScanner() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const scanURL = () => {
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

    const reasons = [];
    let score = 0;

    const hostname = parsedURL.hostname.toLowerCase();
    const fullURL = input.toLowerCase();

    if (parsedURL.protocol !== "https:") {
      score += 15;
      reasons.push("URL does not use secure HTTPS.");
    }

    if (parsedURL.username || parsedURL.password) {
      score += 30;
      reasons.push("URL contains unusual login credentials.");
    }

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
      score += 30;
      reasons.push("URL uses an IP address instead of a domain name.");
    }

    if (hostname.length > 40) {
      score += 10;
      reasons.push("Unusually long domain name detected.");
    }

    if ((fullURL.match(/-/g) || []).length >= 3) {
      score += 10;
      reasons.push("Multiple hyphens detected in URL.");
    }

    const suspiciousWords = [
      "login",
      "verify",
      "account",
      "secure",
      "update",
      "bank",
      "free",
      "prize",
      "claim",
      "gift",
      "password",
      "wallet",
    ];

    const matchedWords = suspiciousWords.filter((word) =>
      fullURL.includes(word),
    );

    if (matchedWords.length > 0) {
      score += Math.min(matchedWords.length * 10, 30);
      reasons.push(`Suspicious keywords detected: ${matchedWords.join(", ")}.`);
    }

    if (hostname.includes("xn--")) {
      score += 25;
      reasons.push("Internationalized domain name detected; verify carefully.");
    }

    if (hostname.split(".").length > 4) {
      score += 10;
      reasons.push("Unusually many subdomains detected.");
    }

    score = Math.min(score, 100);

    let status = "Safe";

    if (score >= 50) {
      status = "High Risk";
    } else if (score >= 20) {
      status = "Suspicious";
    }
    if (reasons.length === 0) {
      reasons.push("No suspicious patterns detected by basic checks.");
    }

    setResult({
      score,
      status,
      reasons,
      hostname,
    });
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
          <button onClick={scanURL} className="scan-button">
            Scan URL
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
