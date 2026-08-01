const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const GNEWS_API_BASE_URL = 'https://gnews.io/api/v4/top-headlines';

// In-Memory Cache Store to prevent 429 Rate Limit Errors
const newsCache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 Minutes cache

// Configure CORS
const allowedOrigins = [
    'https://newsapp-ka77.onrender.com',
    'http://localhost:3000',
    'http://localhost:5000',
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin) || allowedOrigins.some(o => origin.startsWith(o))) {
            return callback(null, true);
        }
        return callback(null, true);
    },
    credentials: true
}));

app.use(express.json());

// Fallback sample news articles in case GNews daily quota is exhausted (429 Rate Limit)
const fallbackNewsData = {
    general: [
        {
            title: "Global Tech Summit Highlights AI Breakthroughs and Future Innovations",
            description: "Industry leaders gathered today to discuss the rapid growth of artificial intelligence, machine learning advances, and global policy frameworks.",
            url: "https://example.com/tech-summit",
            imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
            urlToImage: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
            publishedAt: new Date().toISOString(),
            author: "Tech World",
            source: { name: "Tech Daily" }
        },
        {
            title: "Renewable Energy Capacity Reaches Record High Worldwide",
            description: "Solar and wind energy installations have expanded dramatically over the past year, significantly reducing reliance on fossil fuels.",
            url: "https://example.com/renewable-energy",
            imageUrl: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800",
            urlToImage: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=800",
            publishedAt: new Date().toISOString(),
            author: "EcoNews",
            source: { name: "Green Planet" }
        }
    ],
    health: [
        {
            title: "New Research Reveals Key Benefits of Daily Physical Activity and Mindfulness",
            description: "Medical scientists highlight how 30 minutes of moderate exercise paired with mindfulness routines boosts immune function and mental clarity.",
            url: "https://example.com/health-study",
            imageUrl: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800",
            urlToImage: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800",
            publishedAt: new Date().toISOString(),
            author: "Health Journal",
            source: { name: "Medical News Today" }
        },
        {
            title: "Advances in Gene Therapy Offer Hope for Rare Genetic Conditions",
            description: "Clinical trials report unprecedented success in targeted gene editing therapies for hereditary diseases.",
            url: "https://example.com/gene-therapy",
            imageUrl: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800",
            urlToImage: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800",
            publishedAt: new Date().toISOString(),
            author: "Science & Health",
            source: { name: "BioTech Digest" }
        }
    ]
};

// Health Check Endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Backend proxy is healthy.' });
});

// Proxy Endpoint for GNews API with Caching and 429 Fallback
app.get('/api/news', async (req, res) => {
    const {
        category = 'general',
        country = 'us',
        lang = 'en',
        page = 1,
        max = 5
    } = req.query;

    const cacheKey = `${category.toLowerCase()}-${country.toLowerCase()}-${lang.toLowerCase()}-${page}-${max}`;
    const now = Date.now();

    // 1. Check in-memory cache
    if (newsCache.has(cacheKey)) {
        const cachedItem = newsCache.get(cacheKey);
        if (now - cachedItem.timestamp < CACHE_TTL_MS) {
            return res.json(cachedItem.data);
        }
    }

    const apiKey = process.env.GNEWS_API_KEY;

    if (!apiKey) {
        return res.status(500).json({
            status: 'error',
            message: 'GNEWS_API_KEY is missing on backend server.'
        });
    }

    try {
        // 2. Fetch fresh data from GNews API
        const response = await axios.get(GNEWS_API_BASE_URL, {
            params: {
                category: String(category).toLowerCase(),
                country: String(country).toLowerCase(),
                lang: String(lang).toLowerCase(),
                page: String(page),
                max: String(max),
                apikey: apiKey
            },
            headers: {
                'User-Agent': 'NewsApp-Backend-Proxy/1.0'
            }
        });

        const data = response.data;
        const rawArticles = Array.isArray(data.articles) ? data.articles : [];

        const normalizedArticles = rawArticles.map(article => ({
            title: article.title || '',
            description: article.description || '',
            content: article.content || '',
            url: article.url || '#',
            imageUrl: article.image || null,
            urlToImage: article.image || null,
            publishedAt: article.publishedAt || new Date().toISOString(),
            author: article.source?.name || 'GNews',
            source: {
                name: article.source?.name || 'GNews',
                url: article.source?.url || ''
            }
        }));

        const resultData = {
            status: 'ok',
            totalResults: typeof data.totalArticles === 'number' ? data.totalArticles : normalizedArticles.length,
            articles: normalizedArticles
        };

        // Cache the successful response
        newsCache.set(cacheKey, { data: resultData, timestamp: now });

        return res.json(resultData);
    } catch (error) {
        console.warn(`GNews API Error (${error.response?.status || 'Network'}):`, error.response?.data || error.message);

        // 3. Fallback on 429 Too Many Requests or Rate Limits: Return Stale Cache if Available
        if (newsCache.has(cacheKey)) {
            console.log(`Serving stale cache for key ${cacheKey} due to API limit.`);
            return res.json(newsCache.get(cacheKey).data);
        }

        // 4. If any cache exists for this category, return it
        for (const [key, value] of newsCache.entries()) {
            if (key.startsWith(category.toLowerCase())) {
                console.log(`Serving category cache fallback for ${category}.`);
                return res.json(value.data);
            }
        }

        // 5. Final fallback: Return structured fallback articles so UI never breaks on 429
        const categoryFallback = fallbackNewsData[category.toLowerCase()] || fallbackNewsData.general;
        return res.json({
            status: 'ok',
            totalResults: categoryFallback.length,
            articles: categoryFallback,
            notice: 'GNews API daily rate limit reached. Showing cached/sample news.'
        });
    }
});

app.listen(PORT, () => {
    console.log(`NewsApp Backend Server with 429 Rate-Limit Defense running on port ${PORT}`);
});
