import { useState } from 'react'
import './ResultsList.css'
import IMAGE_CONFIG from '../config/imageConfig'

function ResultsList({ results, loading, onRefresh }) {
    const [refreshingIndex, setRefreshingIndex] = useState(null)

    const handleRefreshClick = async (id, link, source, index) => {
        setRefreshingIndex(index)
        await onRefresh(id, link, source, index)
        setRefreshingIndex(null)
    }

    if (loading) {
        return (
            <div className="results-container">
                <div className="loading-state">
                    <div className="loading-spinner"></div>
                    <p>Searching for similar names...</p>
                </div>
            </div>
        )
    }

    if (results.length === 0) {
        return null
    }

    const isImageSearch = results[0]?.isImageSearch

    return (
        <div className="results-container">
            <div className="results-header">
                <h2 className="results-title">Search Results</h2>
                <span className="results-count">{results.length} results found</span>
            </div>

            <div className="results-list">
                {results.map((result, index) => (
                    <div
                        key={result.id || index}
                        className={`result-item ${isImageSearch ? 'image-result' : ''}`}
                        style={{ animationDelay: `${index * 0.05}s` }}
                    >
                        {/* Show image for image search results */}
                        {isImageSearch && result.imagePath && (
                            <div className="result-image-container">
                                <img
                                    src={IMAGE_CONFIG.getImagePath(result.imagePath)}
                                    alt={result.markName}
                                    className="result-image"
                                    onError={(e) => {
                                        e.target.style.display = 'none'
                                        e.target.nextSibling.style.display = 'flex'
                                    }}
                                />
                                <div className="image-placeholder" style={{ display: 'none' }}>
                                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                                        <path d="M38 14H34L30 10H18L14 14H10C7.8 14 6 15.8 6 18V34C6 36.2 7.8 38 10 38H38C40.2 38 42 36.2 42 34V18C42 15.8 40.2 14 38 14ZM24 32C19.58 32 16 28.42 16 24C16 19.58 19.58 16 24 16C28.42 16 32 19.58 32 24C32 28.42 28.42 32 24 32Z" fill="currentColor" opacity="0.3" />
                                    </svg>
                                    <span>Image not available</span>
                                </div>
                            </div>
                        )}

                        <div className="result-content">
                            <div className="result-header-row">
                                <h3 className="result-name">{result.markName}</h3>
                                {result.link && (
                                    <button
                                        className="link-button"
                                        onClick={() => window.open(result.link, '_blank', 'noopener,noreferrer')}
                                        title="Open company link"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                            <path d="M7.5 3.5C7.5 3.22386 7.72386 3 8 3H13C13.2761 3 13.5 3.22386 13.5 3.5V8.5C13.5 8.77614 13.2761 9 13 9C12.7239 9 12.5 8.77614 12.5 8.5V4.70711L8.35355 8.85355C8.15829 9.04882 7.84171 9.04882 7.64645 8.85355C7.45118 8.65829 7.45118 8.34171 7.64645 8.14645L11.7929 4H8C7.72386 4 7.5 3.77614 7.5 3.5Z" fill="currentColor" />
                                            <path d="M3 5C3 3.89543 3.89543 3 5 3H6C6.27614 3 6.5 3.22386 6.5 3.5C6.5 3.77614 6.27614 4 6 4H5C4.44772 4 4 4.44772 4 5V11C4 11.5523 4.44772 12 5 12H11C11.5523 12 12 11.5523 12 11V10C12 9.72386 12.2239 9.5 12.5 9.5C12.7761 9.5 13 9.72386 13 10V11C13 12.1046 12.1046 13 11 13H5C3.89543 13 3 12.1046 3 11V5Z" fill="currentColor" />
                                        </svg>
                                        Link
                                    </button>
                                )}
                            </div>

                            {/* Show different scores based on search type */}
                            {!isImageSearch && (
                                <div className="result-score">
                                    <div className="score-bar-container">
                                        <div
                                            className="score-bar"
                                            style={{ width: `${result.similarityScore * 100}%` }}
                                        ></div>
                                    </div>
                                    <span className="score-value">
                                        {(result.similarityScore * 100).toFixed(1)}% match
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Only show refresh button for text search results */}
                        {!isImageSearch && (
                            <button
                                className="refresh-button"
                                onClick={() => handleRefreshClick(result.id, result.link, result.source, index)}
                                disabled={refreshingIndex === index}
                                title="Refresh this result"
                            >
                                {refreshingIndex === index ? (
                                    <>
                                        <span className="refresh-spinner"></span>
                                        Refreshing...
                                    </>
                                ) : (
                                    <>
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                            <path d="M17.5 10C17.5 14.1421 14.1421 17.5 10 17.5C5.85786 17.5 2.5 14.1421 2.5 10C2.5 5.85786 5.85786 2.5 10 2.5C12.0711 2.5 13.9461 3.35714 15.3033 4.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                            <path d="M15 1V5H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        Refresh
                                    </>
                                )}
                            </button>
                        )}

                        <div className="result-badge">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" fill="currentColor" />
                            </svg>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default ResultsList
