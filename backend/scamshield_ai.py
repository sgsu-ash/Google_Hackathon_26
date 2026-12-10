"""
ScamShield AI - backend-friendly inference module

Place these three trusted model files in the same folder as this script:
    scam_model.pkl
    scam_vectorizer.pkl
    phishing_url_model.pkl

This is a hackathon prototype. Its training datasets are small and synthetic;
message thresholds and credential-request rules are prototype heuristics;
scores are not calibrated probabilities or production banking decisions.
"""

from pathlib import Path
from urllib.parse import urlparse
import joblib

MODEL_DIR = Path(__file__).resolve().parent

_scam_model = None
_scam_vectorizer = None
_url_model = None

TRANSCRIPT_KEYWORDS = (
    "otp",
    "password",
    "bank details",
    "urgent",
    "transfer money",
    "verify account",
    "pin",
)


def load_models(model_dir=None):
    """Load the three model artifacts. Call once when the backend starts."""
    global _scam_model, _scam_vectorizer, _url_model

    folder = Path(model_dir) if model_dir else MODEL_DIR
    _scam_model = joblib.load(folder / "scam_model.pkl")
    _scam_vectorizer = joblib.load(folder / "scam_vectorizer.pkl")
    _url_model = joblib.load(folder / "phishing_url_model.pkl")
    return True


def _ensure_models_loaded():
    if _scam_model is None or _scam_vectorizer is None or _url_model is None:
        raise RuntimeError("Models are not loaded. Call load_models() first.")


def _is_scam_label(label):
    value = str(label).strip().lower()
    return value in {"scam", "fraud", "spam", "phishing", "1", "true"}


def _url_features(url):
    """Keep feature order identical to the notebook's URL training code."""
    return [[
        len(url),
        url.count("."),
        url.count("-"),
        1 if urlparse(url).scheme.lower() == "https" else 0,
        1 if "@" in url else 0,
    ]]


def _has_sensitive_info_request(message):
    """Detect explicit requests to share sensitive credentials."""
    import re

    text = str(message or "").lower()

    patterns = [
        r"\bshare\b.{0,40}\b(otp|one[- ]time password|upi pin|atm pin|pin|password|cvv)\b",
        r"\bsend\b.{0,40}\b(otp|one[- ]time password|upi pin|atm pin|pin|password|cvv)\b",
        r"\b(provide|tell|give|reply with|enter|submit)\b.{0,40}\b(otp|one[- ]time password|upi pin|atm pin|pin|password|cvv|bank details|card details)\b",
        r"\b(otp|one[- ]time password|upi pin|atm pin|pin|password|cvv)\b.{0,40}\b(share|send|provide|tell|give)\b",
    ]
    return any(re.search(pattern, text) for pattern in patterns)


def detect_message(message):
    """
    Classify a message using the saved TF-IDF + Logistic Regression model.
    The thresholds and credential-request rules are prototype heuristics.
    """
    _ensure_models_loaded()
    text = str(message or "").strip()
    if not text:
        raise ValueError("message must not be empty")

    vector = _scam_vectorizer.transform([text])
    probabilities = _scam_model.predict_proba(vector)[0]

    classes = [str(label).strip().lower() for label in _scam_model.classes_]
    if "scam" not in classes:
        raise ValueError("The message model must include a 'Scam' class.")

    scam_index = classes.index("scam")
    scam_score = float(probabilities[scam_index] * 100)

    if _has_sensitive_info_request(text):
        prediction = "Scam"
        risk_category = "High Risk"
        reason = "Sensitive information request detected"
    elif scam_score >= 60:
        prediction = "Scam"
        risk_category = "High Risk"
        reason = "Suspicious message pattern detected"
    elif scam_score <= 40:
        prediction = "Genuine"
        risk_category = "Low Risk"
        reason = "No strong scam indicators detected"
    else:
        prediction = "Needs Verification"
        risk_category = "Uncertain"
        reason = "Borderline prediction"

    return {
        "prediction": prediction,
        "risk_score": round(scam_score, 2),
        "risk_category": risk_category,
        "reason": reason,
    }


