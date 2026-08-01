import React, { Component } from 'react';

export class NewsItems extends Component {
    render() {
        let { title, description, imageUrl, newsUrl, author, date, source } = this.props;
        
        const fallbackImage = "https://a4.espncdn.com/combiner/i?img=%2Fi%2Fcricket%2Fcricinfo%2F1099495_800x450.jpg";
        const formattedDate = date ? new Date(date).toGMTString() : "Unknown date";

        return (
            <div className="my-3">
                <div className="card h-100 shadow-sm">
                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        position: 'absolute',
                        right: '0',
                        top: '0',
                        zIndex: 1
                    }}>
                        <span className="badge rounded-pill bg-danger m-2">
                            {source || "General"}
                        </span>
                    </div>
                    <img
                        src={imageUrl ? imageUrl : fallbackImage}
                        className="card-img-top"
                        alt={title || "News"}
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = fallbackImage;
                        }}
                        style={{ height: '200px', objectFit: 'cover' }}
                    />
                    <div className="card-body d-flex flex-column">
                        <h5 className="card-title">{title}</h5>
                        <p className="card-text text-secondary">{description}</p>
                        <div className="mt-auto">
                            <p className="card-text mb-2">
                                <small className="text-muted">
                                    By {!author ? "Unknown" : author} on {formattedDate}
                                </small>
                            </p>
                            <a
                                rel="noopener noreferrer"
                                href={newsUrl || "#"}
                                target="_blank"
                                className="btn btn-sm btn-dark"
                            >
                                Read More
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

export default NewsItems;
