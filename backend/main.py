from contextlib import asynccontextmanager
from pathlib import Path
from database import connect_to_mongodb
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from datetime import datetime, timezone
from bson import ObjectId
import os
from uuid import uuid4
from fastapi.middleware.cors import CORSMiddleware

import scamshield_ai



@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load AI models
    model_files = [
        "scam_model.pkl",
        "scam_vectorizer.pkl",
        "phishing_url_model.pkl"
    ]

    missing = [
        name for name in model_files
        if not (Path(__file__).parent / name).exists()
    ]

    if not missing:
        scamshield_ai.load_models()
        app.state.models_loaded = True
    else:
        app.state.models_loaded = False
        print("Missing model files:", missing)

    # Connect to MongoDB
    app.state.mongo_client = None
    app.state.db = None
    app.state.db_connected = False

    try:
        client, database = connect_to_mongodb()

        app.state.mongo_client = client
        app.state.db = database
        app.state.db_connected = True

        print("MongoDB connected successfully.")

    except Exception as e:
        print("MongoDB connection failed:", str(e))

    yield

    # Close MongoDB connection on shutdown
    if app.state.mongo_client is not None:
        app.state.mongo_client.close()
        print("MongoDB connection closed.")



app = FastAPI(
    title="ScamShield AI",
    description="Smart Fraud Detection and Risk Analysis System",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://google-hackathon-26.onrender.com",
    "https://google-hackathon-26-1.onrender.com"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for middleware in app.user_middleware:
    if middleware.cls == CORSMiddleware:
        print("ACTUAL CORS ORIGINS:", middleware.kwargs.get("allow_origins"))

def check_models():
    if not app.state.models_loaded:
        raise HTTPException(
            status_code=503,
            detail="AI models are not available yet."
        )


def create_alert(user_id, message, alert_type):
    alert = {
        "user_id": user_id,
        "message": message,
        "alert_type": alert_type,
        "is_read": False,
        "created_at": datetime.now(timezone.utc)
    }

    app.state.db["Alerts"].insert_one(alert)


class MessageRequest(BaseModel):
    message: str = Field(min_length=1)


class URLRequest(BaseModel):
    url: str = Field(min_length=1)


class TranscriptRequest(BaseModel):
    transcript: str = Field(min_length=1)


class TransactionRequest(BaseModel):
    amount: float = Field(ge=0)
    unknown_receiver: bool = False
    new_device: bool = False
    unusual_activity: bool = False


class CombinedRequest(TransactionRequest):
    message: str = ""
    url: str = ""
    transcript: str = ""


@app.get("/")
def home():
    return {
        "message": "Welcome to ScamShield AI",
        "status": "Backend is running"
    }


@app.get("/health")
def health():
    return {
        "status": "running",
        "models_loaded": app.state.models_loaded,
        "database_connected": app.state.db_connected
    }



@app.post("/api/analyze/message")
def analyze_message(data: MessageRequest):
    check_models()

    if not app.state.db_connected:
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable."
        )

    try:
        # Run AI analysis
        result = scamshield_ai.detect_message(data.message)

        # Get temporary test user ID
        test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

        # Verify that the test user exists and is active
        user = app.state.db["Users"].find_one({
            "_id": test_user_id,
            "is_active": True
        })

        if not user:
            raise HTTPException(
                status_code=404,
                detail="Test user not found or inactive."
            )

        # Convert "High Risk" to "High"
        risk_category = result["risk_category"].replace(" Risk", "")

        # Prepare document according to ScamReports schema
        report = {
        "user_id": test_user_id,
        "content": data.message,
        "report_type": "Message",
        "prediction": result["prediction"],
        "risk_score": result["risk_score"],
        "risk_category": risk_category,
        "reason": result["reason"],
        "created_at": datetime.now(timezone.utc)
        }

        # Insert report into MongoDB
        saved_report = app.state.db["ScamReports"].insert_one(report)

        if result["prediction"] == "Scam":
            
            create_alert(
        test_user_id,
        result["reason"],
        "Message"
        )

        return {
            **result,
            "report_id": str(saved_report.inserted_id)
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))



