/**
 * Frontend News API Service
 * Calls Backend Proxy Server (/api/news) to hide API Key and prevent CORS issues.
 */

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

/**
 * Fetches top headlines from backend proxy server.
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
    const queryParams = new URLSearchParams({
        category: category.toLowerCase(),
        country: country.toLowerCase(),
        lang: lang.toLowerCase(),
        page: String(page),
        max: String(max)
    });

    const url = `${BACKEND_URL}/api/news?${queryParams.toString()}`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            let errorText = '';
            try {
                const errorJson = await response.json();
                errorText = errorJson.message || `Server returned status ${response.status}`;
            } catch (e) {
                errorText = `Server returned status ${response.status}`;
            }
            throw new Error(errorText);
        }

        const data = await response.json();

        if (data.status === 'error') {
            throw new Error(data.message || 'Failed to retrieve news articles from backend.');
        }

        const rawArticles = Array.isArray(data.articles) ? data.articles : [];

        // Normalize response structure so UI components render seamlessly
        const normalizedArticles = rawArticles.map(article => ({
            title: article.title || '',
            description: article.description || '',
            content: article.content || '',
            url: article.url || '#',
            imageUrl: article.imageUrl || article.urlToImage || article.image || null,
            urlToImage: article.imageUrl || article.urlToImage || article.image || null,
            publishedAt: article.publishedAt || new Date().toISOString(),
            author: article.author || article.source?.name || 'GNews',
            source: {
                name: article.source?.name || 'GNews',
                url: article.source?.url || ''
            }
        }));

        return {
            status: 'ok',
            totalResults: typeof data.totalResults === 'number' ? data.totalResults : normalizedArticles.length,
            articles: normalizedArticles
        };
    } catch (error) {
        console.error('News API Proxy Fetch Error:', error.message);
        throw error;
    }
}
