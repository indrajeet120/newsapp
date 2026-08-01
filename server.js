const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env.local and .env
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API route to proxy NewsAPI requests
app.get('/api/news', async (req, res) => {
    try {
        const { country = 'us', category = 'general', page = 1, pageSize = 5, q = '' } = req.query;
        
        const apiKey = process.env.NEWS_API_KEY || process.env.REACT_APP_NEWS_API;
        
        if (!apiKey) {
            return res.status(200).json({
                status: 'ok',
                totalResults: 0,
                articles: [],
                message: 'News API key not configured in backend environment.'
            });
        }

        const queryParams = new URLSearchParams({
            country,
            category,
            page: String(page),
            pageSize: String(pageSize),
            apiKey
        });

        if (q) {
            queryParams.append('q', q);
        }

        const newsApiUrl = `https://newsapi.org/v2/top-headlines?${queryParams.toString()}`;
        
        // NewsAPI server-to-server request
        const response = await fetch(newsApiUrl, {
            headers: {
                'User-Agent': 'NewsApp-Backend/1.0'
            }
        });

        const data = await response.json();

        if (!response.ok || data.status === 'error') {
            console.error('NewsAPI error:', data);
            return res.status(200).json({
                status: 'error',
                code: data.code || 'API_ERROR',
                message: data.message || 'Failed to fetch news from NewsAPI.',
                totalResults: 0,
                articles: []
            });
        }

        return res.json({
            status: 'ok',
            totalResults: data.totalResults || 0,
            articles: Array.isArray(data.articles) ? data.articles : []
        });
    } catch (error) {
        console.error('Backend proxy error:', error);
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Internal Server Error',
            totalResults: 0,
            articles: []
        });
    }
});

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, 'build')));
    app.get('*', (req, res) => {
        res.sendFile(path.resolve(__dirname, 'build', 'index.html'));
    });
}

app.listen(PORT, () => {
    console.log(`NewsApp Backend Server listening on port ${PORT}`);
});
