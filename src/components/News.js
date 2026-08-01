import React, { Component } from 'react';
import NewsItems from './NewsItems';
import Spinner from './Spinner';
import PropTypes from 'prop-types';
import InfiniteScroll from 'react-infinite-scroll-component';

export class News extends Component {
    static defaultProps = {
        country: 'us',
        pageSize: 5,
        category: 'general',
        setProgress: () => {},
    }

    static propTypes = {
        country: PropTypes.string,
        pageSize: PropTypes.number,
        category: PropTypes.string,
        setProgress: PropTypes.func,
    }

    capitalizeFirstLetter = (string) => {
        if (!string) return '';
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    constructor(props) {
        super(props);
        this.state = {
            articles: [],
            loading: true,
            page: 1,
            totalResults: 0,
            error: null
        };
        document.title = `${this.capitalizeFirstLetter(this.props.category)} - NewsMonkey`;
    }

    async getNewsData(pageToFetch = 1) {
        const queryParams = `country=${this.props.country}&category=${this.props.category}&page=${pageToFetch}&pageSize=${this.props.pageSize}`;
        const configuredUrl = process.env.REACT_APP_API_URL || '/api/news';
        
        // Target endpoint construction
        let primaryUrl = `${configuredUrl}?${queryParams}`;
        
        // Try primary URL first
        try {
            let response = await fetch(primaryUrl);
            let text = await response.text();

            // If response is HTML (e.g., CRA dev server fallback HTML index page when proxy port is down)
            if (text.trim().startsWith('<') || !response.ok) {
                // In local dev, try direct port 5000 if primary relative path failed or returned HTML
                if (window.location.hostname === 'localhost' && !primaryUrl.includes('localhost:5000')) {
                    const localBackendUrl = `http://localhost:5000/api/news?${queryParams}`;
                    const localRes = await fetch(localBackendUrl);
                    if (localRes.ok) {
                        const localText = await localRes.text();
                        if (!localText.trim().startsWith('<')) {
                            return JSON.parse(localText);
                        }
                    }
                }
                
                if (text.trim().startsWith('<')) {
                    throw new Error('Backend proxy returned HTML instead of JSON. Ensure the Express server (node server.js) is running on port 5000.');
                }
            }

            return JSON.parse(text);
        } catch (err) {
            // Secondary attempt for localhost if fetch thrown network error
            if (window.location.hostname === 'localhost' && !primaryUrl.includes('localhost:5000')) {
                try {
                    const localBackendUrl = `http://localhost:5000/api/news?${queryParams}`;
                    const localRes = await fetch(localBackendUrl);
                    if (localRes.ok) {
                        const localText = await localRes.text();
                        if (!localText.trim().startsWith('<')) {
                            return JSON.parse(localText);
                        }
                    }
                } catch (fallbackErr) {
                    // Ignore fallback error and throw main error
                }
            }
            throw err;
        }
    }

    async updateNews(pageToFetch = 1) {
        try {
            if (this.props.setProgress) {
                this.props.setProgress(10);
            }
            this.setState({ loading: true, error: null });

            if (this.props.setProgress) {
                this.props.setProgress(30);
            }

            const parsedData = await this.getNewsData(pageToFetch);

            if (this.props.setProgress) {
                this.props.setProgress(70);
            }

            if (parsedData.status === 'error') {
                throw new Error(parsedData.message || 'Failed to retrieve news items.');
            }

            const fetchedArticles = Array.isArray(parsedData.articles) ? parsedData.articles : [];

            this.setState({
                articles: fetchedArticles,
                totalResults: typeof parsedData.totalResults === 'number' ? parsedData.totalResults : fetchedArticles.length,
                loading: false,
                error: null,
                page: pageToFetch
            });

            if (this.props.setProgress) {
                this.props.setProgress(100);
            }
        } catch (err) {
            console.error('Error fetching news:', err);
            if (this.props.setProgress) {
                this.props.setProgress(100);
            }
            this.setState({
                articles: [],
                loading: false,
                error: err.message || 'Unable to connect to news service. Please ensure backend server is running.'
            });
        }
    }

    async componentDidMount() {
        this.updateNews(1);
    }

    fetchMoreData = async () => {
        const nextPage = this.state.page + 1;
        try {
            const parsedData = await this.getNewsData(nextPage);
            if (parsedData.status === 'error') return;

            const newArticles = Array.isArray(parsedData.articles) ? parsedData.articles : [];

            this.setState(prevState => {
                const currentArticles = Array.isArray(prevState.articles) ? prevState.articles : [];
                return {
                    articles: currentArticles.concat(newArticles),
                    totalResults: typeof parsedData.totalResults === 'number' ? parsedData.totalResults : currentArticles.length + newArticles.length,
                    page: nextPage
                };
            });
        } catch (err) {
            console.error('Error fetching more news:', err);
        }
    };

    render() {
        const articles = Array.isArray(this.state.articles) ? this.state.articles : [];
        const articlesCount = articles.length;
        const totalResults = this.state.totalResults || 0;

        return (
            <>
                <h1 className="text-center" style={{ margin: '35px 0px', marginTop: '90px' }}>
                    NewsMonkey - Top {this.capitalizeFirstLetter(this.props.category)} Headlines
                </h1>

                {/* Error Banner State */}
                {this.state.error && (
                    <div className="container my-4">
                        <div className="alert alert-danger text-center shadow-sm" role="alert">
                            <h4 className="alert-heading">Unable to Load News</h4>
                            <p>{this.state.error}</p>
                            <hr />
                            <button
                                className="btn btn-outline-danger btn-sm me-2"
                                onClick={() => this.updateNews(1)}
                            >
                                🔄 Retry Loading
                            </button>
                        </div>
                    </div>
                )}

                {/* Initial Loading Spinner */}
                {this.state.loading && articlesCount === 0 && <Spinner />}

                {/* Empty State */}
                {!this.state.loading && !this.state.error && articlesCount === 0 && (
                    <div className="container my-5 text-center">
                        <div className="card p-4 shadow-sm mx-auto" style={{ maxWidth: '500px' }}>
                            <h3 className="text-secondary">No News Available</h3>
                            <p className="text-muted">No news articles found for this category currently.</p>
                            <button
                                className="btn btn-primary btn-sm mx-auto"
                                style={{ width: '120px' }}
                                onClick={() => this.updateNews(1)}
                            >
                                Refresh
                            </button>
                        </div>
                    </div>
                )}

                {/* News Content with Infinite Scroll */}
                {!this.state.error && articlesCount > 0 && (
                    <InfiniteScroll
                        dataLength={articlesCount}
                        next={this.fetchMoreData}
                        hasMore={articlesCount < totalResults}
                        loader={<Spinner />}
                    >
                        <div className="container">
                            <div className="row">
                                {articles.map((element, index) => {
                                    if (!element) return null;
                                    const key = element.url ? element.url + index : index;
                                    return (
                                        <div className="col-md-4" key={key}>
                                            <NewsItems
                                                title={element.title ? element.title : ''}
                                                description={element.description ? element.description : ''}
                                                imageUrl={element.urlToImage}
                                                newsUrl={element.url}
                                                author={element.author}
                                                date={element.publishedAt}
                                                source={element.source?.name || 'Unknown'}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </InfiniteScroll>
                )}
            </>
        );
    }
}

export default News;
