# Yclep - AI Affiliate Marketing Platform

[![Architecture: Multi-Agent AI](https://img.shields.io/badge/Architecture-Multi--Agent%20AI-blueviolet.svg)](https://yclep.com)
[![Tech Stack: React & TypeScript](https://img.shields.io/badge/Tech-React%20%7C%20TypeScript-282c34.svg?logo=react)](https://reactjs.org/)
[![UI: Tailwind CSS](https://img.shields.io/badge/UI-Tailwind%20CSS-38b2ac.svg?logo=tailwind-css)](https://tailwindcss.com/)

Yclep is an advanced AI-powered platform for affiliate marketing automation. It leverages an internal, self-contained multi-agent "Mastermind" system to provide competitive analysis, generate high-converting SEO content, and offer strategic insights to dominate the affiliate marketing landscape.

---

## ✨ Key Features

- **🤖 AI Mastermind Engine:** A sophisticated, self-contained system of specialized AI agents that work in concert to perform complex analysis and content generation tasks without external API dependencies.
- **📊 Strategic Competitor Deconstruction:** AI agents deconstruct competitor strategies, identifying their marketing angles, persuasion techniques, and SEO vulnerabilities.
- **📄 "Ideal Blueprint" Landing Page Generation:** The Mastermind agent generates landing pages based on an "ideal blueprint" that synthesizes best practices in SEO, CRO (Conversion Rate Optimization), and UX (User Experience).
- **✍️ AI-Powered Content Hub:** Features a "Trend Spotting" agent to discover hot topics and an "Article Generation" agent to write high-quality, E-E-A-T compliant blog posts.
- **⚙️ Comprehensive Admin Dashboard:** A full-featured control panel to manage products, view analytics, trigger AI agents, and manage generated content.
- **🌐 Modern Public-Facing Site:** A clean, responsive, and performant website to display the generated reviews and articles, complete with filtering, sorting, and product comparison tools.

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript
- **Styling:** Tailwind CSS
- **Core AI:** Internal AI Mastermind Engine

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

## 🧠 How It Works: The AI Mastermind & Agent Pipeline

The core of Yclep is its proprietary multi-agent pipeline, orchestrated by the AI Mastermind. When a new product is added, it goes through a series of stages, each handled by a specialized internal agent designed to perform its task to the furthest extent possible:

1.  **Agent 1: Data Scout (Market & SERP Analysis):**
    This agent gathers the "digital footprint" of the product and its competitors. It goes beyond simple SERP scraping to analyze featured snippets, "People Also Ask" sections, social media mentions, and user reviews to build a comprehensive dataset.

2.  **Agent 2: Competitor Analyzer (Strategy Deconstruction):**
    This agent dissects the collected data, deconstructing competitors' pages to map their visual hierarchy, identify psychological persuasion techniques (e.g., scarcity, social proof), analyze their offer structures, and extract their core Unique Selling Propositions (USPs).

3.  **Agent 3: SEO Extractor (Keyword & Schema Mapping):**
    A deep-dive SEO expert, this agent extracts not only primary keywords but also long-tail and LSI (Latent Semantic Indexing) keywords. It performs a full analysis of competitor Schema.org usage to find opportunities for richer structured data.

4.  **Agent 4: Copywriter Agent (Persuasive Content Generation):**
    Using the insights from the previous agents, this creative agent generates multiple headlines, benefit-oriented feature descriptions (turning specs into user value), powerful Calls-to-Action (CTAs), and a pre-emptive FAQ section based on real user queries.

5.  **Agent 5: Design Builder (Intelligent Component Assembly):**
    This agent acts as a UI/UX architect. Based on the product type and competitor analysis, it intelligently assembles the perfect page structure from a library of high-quality, conversion-focused components (e.g., hero sections, feature grids, testimonial sliders).

6.  **Agent 6: Performance Optimizer (Page Speed Tuning):**
    The final quality gate. This agent takes the assembled page and applies critical performance optimizations: generating critical CSS, compressing images, minifying assets, and ensuring lazy loading is implemented, guaranteeing the final page is faster than its competitors.

Finally, the **Master Agent (Landing Page Architect)** synthesizes all outputs, validates the final page against its "Ideal Blueprint," and produces the final, optimized landing page ready for publication.

## 🕹️ How to Use the Application

1.  **Launch the Application:** The platform is ready to use immediately, with no API key setup required.
2.  **Product Pipeline Tab:**
    *   Use the "Add New Product" form to input a product name and its URL.
    *   Click "Add & Analyze" to kick off the multi-agent AI pipeline.
    *   Monitor the progress in real-time as each agent completes its task.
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

This is an advanced demonstration application built to showcase a complex, multi-agent AI workflow. The password for the admin panel is hardcoded for demo purposes (`yclep_admin_2024`) and should not be used in a production environment.
