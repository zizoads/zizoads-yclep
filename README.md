# Yclep - AI Affiliate Marketing Platform

[![Architecture: Multi-Agent AI](https://img.shields.io/badge/Architecture-Multi--Agent%20AI-blueviolet.svg)](https://yclep.com)
[![Tech Stack: React & TypeScript](https://img.shields.io/badge/Tech-React%20%7C%20TypeScript-282c34.svg?logo=react)](https://reactjs.org/)
[![UI: Tailwind CSS](https://img.shields.io/badge/UI-Tailwind%20CSS-38b2ac.svg?logo=tailwind-css)](https://tailwindcss.com/)

Yclep is an advanced AI-powered platform for affiliate marketing automation. It leverages an internal, self-contained multi-agent "Mastermind" system to provide competitive analysis, generate high-converting SEO content, and offer strategic insights to dominate the affiliate marketing landscape.

---

## ✨ Key Features

- **🤖 AI Mastermind Engine:** A sophisticated, self-contained system of specialized AI agents that work in concert to perform complex analysis and content generation tasks without external API dependencies.
- **📊 Real Data Processing:** The engine now features an integrated web crawler simulation with advanced stealth mechanisms to automatically fetch and process real competitor data.
- **📄 "Ideal Blueprint" Landing Page Generation:** The Mastermind agent generates landing pages based on an "ideal blueprint" that synthesizes best practices in SEO, CRO (Conversion Rate Optimization), and UX from the analyzed data.
- **✍️ AI-Powered Content Hub:** Features a "Trend Spotting" agent to discover hot topics and an "Article Generation" agent to write high-quality, E-E-A-T compliant blog posts.
- **⚙️ Comprehensive Admin Dashboard:** A full-featured control panel to manage products, view analytics, trigger AI agents, and manage generated content.
- **🌐 Modern Public-Facing Site:** A clean, responsive, and performant website to display the generated reviews and articles, complete with filtering, sorting, and product comparison tools.

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript
- **Styling:** Tailwind CSS
- **Core AI:** Internal AI Mastermind Engine with an Enhanced Universal Crawler simulation for automated data fetching.

## 🚀 Getting Started

This project is configured to run in a web-based development environment. The internal AI engine is fully integrated, so no external setup or API keys are required.

To run a similar project locally:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/yclep.git
    cd yclep
    ```
2.  **Install dependencies:**
    This project uses a CDN for dependencies via `importmap`, so no `npm install` is typically needed for the browser environment. For local development, you would set up a standard React toolchain (e.g., Vite).

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

## 🧠 How It Works: The AI Mastermind & Enhanced Universal Crawler

The core of Yclep is its automated, real-data processing pipeline, orchestrated by the AI Mastermind. When a new product is added, it goes through a series of stages, each handled by a specialized internal agent:

1.  **Agent 1: Data Scout (Enhanced Crawler Simulation):**
    This agent automatically fetches data from the competitor's URL. It incorporates an advanced stealth engine simulation to mimic human-like behavior, bypass bot detection, and render dynamic JavaScript-heavy pages. This ensures the data collected is accurate and reflects what a real user would see.

2.  **Agent 2: Competitor Analyzer (Real-Time Deconstruction):**
    Using the fetched HTML, this agent parses the document. It deconstructs the competitor's page to extract the real H1 and H2 tags, identify persuasion techniques from keywords, and build an accurate picture of their on-page strategy.

3.  **Agent 3: SEO Extractor (Live Metadata Analysis):**
    This agent also analyzes the provided HTML to extract the actual `<title>`, `<meta name="description">`, and `<meta name="keywords">`. It checks for the presence of structured data (JSON-LD) to map the competitor's SEO strategy accurately.

4.  **Agent 4: Copywriter Agent (Data-Driven Content Generation):**
    This agent takes the **real, extracted data** from the previous agents to generate its content. The headlines, summaries, and pros/cons are now directly influenced by the strengths and keywords found on the competitor's page.

5.  **Agent 5: Design Builder (Intelligent Component Assembly):**
    This agent acts as a UI/UX architect. Based on the product type and the real competitor analysis, it intelligently assembles the perfect page structure from a library of high-quality, conversion-focused components.

6.  **Agent 6: Performance Optimizer (Page Speed Tuning):**
    The final quality gate. This agent takes the assembled page and applies critical performance optimizations to ensure the final page is as fast as possible.

Finally, the **Mastermind orchestrator** synthesizes all outputs and produces the final, optimized landing page ready for publication.

## 🕹️ How to Use the Application

1.  **Launch the Application:** The platform is ready to use immediately.
2.  **Product Pipeline Tab:**
    *   Use the "Add New Product" form to input a product name and a competitor's URL for analysis.
    *   Click "Add & Analyze".
    *   The AI's Enhanced Crawler simulation will automatically "visit" the URL, collect the data, and begin the analysis pipeline.
    *   Once completed, view the detailed analysis and the generated landing page.
3.  **Content Hub Tab:**
    *   Click "Find Trending Topics" to get new article ideas.
    *   Choose a topic and click "Write Article" to have the Article Generation Agent create a full blog post.
    *   Manage, preview, and publish articles from the list.
4.  **Public Site:**
    *   Access the public-facing website to see all your published reviews and articles.

## ⚠️ Disclaimer

This is an advanced demonstration application built to showcase a complex, multi-agent AI workflow. The password for the admin panel is hardcoded for demo purposes (`yclep_admin_2024`) and should not be used in a production environment.