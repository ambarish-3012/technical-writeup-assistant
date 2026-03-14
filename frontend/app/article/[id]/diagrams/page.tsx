'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getArticle } from '@/lib/api'
import DiagramsPanel from '@/components/DiagramsPanel'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function DiagramsPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [article, setArticle] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [diagrams, setDiagrams] = useState<any[]>([])
  const [generating, setGenerating] = useState(false)

  // Load article on mount
  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const data = await getArticle(params.id)
        if (cancelled) return
        setArticle(data)

        // Parse existing diagrams
        let loaded: any[] = []
        if (data.diagrams && typeof data.diagrams === 'string') {
          try { loaded = JSON.parse(data.diagrams) } catch { loaded = [] }
        } else if (Array.isArray(data.diagrams)) {
          loaded = data.diagrams
        }
        setDiagrams(loaded)
      } catch (err: any) {
        if (cancelled) return
        setError(err.message || 'Failed to load article')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => { cancelled = true }
  }, [params.id])

  // Generate diagrams — called by button or auto-trigger
  const generateDiagrams = useCallback(async () => {
    setGenerating(true)
    setError(null)
    try {
      const response = await fetch(`${API_URL}/api/diagrams/${params.id}/suggest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      const text = await response.text()

      if (!response.ok) {
        // Try to extract detail from JSON error response
        let detail = `HTTP ${response.status}`
        try {
          const errJson = JSON.parse(text)
          detail = errJson.detail || detail
        } catch {
          detail = text || detail
        }
        throw new Error(detail)
      }

      let data
      try {
        data = JSON.parse(text)
      } catch {
        throw new Error('Backend returned invalid JSON')
      }

      if (data.diagrams && Array.isArray(data.diagrams)) {
        setDiagrams(data.diagrams)
      } else {
        setDiagrams([])
      }
    } catch (err: any) {
      console.error('Diagram generation error:', err)
      setError(err.message || 'Failed to generate diagrams')
    } finally {
      setGenerating(false)
    }
  }, [params.id])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-600">Loading article...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          <p className="font-medium">Error</p>
          <p className="text-sm mt-1">{error || 'Article not found'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4"
        >
          ← Back
        </button>
        <h1 className="text-3xl font-bold text-gray-900">{article.title}</h1>
        <p className="text-gray-600 mt-2">Diagrams & Visualizations</p>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
          <p className="font-medium">Error</p>
          <p className="text-sm mt-1">{error}</p>
          <button
            onClick={generateDiagrams}
            className="mt-3 px-4 py-2 bg-red-100 text-red-800 rounded-lg text-sm font-medium hover:bg-red-200 transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Generating state */}
      {generating && (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-600">Generating flow diagrams...</p>
            <p className="text-xs text-gray-500 mt-2">This may take 20-30 seconds</p>
          </div>
        </div>
      )}

      {/* No diagrams yet — show generate button */}
      {!generating && !error && diagrams.length === 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">No Diagrams Yet</h3>
          <p className="text-sm text-blue-800 mb-4">
            AI-generated flow diagrams help readers understand your architecture and processes. Generate them now.
          </p>
          <button
            onClick={generateDiagrams}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
          >
            Generate Flow Diagrams
          </button>
        </div>
      )}

      {/* Diagrams Panel */}
      {diagrams.length > 0 && (
        <>
          <div className="mb-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
            <p className="text-sm text-indigo-900">
              <strong>{diagrams.length}</strong> flow diagram{diagrams.length !== 1 ? 's' : ''} generated to illustrate key concepts
            </p>
          </div>
          <DiagramsPanel
            diagrams={diagrams}
            articleId={params.id}
            onUpdate={(updated) => setDiagrams(updated)}
          />
        </>
      )}

      {/* Next Steps */}
      <div className="mt-8 flex gap-3 pt-6 border-t border-gray-200">
        <button
          onClick={() => router.push(`/article/${params.id}/export`)}
          className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition shadow-md"
        >
          Continue to Export & Publish
        </button>
      </div>
    </div>
  )
}