def detect_url(url):
    """Classify a URL using the saved URL model and notebook-compatible features."""
    _ensure_models_loaded()
    value = str(url or "").strip()
    if not value:
        raise ValueError("url must not be empty")

    prediction = _url_model.predict(_url_features(value))[0]
    is_phishing = str(prediction).strip().lower() in {"1", "phishing", "scam", "fraud", "true"}

    # Connection security is separate from AI phishing classification.
    scheme = urlparse(value).scheme.lower()
    is_http = scheme == "http"

    if is_phishing:
        reason = "Phishing URL detected"
    else:
        reason = "No phishing pattern detected by the URL model"

    if is_http:
        connection_security = "Not Secure"
        security_warning = (
            "Not Secure – Proceed with Caution. "
            "This HTTP connection is not encrypted. Avoid entering sensitive information."
        )
    elif scheme == "https":
        connection_security = "HTTPS"
        security_warning = None
    else:
        connection_security = "Unknown"
        security_warning = "Connection type could not be verified. Proceed with caution."

    risk_score = 80 if is_phishing else 10

    if is_http:
        risk_score = min(risk_score + 15, 100)

    return {
        "prediction": str(prediction),
        "risk_score": risk_score,
        "risk_category": "High Risk" if is_phishing else "Low Risk",
        "reason": reason,
        "connection_security": connection_security,
        "security_warning": security_warning,
    }


def analyze_transcript(transcript):
    """Check a speech transcript for the warning keywords used in the notebook."""
    text = str(transcript or "").lower()
    matched = [word for word in TRANSCRIPT_KEYWORDS if word in text]

    return {
        "suspicious": bool(matched),
        "matched_keywords": matched,
        "reason": "Suspicious call conversation detected" if matched else "No listed warning keywords detected",
    }


def transaction_risk(amount=0, unknown_receiver=False,
                     new_device=False, unusual_activity=False):
    """Rule-based transaction check using the notebook's original thresholds."""
    score = 0
    reasons = []

    if float(amount or 0) > 10000:
        score += 30
        reasons.append("High transaction amount")
    if unknown_receiver:
        score += 30
        reasons.append("Unknown receiver")
    if new_device:
        score += 20
        reasons.append("New device detected")
    if unusual_activity:
        score += 20
        reasons.append("Unusual activity detected")

    category = "High" if score >= 60 else "Medium" if score >= 30 else "Low"
    return {"risk_score": score, "risk_category": category, "reasons": reasons}


def combined_risk(message="", url="", transcript="", amount=0,
                  unknown_receiver=False, new_device=False,
                  unusual_activity=False):
    """
    Combine the four checks using the notebook's final demo weights:
    message 20, URL 20, transcript 20, amount 15,
    unknown receiver 10, new device 5, unusual activity 10.
    """
    _ensure_models_loaded()

    score = 0
    reasons = []
    details = {}

    if str(message or "").strip():
        message_result = detect_message(message)
        details["message"] = message_result
        if _is_scam_label(message_result["prediction"]):
            score += 20
            reasons.append("Suspicious message detected")

    if str(url or "").strip():
        url_result = detect_url(url)
        details["url"] = url_result
        if url_result["reason"] == "Phishing URL detected":
            score += 20
            reasons.append("Phishing URL detected")

    transcript_result = analyze_transcript(transcript)
    details["transcript"] = transcript_result
    if transcript_result["suspicious"]:
        score += 20
        reasons.append("Suspicious call conversation detected")

    if float(amount or 0) > 10000:
        score += 15
        reasons.append("High transaction amount")
    if unknown_receiver:
        score += 10
        reasons.append("Unknown receiver")
    if new_device:
        score += 5
        reasons.append("New device detected")
    if unusual_activity:
        score += 10
        reasons.append("Unusual activity detected")

    category = "High Risk" if score >= 60 else "Medium Risk" if score >= 30 else "Low Risk"

    return {
        "risk_score": min(score, 100),
        "risk_category": category,
        "reasons": reasons,
        "details": details,
    }


# Example for the backend developer:
# from scamshield_ai import load_models, combined_risk
# load_models()
# result = combined_risk(
#     message="Your account is blocked. Share your OTP now.",
#     url="http://example.com",
#     transcript="Please tell me your OTP urgently",
#     amount=15000,
#     unknown_receiver=True,
#     new_device=True,
#     unusual_activity=True,
# )
# print(result)
