# Yclep - AI Affiliate Marketing Platform

[![Architecture: Client-Server](https://img.shields.io/badge/Architecture-React%20%7C%20Python%20Flask-blueviolet.svg)](https://yclep.com)
[![Tech Stack: React & TypeScript](https://img.shields.io/badge/Tech-React%20%7C%20TypeScript-282c34.svg?logo=react)](https://reactjs.org/)
[![UI: Tailwind CSS](https://img.shields.io/badge/UI-Tailwind%20CSS-38b2ac.svg?logo=tailwind-css)](https://tailwindcss.com/)

Yclep is an advanced AI-powered platform for affiliate marketing automation. It leverages a powerful Python backend running a multi-agent "Mastermind" system to perform live web crawling, competitive analysis, and generation of high-converting SEO content.

---

## ✨ Key Features

- **🤖 Python AI Backend:** A sophisticated system of specialized AI agents running on a Flask server, performing all heavy data processing and analysis tasks.
- **📊 Real-Time Web Crawling:** The backend features the "Enhanced Universal Crawler" which conducts live, real-time scraping of competitor websites using advanced stealth mechanisms to ensure accurate data collection.
- **📄 "Ideal Blueprint" Landing Page Generation:** The Mastermind agent generates landing pages based on an "ideal blueprint" that synthesizes best practices in SEO, CRO (Conversion Rate Optimization), and UX from the live, analyzed data.
- **✍️ AI-Powered Content Hub:** Features a "Trend Spotting" agent to discover hot topics and an "Article Generation" agent to write high-quality, E-E-A-T compliant blog posts.
- **⚙️ Comprehensive Admin Dashboard:** A full-featured React control panel to manage products, view analytics, trigger AI agents, and manage generated content.
- **🌐 Modern Public-Facing Site:** A clean, responsive, and performant website to display the generated reviews and articles.

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript
- **Backend:** Python, Flask
- **Styling:** Tailwind CSS
- **Core AI:** The "Enhanced Universal Crawler" and AI agent system provided by the user.

## 🚀 Getting Started

This project now uses a true client-server architecture. You must run both the Python backend and the frontend for the application to work.

### 1. Backend Setup (Required)

The Python server handles all web crawling and AI analysis.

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
    *Note: This may take several minutes, as it includes large libraries like TensorFlow and PyTorch.*
5.  **Run the backend server:**
    ```bash
    python3 server.py
    ```
    The server will start on `http://localhost:5000`. Keep this terminal window open.

### 2. Frontend Setup

The frontend is a web-based development environment.

1.  **Open the application:** With the backend server running, the frontend will automatically connect to it.
2.  **Start analyzing:** Use the dashboard to add products. The frontend will now send requests to your local Python backend to perform real analysis.

## 🧠 How It Works: The AI Mastermind Backend

The core of Yclep is its automated, real-data processing pipeline, running on the Python server. When a new product is added via the frontend:

1.  **API Request:** The React app sends the product URL to the Flask backend.
2.  **Agent 1: Data Scout (Live Web Crawl):**
    The backend's `EnhancedUniversalCrawler` is initiated. It uses `pyppeteer` to launch a real browser instance, applies advanced stealth techniques to avoid bot detection, navigates to the competitor's URL, and scrapes the live, fully-rendered HTML content.
3.  **Agent 2 & 3: Analysis & SEO Extraction:**
    The scraped HTML is passed to the Competitor Analyzer and SEO Extractor agents directly on the backend. They parse the live data to deconstruct the competitor's strategy, keywords, and metadata.
4.  **Agent 4, 5, 6: Content Generation & Optimization:**
    Based on the real data, the Copywriter, Design Builder, and Performance Optimizer agents generate the review, build the landing page, and optimize it.
5.  **API Response:** The final `AnalysisResult`, containing all the real, generated data and the final HTML, is packaged as a JSON object and sent back to the React frontend.
6.  **Display Results:** The frontend receives the JSON and displays the results and the generated landing page.

This architecture ensures that all intensive processing happens on a powerful backend, while the frontend remains fast and responsive.

## 🕹️ How to Use the Application

1.  **Start the Backend Server** as described in the "Getting Started" section.
2.  **Launch the Frontend Application.**
3.  **Product Pipeline Tab:**
    *   Use the "Add New Product" form to input a product name and a competitor's URL.
    *   Click "Add & Analyze". The request is sent to your local Python server, which performs the live crawl and analysis.
4.  **Content Hub & Public Site:**
    *   These features still use the high-quality internal simulation for now, as the Python crawler is focused on the product analysis pipeline.

## ⚠️ Disclaimer

This is an advanced demonstration application. The password for the admin panel is hardcoded for demo purposes (`yclep_admin_2024`) and should not be used in a production environment. The backend server requires significant resources due to the machine learning libraries.