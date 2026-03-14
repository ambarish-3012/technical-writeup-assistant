'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getArticle } from '@/lib/api'
import PublishApprovalGate from '@/components/PublishApprovalGate'

export default function PublishPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [article, setArticle] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadArticle = async () => {
      try {
        const data = await getArticle(params.id)
        setArticle(data)
      } catch (err: any) {
        setError(err.message || 'Failed to load article')
      } finally {
        setLoading(false)
      }
    }

    loadArticle()
  }, [params.id])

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

  const sections = article.sections ? (typeof article.sections === 'string' ? JSON.parse(article.sections) : article.sections) : []

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-700 text-sm font-medium mb-4"
        >
          ← Back
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Ready to Publish</h1>
        <p className="text-gray-600 mt-2">{article.title}</p>
      </div>

      {/* Validation */}
      {sections.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6 text-yellow-800">
          <p className="font-medium">Draft not yet generated</p>
          <p className="text-sm mt-1">Generate the article draft first before publishing.</p>
        </div>
      )}

      {/* Publishing Flow */}
      {sections.length > 0 && (
        <PublishApprovalGate
          articleId={params.id}
          articleTitle={article.title}
          platform="manual"
        />
      )}
    </div>
  )
}
