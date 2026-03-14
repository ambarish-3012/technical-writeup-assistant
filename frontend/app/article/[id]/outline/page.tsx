'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getArticle, generateOutline } from '@/lib/api'
import OutlineEditor from '@/components/OutlineEditor'

export default function OutlinePage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [article, setArticle] = useState<any>(null)
  const [outline, setOutline] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [generatingOutline, setGeneratingOutline] = useState(false)

  useEffect(() => {
    const loadArticle = async () => {
      try {
        const data = await getArticle(params.id)
        setArticle(data)

        // If article has outline, use it; otherwise generate one
        if (data.outline) {
          setOutline(data.outline)
        } else {
          await generateOutlineForArticle(params.id)
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load article')
      } finally {
        setLoading(false)
      }
    }

    loadArticle()
  }, [params.id])

  const generateOutlineForArticle = async (articleId: string) => {
    setGeneratingOutline(true)
    try {
      const generatedOutline = await generateOutline(articleId)
      setOutline(generatedOutline)
    } catch (err: any) {
      setError(err.message || 'Failed to generate outline')
    } finally {
      setGeneratingOutline(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-600">Loading article...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    )
  }

  if (!article) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-gray-600">Article not found</div>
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{article.title}</h1>
        <div className="flex flex-wrap gap-2">
          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
            {article.audience}
          </span>
          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
            {article.style}
          </span>
          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
            {article.depth}
          </span>
        </div>
      </div>

      {/* Content */}
      {generatingOutline && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="animate-spin h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full" />
            <span className="text-sm font-medium text-blue-900">Generating outline with AI...</span>
          </div>
        </div>
      )}

      {outline && !generatingOutline && (
        <OutlineEditor outline={outline} articleId={params.id} />
      )}
    </div>
  )
}
