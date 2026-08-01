/**
 * GNews API Service
 * Endpoint: https://gnews.io/api/v4/top-headlines
 */

const GNEWS_API_BASE_URL = 'https://gnews.io/api/v4/top-headlines';
const DEFAULT_API_KEY = '8ff75e36b7bd10270ceda52eb5831db8';

/**
 * Fetches top headlines from GNews API.
 * @param {Object} options
 * @param {string} [options.category='general']
 * @param {string} [options.country='us']
 * @param {string} [options.lang='en']
 * @param {number} [options.page=1]
 * @param {number} [options.max=5]
 * @returns {Promise<{status: string, totalResults: number, articles: Array}>}
 */
export async function fetchTopHeadlines({
    category = 'general',
    country = 'us',
    lang = 'en',
    page = 1,
    max = 5
} = {}) {
    const apiKey = process.env.REACT_APP_GNEWS_API_KEY || DEFAULT_API_KEY;

    if (!apiKey) {
        throw new Error('GNews API key is missing. Please configure REACT_APP_GNEWS_API_KEY in your .env file.');
    }

    const queryParams = new URLSearchParams({
        category: category.toLowerCase(),
        country: country.toLowerCase(),
        lang: lang.toLowerCase(),
        page: String(page),
        max: String(max),
        apikey: apiKey
    });

    const url = `${GNEWS_API_BASE_URL}?${queryParams.toString()}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok || data.errors) {
            const errorMessage = Array.isArray(data.errors) ? data.errors.join(', ') : (data.message || `API request failed with status ${response.status}`);
            throw new Error(errorMessage);
        }

        const rawArticles = Array.isArray(data.articles) ? data.articles : [];

        // Normalize GNews response structure to match component prop expectations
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

        return {
            status: 'ok',
            totalResults: typeof data.totalArticles === 'number' ? data.totalArticles : normalizedArticles.length,
            articles: normalizedArticles
        };
    } catch (error) {
        console.error('GNews API Fetch Error:', error.message);
        throw error;
    }
}
