'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getArticle } from '@/lib/api'
import ArticleEditor from '@/components/ArticleEditor'

export default function EditorPage({ params }: { params: { id: string } }) {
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

  // Extract sections from draft or initialize empty
  const sections = article.sections || []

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
      </div>

      {sections.length === 0 ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800">
          <p className="text-sm font-medium mb-2">Draft not yet generated</p>
          <p className="text-sm">Return to the outline and click "Generate Article Draft" to create the initial draft.</p>
        </div>
      ) : (
        <ArticleEditor articleId={params.id} title={article.title} sections={sections} />
      )}
    </div>
  )
}
