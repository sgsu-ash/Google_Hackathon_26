# ScamShieldAI 🛡️
### AI-Powered Digital Safety & Scam Detection Platform

**Hackathon:** Digital Campus on Google Cloud Hack Sprint – Scope Global Skills University, Bhopal  
**Powered By:** GeeksforGeeks

---

## 👥 Team Details

**Team Name:** `Technova`

**Team Members:**
1. `Ashna Azeem`
2. `Deepansha Ingle`
3. `Dipiksha Chaudhari`
4. `Chhavi Yadav`
5. `Taskeen Khatoon`



## 📌 About the Project

ScamShieldAI is an AI-powered digital safety platform designed to help users identify potential online scams, phishing attempts, and suspicious financial activities.

With the increasing use of digital communication and online payments, users are frequently exposed to fraudulent messages, malicious URLs, impersonation attempts, and social engineering tactics.

ScamShieldAI aims to provide an additional layer of awareness and protection by analyzing suspicious inputs and highlighting potential risks before users take action.

The platform combines machine learning models and rule-based risk analysis to provide understandable security assessments through a simple web interface.

## 🎯 Problem Statement

Digital fraud increasingly exploits human trust, urgency, fear, and lack of awareness.

Users may encounter:
- Fraudulent messages promising rewards or threatening account suspension.
- Phishing URLs designed to steal sensitive information.
- Suspicious payment requests from unknown recipients.
- Social engineering attempts that pressure users into making financial decisions.
- Unusual transaction patterns that may indicate potential fraud.

Many users struggle to distinguish legitimate communication from fraudulent attempts.

ScamShieldAI addresses this challenge by bringing multiple digital safety checks together in one accessible platform.

## ✨ Key Features

### 1. Scam Message Detection
- Analyzes user-provided text messages.
- Uses a machine learning model to identify potentially fraudulent messages.
- Displays the prediction and associated risk information.

### 2. Phishing URL Detection
- Analyzes submitted URLs using a machine learning model.
- Classifies URLs as potentially safe or phishing.
- Provides additional connection-security information and warnings.

### 3. Transaction Risk Analysis
- Evaluates transaction details using rule-based risk indicators.
- Considers factors such as:
  - Transaction amount.
  - Whether the receiver is unknown.
  - Whether the transaction originates from a new device.
  - Whether unusual activity is detected.
- Assigns a Low, Medium, or High risk category.

### 4. Call Transcript Analysis
- Analyzes user-provided call transcripts for suspicious language and scam-related indicators.
- Uses keyword-based analysis to identify potential social engineering attempts.

### 5. Combined Risk Assessment
- Combines multiple risk indicators, including message, URL, call transcript, and transaction-related signals.
- Produces an overall risk assessment.

### 6. Dashboard & Scan History
- Provides a centralized interface for accessing security tools.
- Maintains scan reports and analysis history.
- Allows users to review generated security alerts.

### 7. Security Alerts
- Generates alerts for suspicious analysis results.
- Supports marking individual alerts or all alerts as read.
- Allows users to manage and clear alerts.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, CSS |
| Backend | Python, FastAPI |
| Machine Learning | Scikit-learn, Pandas, NumPy |
| Model Serialization | Joblib / Pickle |
| Database | MongoDB Atlas |
| API Communication | REST API, Fetch API |
| Development Tools | Git, GitHub, VS Code |
| Cloud Deployment | Google Cloud Run (deployment target) |

## 🏗️ System Architecture

The application follows a frontend-backend architecture.

1. **User Interface:** Users submit messages, URLs, or transaction details through the React frontend.
2. **API Layer:** FastAPI receives and validates requests.
3. **Analysis Layer:** Machine learning models and rule-based logic evaluate the submitted information.
4. **Database Layer:** MongoDB stores analysis reports, transaction records, and security alerts.
5. **Response Layer:** The backend returns the analysis results to the frontend for display.

```text
             USER
               |
               v
       REACT FRONTEND
               |
          REST API
               |
               v
        FASTAPI BACKEND
               |
       +-------+-------+
       |       |       |
       v       v       v
     Scam   Phishing  Risk
    Model    Model   Analysis
       |       |       |
       +-------+-------+
               |
               v
          MONGODB
               |
               v
       RESULTS & ALERTS
               |
               v
       REACT DASHBOARD
```

## 📂 Project Structure

```text
ScamShieldAI/
│
├── backend/
│   ├── main.py
│   ├── scamshield_ai.py
│   ├── database.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── scam_model.pkl
│   ├── scam_vectorizer.pkl
│   └── phishing_url_model.pkl
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have the following installed:

- Python 3.13
- Node.js and npm
- MongoDB Atlas account or a compatible MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sgsu-ash/Google_Hackathon_26.git
cd Google_Hackathon_26
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows (Git Bash):

```bash
source venv/Scripts/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend/` directory using `.env.example` as a reference.

```env
MONGODB_URI=your_mongodb_connection_string
MONGODB_DATABASE=ScamShield
TEST_USER_ID=your_test_user_id
```

Replace the placeholder values with your own configuration.

**Important:** Never commit your actual `.env` file or database credentials to GitHub.

### 4. Start the Backend Server

From the `backend/` directory, run:

```bash
uvicorn main:app --reload
```

Backend API will be available at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 5. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

`http://localhost:5173`

## ☁️ Google Cloud Integration

The project is designed with Google Cloud deployment in mind.

**Google Cloud Run** can be used to deploy the FastAPI backend as a scalable service.

The React frontend can be hosted separately using a suitable static hosting service.

This architecture enables independent deployment and communication between the frontend and backend through REST APIs.

*Deployment status and live URLs: [To be updated].*

## 🔮 Future Scope

Potential improvements include:

- Real-time fraud detection through authorized payment-platform integrations.
- Advanced NLP models for detecting sophisticated social engineering attacks.
- Multilingual scam detection.
- Improved transaction anomaly detection.
- User authentication and personalized security history.
- Browser extension for suspicious URL detection.
- Integration with external threat-intelligence databases.
- Explainable AI to provide more detailed reasons behind risk classifications.

## ⚠️ Limitations & Disclaimer

- ScamShieldAI is a prototype intended for demonstration and educational purposes.
- Analysis results are indicative risk assessments, not guarantees of fraud or safety.
- Transaction analysis currently relies on user-provided inputs and predefined risk indicators.
- The standalone application does not access other banking or UPI applications, monitor live transactions, or block payments.
- Users should independently verify suspicious requests and never share OTPs, passwords, or banking credentials.

##  Acknowledgements

We would like to thank **GeeksforGeeks** and **Scope Global Skills University, Bhopal** for organizing the Digital Campus on Google Cloud Hack Sprint and providing an opportunity to explore practical applications of technology.

---

**Built by Team `Technova`**  
**Digital Campus on Google Cloud Hack Sprint – 2026**
