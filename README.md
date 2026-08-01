# 📰 NewsMonkey - React & Express News Application

A modern, responsive news web application built with **React** and **Node.js / Express**. NewsMonkey delivers real-time top headlines across multiple categories (General, Business, Entertainment, Health, Science, Sports, Technology) with infinite scroll, progress loading bars, server-side caching, and secure API key management.

---

## ✨ Features

- 📑 **Category News**: Browse news across 7 categories (General, Business, Entertainment, Health, Science, Sports, Technology).
- ♾️ **Infinite Scroll**: Seamlessly load more articles as you scroll.
- ⚡ **15-Minute Server-Side In-Memory Cache**: Caches GNews responses to reduce API quota usage and provide instant page loads.
- 🛡️ **429 Rate-Limit Defense**: Automatic stale cache and fallback content protection against API rate limits.
- 🔒 **Secure API Proxy**: Keeps GNews API key hidden on the server, avoiding browser CORS issues and key exposure.
- 🎨 **Responsive UI**: Built with Bootstrap 5 cards, badge pills, fallback image handling, and top progress loading bar.
- 🚀 **Production-Ready**: Configured for effortless deployment on **Render**, **Vercel**, or **Netlify**.

---

## 🏗️ Architecture Overview

```text
[ React Frontend (Render / Vercel / Localhost:3000) ]
                        │
                        │  GET /api/news (CORS Allowed)
                        ▼
    [ Express Backend Proxy (Render / Localhost:5000) ]
                        │
                        │  Server-to-Server GET + GNEWS_API_KEY
                        ▼
            [ GNews API (gnews.io) ]
```

---

## 📁 Project Structure

```text
newsapp/
 ├── backend/
 │    ├── server.js          # Express proxy server with CORS, caching, & GNews integration
 │    ├── package.json       # Backend dependencies (express, cors, dotenv, axios)
 │    ├── .env               # Backend environment variables (GNEWS_API_KEY, PORT)
 │    └── .env.example       # Template environment variables for backend
 ├── src/
 │    ├── components/
 │    │    ├── Navbar.js     # Responsive Bootstrap navigation bar
 │    │    ├── News.js       # Main news feed component with infinite scroll
 │    │    ├── NewsItems.js  # Individual news card component
 │    │    └── Spinner.js    # Loading spinner animation component
 │    ├── services/
 │    │    └── newsApi.js    # Centralized API service calling backend proxy
 │    ├── App.js             # Client-side router configuration
 │    └── index.js           # React entry point
 ├── public/                 # Static assets & HTML template
 ├── .env                    # Frontend environment variables (REACT_APP_BACKEND_URL)
 └── package.json            # React frontend dependencies & build scripts
```

---

## 🛠️ Tech Stack

- **Frontend**: React 19, React Router v7, React Infinite Scroll Component, React Top Loading Bar, Bootstrap 5.
- **Backend**: Node.js, Express, Axios, CORS, Dotenv.
- **API**: GNews API (`https://gnews.io/api/v4/top-headlines`).

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm (v8 or higher)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/newsapp.git
   cd newsapp
   ```

2. **Install Frontend Dependencies**:
   ```bash
   npm install
   ```

3. **Install Backend Dependencies**:
   ```bash
   cd backend
   npm install
   cd ..
   ```

---

## 🔑 Environment Variables Setup

### 1. Backend Environment Setup (`backend/.env`)
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
GNEWS_API_KEY=your_gnews_api_key_here
FRONTEND_URL=https://newsapp-ka77.onrender.com
```

### 2. Frontend Environment Setup (`.env`)
Create a `.env` file in the root directory:
```env
REACT_APP_BACKEND_URL=http://localhost:5000
```

---

## 💻 Running the Application Locally

### Method 1: Run Backend and Frontend Separately

**Terminal 1 (Start Backend Proxy)**:
```bash
cd backend
npm start
```
*Backend runs on `http://localhost:5000`*

**Terminal 2 (Start React Frontend)**:
```bash
npm start
```
*Frontend runs on `http://localhost:3000`*

---

## 📦 Building for Production

To create an optimized production build of the React frontend:

```bash
npm run build
```

The compiled output will be generated in the `build/` directory.

---

## 🌐 Deployment Instructions

### Deploy Backend to Render (Web Service)

1. Log into [Render Dashboard](https://dashboard.render.com/) and click **New +** -> **Web Service**.
2. Connect your GitHub repository.
3. Configure settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. Set Environment Variables:
   - `GNEWS_API_KEY` = `your_gnews_api_key`
   - `FRONTEND_URL` = `https://your-frontend-url.onrender.com`
5. Deploy and copy your backend URL (e.g. `https://newsapp-backend.onrender.com`).

### Deploy Frontend to Render (Static Site) or Vercel

1. Create a **Static Site** on Render (or import repository in Vercel).
2. Configure settings:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `build`
3. Set Environment Variable:
   - `REACT_APP_BACKEND_URL` = `https://newsapp-backend.onrender.com`

---

## 📡 API Reference

### `GET /api/news`

Proxies request to GNews API.

#### Query Parameters:

| Parameter | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `category` | `string` | `general` | Category (`general`, `business`, `entertainment`, `health`, `science`, `sports`, `technology`) |
| `country` | `string` | `us` | 2-letter country code (e.g., `us`, `in`, `gb`) |
| `lang` | `string` | `en` | 2-letter language code |
| `page` | `number` | `1` | Page number |
| `max` | `number` | `5` | Number of articles per request |

#### Example Response:
```json
{
  "status": "ok",
  "totalResults": 100,
  "articles": [
    {
      "title": "Sample Article Title",
      "description": "Article summary...",
      "url": "https://example.com/news/1",
      "imageUrl": "https://example.com/image.jpg",
      "publishedAt": "2026-08-01T12:00:00Z",
      "author": "CNN",
      "source": { "name": "CNN", "url": "https://cnn.com" }
    }
  ]
}
```

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).
