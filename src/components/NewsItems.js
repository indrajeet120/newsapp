import React, { Component } from 'react'

export class NewsItems extends Component {

    render() {
        let { title, description, imageUrl, newsUrl, author, date, source   } = this.props;
        return (
            <div className='my-3'>
                <div className="card">
                    <div style={{
                        display:'flex',
                        justifyContent: 'flex-end',
                        position: 'absolute',
                        right:'0'
                    }}>
                    <span class=" badge rounded-pill bg-danger" >
                        {source}
                    </span></div>
                    <img src={!imageUrl ? "https://a4.espncdn.com/combiner/i?img=%2Fi%2Fcricket%2Fcricinfo%2F1099495_800x450.jpg" : imageUrl} className="card-img-top" alt="..." />
                    <div class="card-body">
                        <h5 class="card-title">{title}</h5>
                        <p class="card-text">{description}</p>
                        <p class="card-text"><small class="text-body-secondary">By {!author ? "Unknown" : author} on {new Date(date).toGMTString()}</small></p>
                        <a rel="noreferre" href={newsUrl} target='blank' className="btn btn-sm btn-dark">Read More</a>
                    </div>
                </div>
            </div>
        )
    }
}

export default NewsItems
