import { useState, useMemo } from 'react'
import './SearchForm.css'

function SearchForm({ onSearch, onImageSearch, loading }) {
    const [source, setSource] = useState('wipo')
    const [query, setQuery] = useState('')
    const [searchMode, setSearchMode] = useState('text') // 'text' or 'image'
    const [selectedImage, setSelectedImage] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)

    // Language conversion states
    const [languageConversionEnabled, setLanguageConversionEnabled] = useState(false)
    const [languageFrom, setLanguageFrom] = useState('')
    const [languageTo, setLanguageTo] = useState('')

    // Available languages
    const languages = ['Հայ', 'Рус', 'Eng']

    // Get available "To" languages (excluding the selected "From" language)
    const availableToLanguages = useMemo(() => {
        return languages.filter(lang => lang !== languageFrom)
    }, [languageFrom])

    // Reset "To" language if it matches the newly selected "From" language
    const handleLanguageFromChange = (newFrom) => {
        setLanguageFrom(newFrom)
        if (newFrom === languageTo) {
            setLanguageTo('')
        }
    }

    // Map display language to header code
    const getLanguageCode = (language) => {
        const languageMap = {
            'Հայ': 'ARM',
            'Рус': 'RUS',
            'Eng': 'ENG'
        }
        return languageMap[language] || language
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        if (searchMode === 'text') {
            if (query.trim()) {
                // If language conversion is enabled, pass language parameters with mapped codes
                if (languageConversionEnabled) {
                    const fromCode = getLanguageCode(languageFrom)
                    const toCode = getLanguageCode(languageTo)
                    onSearch(source, query.trim(), fromCode, toCode)
                } else {
                    onSearch(source, query.trim())
                }
            }
        } else if (searchMode === 'image') {
            if (selectedImage) {
                onImageSearch(source, selectedImage)
            }
        }
    }

    const handleImageChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setSelectedImage(file)
            // Create preview URL
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const clearImage = () => {
        setSelectedImage(null)
        setImagePreview(null)
    }

    return (
        <form className="search-form" onSubmit={handleSubmit}>
            {/* Search Mode Toggle */}
            <div className="form-group">
                <label className="form-label">Search Method</label>
                <div className="radio-group">
                    <label className={`radio-option ${searchMode === 'text' ? 'active' : ''}`}>
                        <input
                            type="radio"
                            name="searchMode"
                            value="text"
                            checked={searchMode === 'text'}
                            onChange={(e) => setSearchMode(e.target.value)}
                        />
                        <span className="radio-label">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M2 4H18V6H2V4ZM2 9H18V11H2V9ZM2 14H12V16H2V14Z" fill="currentColor" />
                            </svg>
                            Text Search
                        </span>
                    </label>
                    <label className={`radio-option ${searchMode === 'image' ? 'active' : ''}`}>
                        <input
                            type="radio"
                            name="searchMode"
                            value="image"
                            checked={searchMode === 'image'}
                            onChange={(e) => setSearchMode(e.target.value)}
                        />
                        <span className="radio-label">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M18 2H2C0.9 2 0 2.9 0 4V16C0 17.1 0.9 18 2 18H18C19.1 18 20 17.1 20 16V4C20 2.9 19.1 2 18 2ZM18 16H2V4H18V16ZM5.5 10.5L8 13.51L11.5 9L16 15H4L5.5 10.5Z" fill="currentColor" />
                            </svg>
                            Image Search
                        </span>
                    </label>
                </div>
            </div>

            {/* Database Selection */}
            <div className="form-group">
                <label htmlFor="source" className="form-label">
                    Search Database
                </label>
                <div className="radio-group">
                    <label className={`radio-option ${source === 'wipo' ? 'active' : ''}`}>
                        <input
                            type="radio"
                            name="source"
                            value="wipo"
                            checked={source === 'wipo'}
                            onChange={(e) => setSource(e.target.value)}
                        />
                        <span className="radio-label">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM10 18C5.59 18 2 14.41 2 10C2 5.59 5.59 2 10 2C14.41 2 18 5.59 18 10C18 14.41 14.41 18 10 18Z" fill="currentColor" />
                                {source === 'wipo' && <circle cx="10" cy="10" r="5" fill="currentColor" />}
                            </svg>
                            WIPO Database
                        </span>
                    </label>
                    <label className={`radio-option ${source === 'aipa' ? 'active' : ''}`}>
                        <input
                            type="radio"
                            name="source"
                            value="aipa"
                            checked={source === 'aipa'}
                            onChange={(e) => setSource(e.target.value)}
                        />
                        <span className="radio-label">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM10 18C5.59 18 2 14.41 2 10C2 5.59 5.59 2 10 2C14.41 2 18 5.59 18 10C18 14.41 14.41 18 10 18Z" fill="currentColor" />
                                {source === 'aipa' && <circle cx="10" cy="10" r="5" fill="currentColor" />}
                            </svg>
                            AIPA Database
                        </span>
                    </label>
                </div>
            </div>

            {/* Language Conversion Toggle - Only for Text Search */}
            {searchMode === 'text' && (
                <div className="form-group">
                    <div className="language-toggle-container">
                        <label className="toggle-label">
                            <input
                                type="checkbox"
                                checked={languageConversionEnabled}
                                onChange={(e) => {
                                    setLanguageConversionEnabled(e.target.checked)
                                    if (!e.target.checked) {
                                        setLanguageFrom('')
                                        setLanguageTo('')
                                    }
                                }}
                                disabled={loading}
                            />
                            <span className="toggle-slider"></span>
                            <span className="toggle-text">Language Conversion</span>
                        </label>
                    </div>

                    {/* Language Selection Dropdowns */}
                    {languageConversionEnabled && (
                        <div className="language-selectors">
                            <div className="language-selector-group">
                                <label htmlFor="languageFrom" className="language-label"></label>
                                <select
                                    id="languageFrom"
                                    className="language-select"
                                    value={languageFrom}
                                    onChange={(e) => handleLanguageFromChange(e.target.value)}
                                    disabled={loading}
                                >
                                    <option value="">Select language</option>
                                    {languages.map(lang => (
                                        <option key={lang} value={lang}>{lang}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="language-arrow">TO</div>

                            <div className="language-selector-group">
                                <label htmlFor="languageTo" className="language-label"></label>
                                <select
                                    id="languageTo"
                                    className="language-select"
                                    value={languageTo}
                                    onChange={(e) => setLanguageTo(e.target.value)}
                                    disabled={loading || !languageFrom}
                                >
                                    <option value="">Select language</option>
                                    {availableToLanguages.map(lang => (
                                        <option key={lang} value={lang}>{lang}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Conditional Input: Text or Image */}
            {searchMode === 'text' ? (
                <div className="form-group">
                    <label htmlFor="query" className="form-label">
                        Your Trademark
                    </label>
                    <input
                        type="text"
                        id="query"
                        className="form-input"
                        placeholder="Enter Trademark here..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        disabled={loading}
                    />
                </div>
            ) : (
                <div className="form-group">
                    <label htmlFor="image" className="form-label">
                        Upload Image
                    </label>

                    {!imagePreview ? (
                        <label className="image-upload-area">
                            <input
                                type="file"
                                id="image"
                                accept="image/*"
                                onChange={handleImageChange}
                                disabled={loading}
                                style={{ display: 'none' }}
                            />
                            <div className="upload-placeholder">
                                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                                    <path d="M38 14H34L30 10H18L14 14H10C7.8 14 6 15.8 6 18V34C6 36.2 7.8 38 10 38H38C40.2 38 42 36.2 42 34V18C42 15.8 40.2 14 38 14ZM24 32C19.58 32 16 28.42 16 24C16 19.58 19.58 16 24 16C28.42 16 32 19.58 32 24C32 28.42 28.42 32 24 32Z" fill="currentColor" opacity="0.3" />
                                    <circle cx="24" cy="24" r="5" fill="currentColor" opacity="0.5" />
                                </svg>
                                <p>Click to upload image</p>
                                <span>PNG, JPG, GIF up to 10MB</span>
                            </div>
                        </label>
                    ) : (
                        <div className="image-preview-container">
                            <img src={imagePreview} alt="Preview" className="image-preview" />
                            <button
                                type="button"
                                className="clear-image-button"
                                onClick={clearImage}
                                disabled={loading}
                            >
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                    <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                                Remove
                            </button>
                        </div>
                    )}
                </div>
            )}

            <button
                type="submit"
                className="search-button"
                disabled={
                    loading ||
                    (searchMode === 'text' && !query.trim()) ||
                    (searchMode === 'image' && !selectedImage) ||
                    (searchMode === 'text' && languageConversionEnabled && (!languageFrom || !languageTo))
                }
            >
                {loading ? (
                    <>
                        <span className="spinner"></span>
                        Searching...
                    </>
                ) : (
                    <>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M14.2939 12.5786H13.3905L13.0703 12.2699C14.191 10.9663 14.8656 9.27387 14.8656 7.43282C14.8656 3.32762 11.538 0 7.43282 0C3.32762 0 0 3.32762 0 7.43282C0 11.538 3.32762 14.8656 7.43282 14.8656C9.27387 14.8656 10.9663 14.191 12.2699 13.0703L12.5786 13.3905V14.2939L18.2962 20L20 18.2962L14.2939 12.5786ZM7.43282 12.5786C4.58548 12.5786 2.28702 10.2802 2.28702 7.43282C2.28702 4.58548 4.58548 2.28702 7.43282 2.28702C10.2802 2.28702 12.5786 4.58548 12.5786 7.43282C12.5786 10.2802 10.2802 12.5786 7.43282 12.5786Z" fill="currentColor" />
                        </svg>
                        Search
                    </>
                )}
            </button>
        </form>
    )
}

export default SearchForm
