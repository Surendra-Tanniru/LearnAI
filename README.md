# AI Architecture Sandbox & Interactive Pipeline

An interactive, visual AI system architecture sandbox and educational pipeline runner built with React 19, TypeScript, and Tailwind CSS.

## 🚀 GitHub Pages Deployment Guide

This repository is pre-configured for **instant 1-click automatic deployment** to GitHub Pages!

### Option A: Automatic Deployment via GitHub Actions (Recommended)

1. Push or import this repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.NAME.git
   git push -u origin main
   ```
2. In your GitHub repository settings:
   - Go to **Settings** -> **Pages**.
   - Under **Source**, select **GitHub Actions**.
3. Every `git push` to `main` will automatically build and publish your app live to `https://YOUR_USERNAME.github.io/YOUR_REPOSITORY_NAME/`!

---

### Option B: Direct CLI Deployment (`gh-pages`)

You can also deploy manually directly from your terminal using the built-in `gh-pages` script:

```bash
# 1. Install dependencies
npm install

# 2. Deploy directly to gh-pages branch
npm run deploy
```

---

## 🛠 Local Development

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Build production bundle
npm run build
```

---

## 📐 Features Included

- **RAG Architecture Blueprint:** Deep-dive into Retrieval-Augmented Generation, vector embeddings, Cosine Similarity, and Production Pitfalls.
- **Neural Network Learning:** Step-by-step weight, bias, activation function, loss calculation, and backpropagation breakdown.
- **Interactive Data Pipeline Simulator:** Step-by-step visual animation trace with live latency metrics and input/output payload inspectors.
- **Single-File HTML Exporter:** Self-contained export that runs offline in any browser.
