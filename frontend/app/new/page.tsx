'use client'

import ArticleWizard from '@/components/ArticleWizard'

export default function NewArticlePage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Create New Article</h2>
        <p className="text-gray-600">
          Fill in your article details below. We'll generate an outline and prepare it for editing.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-8">
        <ArticleWizard />
      </div>
    </div>
  )
}