@app.post("/api/analyze/url")
def analyze_url(data: URLRequest):
    check_models()

    if not app.state.db_connected:
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable."
        )

    try:
        result = scamshield_ai.detect_url(data.url)

        test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

        user = app.state.db["Users"].find_one({
            "_id": test_user_id,
            "is_active": True
        })

        if not user:
            raise HTTPException(
                status_code=404,
                detail="Test user not found or inactive."
            )

        risk_category = result["risk_category"].replace(" Risk", "")

        report = {
            "user_id": test_user_id,
            "url": data.url,
            "prediction": result["prediction"],
            "risk_category": risk_category,
            "risk_score": result["risk_score"],
            "reason": result["reason"],
            "created_at": datetime.now(timezone.utc)
        }

        connection_security = result.get("connection_security")

        if connection_security == "HTTPS":
            report["connection_security"] = "Secure"

        elif connection_security == "HTTP":
            report["connection_security"] = "Not Secure"

        elif connection_security in ["Secure", "Not Secure"]:
            report["connection_security"] = connection_security

        if result.get("security_warning") is not None:
            report["security_warning"] = result["security_warning"]


        saved_report = app.state.db["URLReports"].insert_one(report)

        if result["prediction"] == "Phishing":
            create_alert(
        test_user_id,
        result["reason"],
        "URL"
    )

        return {
            **result,
            "report_id": str(saved_report.inserted_id)
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/analyze/transcript")
def analyze_call(data: TranscriptRequest):

    if not app.state.db_connected:
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable."
        )

    try:
        result = scamshield_ai.analyze_transcript(data.transcript)

        test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

        user = app.state.db["Users"].find_one({
            "_id": test_user_id,
            "is_active": True
        })

        if not user:
            raise HTTPException(
                status_code=404,
                detail="Test user not found or inactive."
            )

        # Map transcript analysis to common report fields
        prediction = "Scam" if result["suspicious"] else "Genuine"

        risk_score = 80 if result["suspicious"] else 10

        risk_category = "High" if result["suspicious"] else "Low"

        report = {
            "user_id": test_user_id,
            "content": data.transcript,
            "report_type": "Transcript",
            "prediction": prediction,
            "risk_score": risk_score,
            "risk_category": risk_category,
            "reason": result["reason"],
            "created_at": datetime.now(timezone.utc)
        }

        saved_report = app.state.db["ScamReports"].insert_one(report)

        if result["suspicious"]:
            create_alert(
        test_user_id,
        result["reason"],
        "Transcript"
    )

        return {
            **result,
            "prediction": prediction,
            "risk_score": risk_score,
            "risk_category": risk_category,
            "report_id": str(saved_report.inserted_id)
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))




@app.post("/api/analyze/transaction")
def analyze_transaction(data: TransactionRequest):
    check_models()

    if not app.state.db_connected:
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable."
        )

    try:
        result = scamshield_ai.transaction_risk(
            amount=data.amount,
            unknown_receiver=data.unknown_receiver,
            new_device=data.new_device,
            unusual_activity=data.unusual_activity
        )

        test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

        user = app.state.db["Users"].find_one({
            "_id": test_user_id,
            "is_active": True
        })

        if not user:
            raise HTTPException(
                status_code=404,
                detail="Test user not found or inactive."
            )

        transaction_id = str(uuid4())

        risk_category = result["risk_category"].replace(" Risk", "")

        transaction = {
            "user_id": test_user_id,
            "transaction_id": transaction_id,
            "amount": data.amount,
            "type": "Other",
            "status": "Pending",
            "unknown_receiver": data.unknown_receiver,
            "new_device": data.new_device,
            "unusual_activity": data.unusual_activity,
            "risk_score": result["risk_score"],
            "risk_category": risk_category,
            "reasons": result["reasons"],
            "created_at": datetime.now(timezone.utc)
        }

        saved_transaction = app.state.db["Transactions"].insert_one(
            transaction
        )

        if result["risk_category"] in ["Medium", "High"]:
            
            create_alert(
        test_user_id,
        ", ".join(result["reasons"]) or "Suspicious transaction detected",
        "Transaction"
    )

        return {
            **result,
            "transaction_id": transaction_id,
            "report_id": str(saved_transaction.inserted_id)
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))




