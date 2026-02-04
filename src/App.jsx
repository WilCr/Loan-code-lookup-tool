import { useState, useEffect } from 'react'
import { Search, Copy, Check, Sparkles, X } from 'lucide-react'
import './App.css'

function App() {
  const [codes, setCodes] = useState([])
  const [filteredCodes, setFilteredCodes] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [copiedId, setCopiedId] = useState(null)
  const [aiQuery, setAiQuery] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [isAiLoading, setIsAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')
  const [showAiPanel, setShowAiPanel] = useState(false)

  // Load dictionary on mount
  useEffect(() => {
    fetch('/dictionary.json')
      .then(res => res.json())
      .then(data => {
        setCodes(data)
        setFilteredCodes(data)
      })
      .catch(err => {
        console.error('Error loading dictionary:', err)
        setAiError('Failed to load dictionary. Please refresh the page.')
      })
  }, [])

  // Filter codes based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredCodes(codes)
      return
    }

    const term = searchTerm.toLowerCase()
    const filtered = codes.filter(code => 
      code.fieldId.toLowerCase().includes(term) ||
      code.description.toLowerCase().includes(term)
    )
    setFilteredCodes(filtered)
  }, [searchTerm, codes])

  // Copy to clipboard
  const handleCopy = async (fieldId) => {
    try {
      await navigator.clipboard.writeText(fieldId)
      setCopiedId(fieldId)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  // Handle AI query
  const handleAiQuery = async () => {
    if (!aiQuery.trim() || isAiLoading) return

    setIsAiLoading(true)
    setAiError('')
    setAiResponse('')

    try {
      // Get API key from environment variable or prompt user
      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
      
      if (!apiKey) {
        throw new Error('API key not found. Please set VITE_ANTHROPIC_API_KEY in your .env file.')
      }

      // Prepare system prompt with full context
      const systemPrompt = `You are a helpful assistant for loan processing code lookup. 
You have access to a dictionary of ${codes.length} field codes used in loan processing.
Each code has a fieldId (like "B1033") and a description (like "Borrower's Name").

Your job is to help users find the right field code by:
1. Understanding their natural language question
2. Searching through the available codes
3. Suggesting the most relevant code(s) with explanations

When suggesting codes, always provide:
- The fieldId
- The description
- Why it matches their query

Be concise and helpful. Focus on accuracy.`

      // Create a sample of codes for context (first 50 + any that match keywords)
      const codeContext = codes.slice(0, 50).map(c => 
        `${c.fieldId}: ${c.description}`
      ).join('\n')

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1024,
          system: systemPrompt,
          messages: [
            {
              role: 'user',
              content: `Here are some example codes from the dictionary:\n\n${codeContext}\n\n...and ${codes.length - 50} more codes.\n\nUser question: ${aiQuery}\n\nPlease help them find the right field code(s).`
            }
          ]
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error?.message || `API error: ${response.status}`)
      }

      const data = await response.json()
      const content = data.content?.[0]?.text || 'No response received'
      setAiResponse(content)
    } catch (err) {
      setAiError(err.message || 'Failed to get AI response. Please try again.')
      console.error('AI query error:', err)
    } finally {
      setIsAiLoading(false)
    }
  }

  // Handle Enter key in AI input
  const handleAiKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleAiQuery()
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Loan Code Lookup</h1>
        <p className="subtitle">Find field codes from {codes.length.toLocaleString()} loan processing codes</p>
      </header>

      <div className="container">
        {/* Search Section */}
        <div className="search-section">
          <div className="search-wrapper">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              className="search-input"
              placeholder="Search by code ID or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
            {searchTerm && (
              <button
                className="clear-button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* AI Assistant Button */}
          <button
            className="ai-button"
            onClick={() => setShowAiPanel(!showAiPanel)}
          >
            <Sparkles size={18} />
            AI Assistant
          </button>
        </div>

        {/* AI Panel */}
        {showAiPanel && (
          <div className="ai-panel">
            <div className="ai-header">
              <h3>Ask AI: Which code should I use?</h3>
              <button
                className="close-button"
                onClick={() => {
                  setShowAiPanel(false)
                  setAiQuery('')
                  setAiResponse('')
                  setAiError('')
                }}
                aria-label="Close AI panel"
              >
                <X size={20} />
              </button>
            </div>
            <div className="ai-input-wrapper">
              <textarea
                className="ai-input"
                placeholder="e.g., 'What code do I use for borrower name?' or 'Find codes related to income verification'"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                onKeyDown={handleAiKeyPress}
                rows={3}
              />
              <button
                className="ai-submit-button"
                onClick={handleAiQuery}
                disabled={!aiQuery.trim() || isAiLoading}
              >
                {isAiLoading ? 'Asking...' : 'Ask'}
              </button>
            </div>
            {aiError && (
              <div className="ai-error">
                {aiError}
              </div>
            )}
            {aiResponse && (
              <div className="ai-response">
                {aiResponse}
              </div>
            )}
          </div>
        )}

        {/* Results Section */}
        <div className="results-section">
          <div className="results-header">
            <h2>
              {searchTerm 
                ? `Found ${filteredCodes.length} result${filteredCodes.length !== 1 ? 's' : ''}`
                : `All ${filteredCodes.length} Codes`
              }
            </h2>
          </div>

          {filteredCodes.length === 0 ? (
            <div className="no-results">
              <p>No codes found matching "{searchTerm}"</p>
              <p className="hint">Try a different search term or use the AI Assistant</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="codes-table">
                <thead>
                  <tr>
                    <th>Field ID</th>
                    <th>Description</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCodes.map((code) => (
                    <tr key={code.fieldId}>
                      <td className="code-cell">{code.fieldId}</td>
                      <td className="description-cell">{code.description}</td>
                      <td className="action-cell">
                        <button
                          className="copy-button"
                          onClick={() => handleCopy(code.fieldId)}
                          aria-label={`Copy ${code.fieldId}`}
                        >
                          {copiedId === code.fieldId ? (
                            <>
                              <Check size={16} />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={16} />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
