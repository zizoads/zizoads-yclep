# Yclep - AI Affiliate Marketing Platform

[![Powered by Google Gemini](https://img.shields.io/badge/Powered%20by-Google%20Gemini-blue.svg)](https://ai.google.dev/gemini-api)
[![Tech Stack: React & TypeScript](https://img.shields.io/badge/Tech-React%20%7C%20TypeScript-282c34.svg?logo=react)](https://reactjs.org/)
[![UI: Tailwind CSS](https://img.shields.io/badge/UI-Tailwind%20CSS-38b2ac.svg?logo=tailwind-css)](https://tailwindcss.com/)

Yclep is an advanced AI-powered platform for affiliate marketing automation. It leverages a multi-agent system built on the Google Gemini API to provide competitive analysis, generate high-converting SEO content, and offer strategic insights to dominate the affiliate marketing landscape.

---

## ✨ Key Features

- **🤖 Multi-Agent AI Pipeline:** A sophisticated chain of specialized AI agents that work in concert to perform complex analysis and content generation tasks.
- **📊 Intelligent Data Harvesting & Analysis:** AI agents scan the web for product information, reviews, and competitor data, followed by a deep semantic and SEO analysis.
- **📄 Advanced Landing Page Generation:** Generates complete, humanized, and SEO-optimized HTML landing pages with a focus on conversion rate optimization (CRO) principles.
- **✍️ AI-Powered Content Hub:** Features a "Trend Spotting" agent to discover hot topics and an "Article Generation" agent to write high-quality, E-E-A-T compliant blog posts.
- **⚙️ Comprehensive Admin Dashboard:** A full-featured control panel to manage products, view analytics, trigger AI agents, and manage generated content.
- **🌐 Modern Public-Facing Site:** A clean, responsive, and performant website to display the generated reviews and articles, complete with filtering, sorting, and product comparison tools.

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript
- **Styling:** Tailwind CSS
- **Core AI:** Google Gemini API (`@google/genai`)
- **Environment:** Designed to run within the Google AI Studio environment.

## 🚀 Getting Started

This project is configured to run in a web-based development environment like Google AI Studio, where the necessary dependencies and environment variables (`API_KEY`) are provided.

To run a similar project locally:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/yclep.git
    cd yclep
    ```
2.  **Install dependencies:**
    This project uses a CDN for dependencies via `importmap`, so no `npm install` is typically needed for the browser environment. For local development, you would set up a standard React toolchain (e.g., Vite).

3.  **Set up Environment Variables:**
    Create a `.env` file in the root and add your Google AI API key:
    ```
    API_KEY=your_google_ai_api_key
    ```
4.  **Run the development server:**
    ```bash
    npm run dev
    ```

## 🧠 How It Works: The AI Agent Pipeline

The core of Yclep is its multi-agent pipeline. When a new product is added, it goes through a series of stages, each handled by a specialized AI agent:

1.  **Data Harvesting Agent:** Scans the web using Google Search grounding to gather raw information, reviews, and features about the product.
2.  **Quality Filtering Agent:** Analyzes the harvested data brief for semantic coherence, relevance, and quality, assigning a data quality score.
3.  **Semantic & SEO Analysis Agent:** Performs a deep analysis on the filtered data to extract key features, pros/cons, target audience, competitor strategies, and SEO metadata.
4.  **HTML Generation Agent:** The master agent. It takes all the structured analysis and, following a highly detailed prompt, generates a complete, high-converting HTML landing page with advanced SEO features like Schema.org markup.
5.  **Distribution Content Agent:** Creates ready-to-use marketing assets (social media posts, email snippets) to promote the newly generated review page.

This structured, assembly-line approach ensures high-quality, consistent, and strategically sound output for every product analyzed.

### Content Hub AI Agents

Beyond individual product reviews, Yclep features a Content Hub designed for broader content strategy:
-   **Trend Spotting Agent:** Proactively scans the web to identify emerging trends and hot topics, suggesting relevant, SEO-friendly article ideas.
-   **Article Generation Agent:** Takes a topic and writes a comprehensive, well-researched, and E-E-A-T compliant article, complete with HTML formatting and styling.

## 🕹️ How to Use the Application

1.  **API Key Setup:** On first launch, you'll be prompted to select your Google AI API key. This is required for the AI agents to function.
2.  **Product Pipeline Tab:**
    *   Use the "Add New Product" form to input a product name and its URL.
    *   Click "Add & Analyze" to kick off the multi-agent AI pipeline.
    *   Monitor the progress in real-time.
    *   Once completed, view the detailed analysis, preview the generated landing page, or publish it to the public site.
3.  **Content Hub Tab:**
    *   Click "Find Trending Topics" to get new article ideas from the Trend Spotting Agent.
    *   Choose a topic and click "Write Article" to have the Article Generation Agent create a full blog post.
    *   Manage, preview, and publish articles from the list.
4.  **Public Site:**
    *   Access the public-facing website to see all your published reviews and articles.
    *   Use the search, filter, and sort functionalities to browse content.
    *   Test the product comparison feature.

## ⚠️ Disclaimer

This is an advanced demonstration application built to showcase the capabilities of the Google Gemini API in a complex, multi-agent workflow. The password for the admin panel is hardcoded for demo purposes (`yclep_admin_2024`) and should not be used in a production environment.