@app.post("/api/analyze/combined")
def analyze_combined(data: CombinedRequest):
    check_models()

    if not app.state.db_connected:
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable."
        )

    try:
        # Perform combined risk analysis
        result = scamshield_ai.combined_risk(
            message=data.message,
            url=data.url,
            transcript=data.transcript,
            amount=data.amount,
            unknown_receiver=data.unknown_receiver,
            new_device=data.new_device,
            unusual_activity=data.unusual_activity
        )

        # Get test user
        test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

        user = app.state.db["Users"].find_one({
            "_id": test_user_id,
            "is_active": True
        })

        if not user:
            raise HTTPException(
                status_code=404,
                detail="Test user not found or inactive."
            )

        # Merge overall reasons with individual analysis reasons
        reasons = result["reasons"].copy()

        for detail in result["details"].values():
            if detail.get("reason"):
                reasons.append(detail["reason"])

        # Remove duplicates while preserving order
        reasons = list(dict.fromkeys(reasons))

        # Normalize risk category
        risk_category = result["risk_category"].replace(" Risk", "")

        # Derive prediction from combined risk
        prediction = (
            "Scam"
            if risk_category in ["Medium", "High"]
            else "Genuine"
        )

        # Store combined input
        content = data.model_dump()

        # Prepare report
        report = {
            "user_id": test_user_id,
            "content": str(content),
            "report_type": "Combined",
            "prediction": prediction,
            "risk_score": result["risk_score"],
            "risk_category": risk_category,
            "reason": ", ".join(reasons),
            "created_at": datetime.now(timezone.utc)
        }

        # Save report
        saved_report = app.state.db["ScamReports"].insert_one(report)

        # Generate alert for medium/high risk
        if risk_category in ["Medium", "High"]:
            create_alert(
                test_user_id,
                ", ".join(reasons),
                "Combined"
            )

        return {
            **result,
            "report_id": str(saved_report.inserted_id)
        }

    except HTTPException:
        raise

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/api/history/reports")
def get_history_reports(
    report_type: str = None,
    limit: int = 50,
    skip: int = 0
):
    if not app.state.db_connected:
        raise HTTPException(
            status_code=503,
            detail="Database is unavailable."
        )

    if limit < 1 or limit > 100:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 100."
        )

    if skip < 0:
        raise HTTPException(
            status_code=400,
            detail="Skip cannot be negative."
        )

    try:
        test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

        user = app.state.db["Users"].find_one({
            "_id": test_user_id,
            "is_active": True
        })

        if not user:
            raise HTTPException(
                status_code=404,
                detail="Test user not found or inactive."
            )

        reports = []

        # Fetch records from ScamReports
        if not report_type or report_type in [
            "Message", "Transcript", "Combined"
        ]:
            query = {"user_id": test_user_id}

            if report_type:
                query["report_type"] = report_type

            records = app.state.db["ScamReports"].find(query)

            for record in records:
                reason = record.get("reason", "")

                reasons = (
                    reason if isinstance(reason, list)
                    else [reason] if reason
                    else []
                )

                reports.append({
                    "id": str(record["_id"]),
                    "type": record.get("report_type", "Message"),
                    "content": record.get("content", ""),
                    "prediction": record.get("prediction", ""),
                    "risk_score": record.get("risk_score", 0),
                    "risk_category": record.get("risk_category", "Low"),
                    "reasons": reasons,
                    "created_at": record["created_at"].isoformat()
                })

        # Fetch URL records
        if not report_type or report_type == "URL":
            records = app.state.db["URLReports"].find({
                "user_id": test_user_id
            })

            for record in records:
                reason = record.get("reason", "")

                reports.append({
                    "id": str(record["_id"]),
                    "type": "URL",
                    "content": record.get("url", ""),
                    "prediction": record.get("prediction", ""),
                    "risk_score": record.get("risk_score", 0),
                    "risk_category": record.get("risk_category", "Low"),
                    "reasons": [reason] if reason else [],
                    "created_at": record["created_at"].isoformat()
                })

        # Fetch transaction records
        if not report_type or report_type == "Transaction":
            records = app.state.db["Transactions"].find({
                "user_id": test_user_id
            })

            for record in records:
                category = record.get("risk_category", "Low")

                reports.append({
                    "id": str(record["_id"]),
                    "type": "Transaction",
                    "content": f"Transaction of ₹{record.get('amount', 0)}",
                    "prediction": category + " Risk",
                    "risk_score": record.get("risk_score", 0),
                    "risk_category": category,
                    "reasons": record.get("reasons", []),
                    "created_at": record["created_at"].isoformat()
                })

        # Sort newest first
        reports.sort(
            key=lambda item: item["created_at"],
            reverse=True
        )

        total = len(reports)

        # Apply pagination
        reports = reports[skip:skip + limit]

        return {
            "total": total,
            "reports": reports
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to retrieve history: {str(e)}"
        )

@app.get("/api/alerts")
def get_alerts():
    if not app.state.db_connected:
        raise HTTPException(
            status_code=503,
            detail="Database is not available."
        )

    test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

    alerts = list(
        app.state.db["Alerts"]
        .find({"user_id": test_user_id})
        .sort("created_at", -1)
    )

    return {
        "alerts": [
            {
                "id": str(alert["_id"]),
                "message": alert.get("message", ""),
                "alert_type": alert.get("alert_type", "Suspicious"),
                "is_read": alert.get("is_read", False),
                "created_at": (
                    alert["created_at"].isoformat()
                    if alert.get("created_at")
                    else None
                )
            }
            for alert in alerts
        ]
    }

@app.patch("/api/alerts/{alert_id}/read")
def mark_alert_read(alert_id: str):
    if not app.state.db_connected:
        raise HTTPException(status_code=503, detail="Database is not available.")

    try:
        alert_object_id = ObjectId(alert_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid alert ID.")

    test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

    result = app.state.db["Alerts"].update_one(
        {
            "_id": alert_object_id,
            "user_id": test_user_id
        },
        {"$set": {"is_read": True}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found.")

    return {"message": "Alert marked as read."}

@app.patch("/api/alerts/read-all")
def mark_all_alerts_read():
    if not app.state.db_connected:
        raise HTTPException(status_code=503, detail="Database is not available.")

    test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

    result = app.state.db["Alerts"].update_many(
        {"user_id": test_user_id},
        {"$set": {"is_read": True}}
    )

    return {
        "message": "All alerts marked as read.",
        "updated_count": result.modified_count
    }

@app.delete("/api/alerts")
def clear_all_alerts():
    if not app.state.db_connected:
        raise HTTPException(status_code=503, detail="Database is not available.")

    test_user_id = ObjectId(os.getenv("TEST_USER_ID"))

    result = app.state.db["Alerts"].delete_many(
        {"user_id": test_user_id}
    )

    return {
        "message": "Alerts cleared.",
        "deleted_count": result.deleted_count
    }
