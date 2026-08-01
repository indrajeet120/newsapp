const dotenv = require('dotenv');

dotenv.config();

module.exports = async function handler(req, res) {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    try {
        const { country = 'us', category = 'general', page = 1, pageSize = 5, q = '' } = req.query || {};
        const apiKey = process.env.NEWS_API_KEY || process.env.REACT_APP_NEWS_API;

        if (!apiKey) {
            return res.status(200).json({
                status: 'ok',
                totalResults: 0,
                articles: [],
                message: 'News API key not configured.'
            });
        }

        const queryParams = new URLSearchParams({
            country,
            category,
            page: String(page),
            pageSize: String(pageSize),
            apiKey
        });

        if (q) queryParams.append('q', q);

        const newsApiUrl = `https://newsapi.org/v2/top-headlines?${queryParams.toString()}`;
        const response = await fetch(newsApiUrl, {
            headers: { 'User-Agent': 'NewsApp-Serverless/1.0' }
        });

        const data = await response.json();

        if (!response.ok || data.status === 'error') {
            return res.status(200).json({
                status: 'error',
                code: data.code || 'API_ERROR',
                message: data.message || 'Failed to fetch news.',
                totalResults: 0,
                articles: []
            });
        }

        return res.status(200).json({
            status: 'ok',
            totalResults: data.totalResults || 0,
            articles: Array.isArray(data.articles) ? data.articles : []
        });
    } catch (error) {
        return res.status(500).json({
            status: 'error',
            message: error.message || 'Internal Server Error',
            totalResults: 0,
            articles: []
        });
    }
};
