import { useState } from 'react'
import './App.css'
import SearchForm from './components/SearchForm'
import ResultsList from './components/ResultsList'
import API_CONFIG from './config/apiConfig'

function App() {
    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [currentSource, setCurrentSource] = useState(null) // Track which database was searched

    const handleSearch = async (source, query, languageFrom = null, languageTo = null) => {
        setLoading(true)
        setError(null)
        setResults([])
        setCurrentSource(source) // Store the source

        try {
            const endpoint = source === 'wipo' ? 'wipo' : 'aipa'

            // Prepare headers
            const headers = {
                'Content-Type': 'application/json'
            }

            // Add language headers if language conversion is enabled
            if (languageFrom && languageTo) {
                headers['From'] = languageFrom
                headers['To'] = languageTo
            }

            const response = await fetch(
                API_CONFIG.getEndpoint(`/v1/${endpoint}/search-by-name?query=${encodeURIComponent(query)}`),
                {
                    method: 'GET',
                    headers: headers
                }
            )

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            const data = await response.json()

            // Add source to each result so we know which endpoint to use for refresh
            const resultsWithSource = data.map(result => ({
                ...result,
                source: source // 'aipa' or 'wipo'
            }))

            setResults(resultsWithSource)
        } catch (err) {
            setError(err.message || 'An error occurred while searching')
        } finally {
            setLoading(false)
        }
    }

    const handleRefresh = async (id, link, source, index) => {
        try {
            // Store the original similarity score before refresh
            const originalSimilarityScore = results[index].similarityScore

            // Determine the correct endpoint based on the result's source
            const endpoint = source === 'wipo' ? 'wipo' : 'aipa'

            const response = await fetch(
                API_CONFIG.getEndpoint(`/v1/${endpoint}/refresh`),
                {
                    method: 'PUT', // Changed from POST to PUT
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ id, link })
                }
            )

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            const updatedData = await response.json()

            // Update the specific result in the results array
            setResults(prevResults => {
                const newResults = [...prevResults]
                // Preserve the source field and original similarity score when updating
                newResults[index] = {
                    ...updatedData,
                    similarityScore: originalSimilarityScore, // Keep the original score
                    source: source
                }
                return newResults
            })
        } catch (err) {
            setError(err.message || 'An error occurred while refreshing')
        }
    }

    const handleImageSearch = async (source, imageFile) => {
        setLoading(true)
        setError(null)
        setResults([])
        setCurrentSource(source)

        try {
            const endpoint = source === 'wipo' ? 'compare-wipo' : 'compare-aipa'
            const formData = new FormData()
            formData.append('image', imageFile)

            const response = await fetch(
                API_CONFIG.getEndpoint(`/api/images/${endpoint}`),
                {
                    method: 'POST',
                    body: formData
                }
            )

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }

            const data = await response.json()

            // Add source to each result and map to consistent format
            const resultsWithSource = data.map(result => ({
                id: result.id,
                markName: result.markName,
                imagePath: result.imagePath,
                link: result.link,
                perceptiveSimilarity: result.perceptiveSimilarity,
                differenceSimilarity: result.differenceSimilarity,
                source: source,
                isImageSearch: true // Flag to identify image search results
            }))

            setResults(resultsWithSource)
        } catch (err) {
            setError(err.message || 'An error occurred while searching')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="app">
            <div className="app-container">
                <header className="app-header">
                    <img src="/nomina-logo.png" alt="Nomina Logo" className="app-logo" />
                    <p className="app-subtitle">Search for similar trademarks in WIPO and AIPA databases</p>
                </header>

                <SearchForm onSearch={handleSearch} onImageSearch={handleImageSearch} loading={loading} />

                {error && (
                    <div className="error-message">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM11 15H9V13H11V15ZM11 11H9V5H11V11Z" fill="currentColor" />
                        </svg>
                        <span>{error}</span>
                    </div>
                )}

                <ResultsList results={results} loading={loading} onRefresh={handleRefresh} />
            </div>
        </div>
    )
}

export default App
