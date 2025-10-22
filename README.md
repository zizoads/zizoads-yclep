# Yclep - AI Affiliate Marketing Platform

[![Architecture: Client-Server](https://img.shields.io/badge/Architecture-React%20%7C%20Python%20Flask-blueviolet.svg)](https://yclep.com)
[![Tech Stack: React & TypeScript](https://img.shields.io/badge/Tech-React%20%7C%20TypeScript-282c34.svg?logo=react)](https://reactjs.org/)
[![UI: Tailwind CSS](https://img.shields.io/badge/UI-Tailwind%20CSS-38b2ac.svg?logo=tailwind-css)](https://tailwindcss.com/)

Yclep is an advanced AI-powered platform for affiliate marketing automation. It leverages a powerful Python backend running a multi-agent "Mastermind" system to perform live web crawling, competitive analysis, and generation of high-converting SEO content.

---

## ✨ Key Features

- **🤖 Python AI Backend:** A sophisticated system of specialized AI agents running on a Flask server, performing all heavy data processing and analysis tasks.
- **📊 Simulated Real-Time Web Crawling:** The backend simulates the "Enhanced Universal Crawler" which conducts live, real-time scraping of competitor websites to ensure accurate data collection.
- **📄 "Ideal Blueprint" Landing Page Generation:** The Mastermind agent generates landing pages based on an "ideal blueprint" that synthesizes best practices in SEO, CRO (Conversion Rate Optimization), and UX from the analyzed data.
- **✍️ AI-Powered Content Hub:** Features a "Trend Spotting" agent to discover hot topics and an "Article Generation" agent to write high-quality, E-E-A-T compliant blog posts.
- **⚙️ Comprehensive Admin Dashboard:** A full-featured React control panel to manage products, view analytics, trigger AI agents, and manage generated content.
- **🌐 Modern Public-Facing Site:** A clean, responsive, and performant website to display the generated reviews and articles.

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript
- **Backend:** Python, Flask
- **Styling:** Tailwind CSS

## 🚀 Getting Started

This project now uses a true client-server architecture. You must run both the Python backend and the frontend for the application to work.

### 1. Backend Setup (Required)

The Python server handles all web crawling simulation and AI analysis.

1.  **Ensure Python is installed:** You need Python 3.9 or newer.
2.  **Create a virtual environment:** Open a terminal in the project root and run:
    ```bash
    python3 -m venv venv
    ```
3.  **Activate the environment:**
    *   On macOS/Linux: `source venv/bin/activate`
    *   On Windows: `.\venv\Scripts\activate`
4.  **Install dependencies:** Install all required Python libraries from `requirements.txt`.
    ```bash
    pip install -r requirements.txt
    ```
5.  **Run the backend server:**
    ```bash
    python3 server.py
    ```
    The server will start on `http://localhost:5000`. Keep this terminal window open.

### 2. Frontend Setup

The frontend is a web-based development environment.

1.  **Open the application:** With the backend server running, the frontend will automatically connect to it.
2.  **Start analyzing:** Use the dashboard to add products. The frontend will now send requests to your local Python backend to perform the analysis.

## 🧠 How It Works: The AI Mastermind Backend

The core of Yclep is its automated, data processing pipeline, running on the Python server. When a new product is added via the frontend:

1.  **API Request:** The React app sends the product URL to the Flask backend at `http://localhost:5000/analyze`.
2.  **Agent Simulation on Backend:** The Python server receives the request and simulates the entire agent pipeline:
    *   **Data Scout:** Generates realistic competitor HTML.
    *   **Analysis & SEO Extraction:** Parses the generated data to deconstruct strategy, keywords, and metadata.
    *   **Content Generation & Optimization:** Creates the review, builds the landing page, and optimizes it.
3.  **API Response:** The final `AnalysisResult`, containing all the dynamically generated data and the final HTML, is packaged as a JSON object and sent back to the React frontend.
4.  **Display Results:** The frontend receives the JSON and displays the results and the generated landing page.

This architecture ensures that all intensive processing happens on a backend, while the frontend remains fast and responsive.

## 🕹️ How to Use the Application

1.  **Start the Backend Server** as described in the "Getting Started" section.
2.  **Launch the Frontend Application.**
3.  **Product Pipeline Tab:**
    *   Use the "Add New Product" form to input a product name and a competitor's URL.
    *   Click "Add & Analyze". The request is sent to your local Python server, which performs the analysis.
4.  **Content Hub & Public Site:**
    *   These features use high-quality internal simulation on the frontend.

## ⚠️ Disclaimer

This is an advanced demonstration application. The password for the admin panel is hardcoded for demo purposes (`yclep_admin_2024`) and should not be used in a production environment.