# Credit Ledger — Explainable AI-Based Credit Risk Assessment

An end-to-end Machine Learning application that evaluates loan default risk using **Logistic Regression and XGBoost**, with **SHAP (SHapley Additive exPlanations)** for model interpretability and **FastAPI** for real-time predictions.

Credit Ledger provides an interactive web interface where users can enter applicant and loan details to estimate default probability and classify applicants into High Risk or Low Risk categories.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Open%20App-22d3c5?style=for-the-badge&logo=render&logoColor=white)](https://creditrisk-ai-4nnp.onrender.com)

> Note: The app runs on a free Render instance, so the first load may take up to a minute.

---

## Overview

Credit risk assessment is an important task for financial institutions. Incorrectly identifying borrowers can result in financial losses, while rejecting reliable applicants can affect business opportunities.

This project aims to build a data-driven credit risk assessment system that:

- Predicts the probability of loan default.
- Compares Logistic Regression and XGBoost models.
- Handles class imbalance during model training.
- Optimizes classification thresholds.
- Uses probability calibration to improve probability estimates.
- Explains model predictions using SHAP.
- Provides real-time predictions through a FastAPI backend.
- Offers an interactive frontend for loan risk assessment.

---

## Features

### 1. Data Analysis & Preprocessing
- Exploratory Data Analysis (EDA).
- Missing value analysis.
- Duplicate removal.
- Outlier detection and handling.
- Correlation analysis.
- Numerical feature scaling.
- Categorical feature encoding.
- Class imbalance handling.

### 2. Machine Learning Models

Two classification algorithms are implemented and evaluated:

**Logistic Regression**
- Used as a baseline classification model.
- Class weighting to handle imbalanced data.
- StandardScaler for numerical features.
- One-Hot Encoding for categorical features.

**XGBoost**
- Gradient boosting-based classification.
- Handles class imbalance using `scale_pos_weight`.
- Hyperparameter optimization using RandomizedSearchCV.
- Stratified 5-Fold Cross-Validation.

### 3. Model Evaluation

Models are evaluated using:

- Accuracy
- Precision
- Recall
- F1-Score
- ROC-AUC
- Confusion Matrix
- Precision-Recall Curve

### 4. Threshold Optimization & Probability Calibration

- Classification threshold optimization using the Precision-Recall curve.
- F1-score-based threshold selection.
- Probability calibration using Sigmoid (Platt Scaling).
- Calibration curve visualization.

### 5. Explainable AI using SHAP

SHAP is used to understand the predictions made by the XGBoost model.

**Global Interpretability**
- Identifies the most influential features.
- Provides an overall understanding of model behavior.
- Uses SHAP Summary Plots.

**Local Interpretability**
- Explains individual applicant predictions.
- Shows how different features influence a particular prediction.
- Uses SHAP Waterfall Plots.

### 6. Interactive Web Application

The application provides:

- Applicant information form.
- Loan details and credit history inputs.
- Automatic loan-to-income ratio calculation.
- Real-time API connectivity status.
- Default probability visualization.
- Dynamic High Risk / Low Risk classification.
- Decision threshold visualization.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Python |
| Data Analysis | Pandas, NumPy |
| Data Visualization | Matplotlib, Seaborn |
| Machine Learning | Scikit-learn |
| Gradient Boosting | XGBoost |
| Explainable AI | SHAP |
| Backend | FastAPI |
| API Server | Uvicorn |
| Data Validation | Pydantic |
| Model Serialization | Joblib |
| Frontend | HTML, CSS, JavaScript |
| Deployment | Render |

---

## Dataset

The project uses a credit risk dataset containing **32,581 records and 12 columns**.

The dataset includes applicant information, financial details, loan characteristics, and credit history.

### Input Features

| Feature | Description |
|---|---|
| person_age | Applicant's age |
| person_income | Annual income |
| person_home_ownership | Home ownership status |
| person_emp_length | Employment length |
| loan_intent | Purpose of the loan |
| loan_grade | Loan grade |
| loan_amnt | Loan amount |
| loan_int_rate | Loan interest rate |
| loan_percent_income | Loan amount as a proportion of income |
| cb_person_default_on_file | Previous default recorded in credit history |
| cb_person_cred_hist_length | Length of credit history |

**Target Variable:** `loan_status`

- `0` – No default
- `1` – Default

---

## Model Performance

The following results were obtained from the held-out test set during model evaluation.

| Evaluation Metric | Logistic Regression | Tuned XGBoost |
|---|---:|---:|
| Accuracy | 82% | **92%** |
| Precision | 56% | **81%** |
| Recall | 79% | **81%** |
| F1-Score | 65% | **81%** |

XGBoost achieved better performance than Logistic Regression across all four reported metrics.

Hyperparameter tuning was performed using RandomizedSearchCV with 5-fold stratified cross-validation.

**Best Cross-Validation Average Precision Score: 0.90**

Note: These comparison metrics are from the notebook's tuned-model evaluation, before the final probability-calibrated model was serialized.

---

## Project Structure

```text
CreditRisk-AI/
│
├── Credit_Risk.ipynb
│
├── credit_risk_dataset.csv
│
├── credit_risk_model.pkl
├── best_threshold.pkl
│
├── main.py
├── requirements.txt
├── runtime.txt
├── render.yaml
│
├── static/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .gitignore
└── README.md
```

---

## Installation & Setup

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/lakshayuppal779/CreditRisk-AI.git
```

### 2. Navigate to the Project Directory

```bash
cd CreditRisk-AI
```

### 3. Create a Virtual Environment

```bash
python3 -m venv .venv
```

### 4. Activate the Environment

For Linux / Ubuntu:

```bash
source .venv/bin/activate
```

For Windows:

```bash
.venv\Scripts\activate
```

### 5. Install Dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 6. Run the FastAPI Application

```bash
uvicorn main:app --reload
```

### 7. Open the Application

Once the server starts, open:

**Web Application**
```text
http://127.0.0.1:8000
```

**FastAPI Swagger Documentation**
```text
http://127.0.0.1:8000/docs
```

**Alternative API Documentation**
```text
http://127.0.0.1:8000/redoc
```

---

## API Documentation

### Prediction Endpoint

**Endpoint:** `/predict`

**Method:** `POST`

The API accepts applicant information in JSON format and returns the predicted default probability and risk classification.

### Sample Request

```json
{
    "person_age": 30,
    "person_income": 600000,
    "person_home_ownership": "RENT",
    "person_emp_length": 5,
    "loan_intent": "EDUCATION",
    "loan_grade": "B",
    "loan_amnt": 100000,
    "loan_int_rate": 11.5,
    "loan_percent_income": 0.17,
    "cb_person_default_on_file": "N",
    "cb_person_cred_hist_length": 6
}
```

### Sample Response

```json
{
    "default_probability": 0.15,
    "default_prediction": 0,
    "threshold": 0.35,
    "Result": "Low Risk"
}
```

*The response values above are illustrative.*

### Prediction Logic

The model generates a probability of default.

The probability is compared against the optimized classification threshold:

```python
prediction = int(probability >= threshold)
```

Classification:

- `1` → High Risk
- `0` → Low Risk

---

## Deployment

The application is configured for deployment using Render.

Deployment configuration is provided in:

- `render.yaml`
- `runtime.txt`

The application uses Uvicorn to serve the FastAPI backend and the static frontend.

---

## Future Improvements

- Integrate SHAP explanations directly into the web interface.
- Add interactive feature importance visualizations.
- Implement user authentication and prediction history.
- Add downloadable credit risk assessment reports.
- Improve model monitoring and performance tracking.
- Explore additional machine learning algorithms.

---

## Disclaimer

This project is developed for educational and research purposes.

The predictions represent machine learning model estimates and should not be considered actual financial advice, loan approval decisions, or a substitute for professional credit assessment.

---

## Author

**Lakshay Uppal**

M.Tech Student | Computer Science & Engineering

GitHub: [@lakshayuppal779](https://github.com/lakshayuppal779)

---

⭐ If you find this project interesting, consider giving the repository a star!
