'use client'

import { useState } from 'react'
import axios from 'axios'

interface PublishApprovalGateProps {
  articleId: string
  articleTitle: string
  platform?: string
}

export default function PublishApprovalGate({
  articleId,
  articleTitle,
  platform = 'manual'
}: PublishApprovalGateProps) {
  const [step, setStep] = useState<'review' | 'approve' | 'publishing' | 'complete'>('review')
  const [approved, setApproved] = useState(false)
  const [validation, setValidation] = useState<any>(null)
  const [publishResult, setPublishResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

  const handleValidate = async () => {
    setLoading(true)
    try {
      const response = await axios.post(
        `${API_URL}/api/publish/${articleId}/validate`,
        { platform }
      )
      setValidation(response.data.validation)
      if (response.data.validation.is_valid) {
        setStep('approve')
      }
    } catch (error: any) {
      console.error('Validation failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePublish = async () => {
    setLoading(true)
    setStep('publishing')
    try {
      const response = await axios.post(
        `${API_URL}/api/publish/${articleId}/publish`,
        {
          article_id: articleId,
          platform,
          approved: true
        }
      )
      setPublishResult(response.data)
      setStep('complete')
    } catch (error: any) {
      console.error('Publishing failed:', error)
      setPublishResult({
        success: false,
        error: error.response?.data?.detail || error.message
      })
      setStep('complete')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'review') {
    return (
      <div className="space-y-6">
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
          <div className="flex gap-4 mb-4">
            <div className="text-3xl">📋</div>
            <div className="flex-1">
              <h3 className="font-semibold text-purple-900">Pre-Publishing Review</h3>
              <p className="text-sm text-purple-800 mt-1">
                Let's validate your article before publishing.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="bg-white rounded p-3 border border-purple-100">
              <p className="text-sm text-gray-700">
                <strong>Article:</strong> {articleTitle}
              </p>
            </div>
            <div className="bg-white rounded p-3 border border-purple-100">
              <p className="text-sm text-gray-700">
                <strong>Platform:</strong> {platform === 'manual' ? 'Manual Export (Medium compatible)' : platform}
              </p>
            </div>
          </div>

          <button
            onClick={handleValidate}
            disabled={loading}
            className="w-full mt-6 bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 disabled:bg-gray-400 transition"
          >
            {loading ? 'Validating...' : 'Review & Continue'}
          </button>
        </div>
      </div>
    )
  }

  if (step === 'approve') {
    return (
      <div className="space-y-6">
        {/* Validation Results */}
        {validation && (
          <div className={`border rounded-lg p-4 ${validation.is_valid ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
            <h4 className={`font-semibold ${validation.is_valid ? 'text-green-900' : 'text-yellow-900'}`}>
              {validation.is_valid ? '✅ Article is Valid' : '⚠️ Review Issues'}
            </h4>
            {validation.issues && validation.issues.length > 0 && (
              <div className="mt-3 space-y-1">
                {validation.issues.map((issue: string, i: number) => (
                  <p key={i} className="text-sm">{issue}</p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Approval Gate */}
        <div className="border-2 border-red-300 bg-red-50 rounded-lg p-6">
          <div className="flex gap-3 mb-4">
            <div className="text-2xl">🔐</div>
            <div>
              <h3 className="font-bold text-red-900">Explicit Approval Required</h3>
              <p className="text-sm text-red-800 mt-1">
                This action cannot be undone. By publishing, your article will be marked as published.
              </p>
            </div>
          </div>

          <div className="bg-white rounded p-4 border border-red-200 my-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={approved}
                onChange={(e) => setApproved(e.target.checked)}
                className="w-5 h-5 text-red-600"
              />
              <span className="text-sm font-medium text-gray-900">
                I have reviewed this article and approve publishing it now.
              </span>
            </label>
          </div>

          <button
            onClick={handlePublish}
            disabled={!approved || loading}
            className="w-full bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Publishing...' : '✓ Publish Now'}
          </button>
        </div>

        <button
          onClick={() => setStep('review')}
          className="w-full bg-gray-200 text-gray-900 py-2 rounded-lg font-medium hover:bg-gray-300 transition"
        >
          Back
        </button>
      </div>
    )
  }

  if (step === 'publishing') {
    return (
      <div className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="font-medium text-blue-900">Publishing your article...</p>
        </div>
      </div>
    )
  }

  if (step === 'complete') {
    return (
      <div className="space-y-6">
        {publishResult?.success ? (
          <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6">
            <div className="flex gap-3">
              <div className="text-4xl">✅</div>
              <div>
                <h3 className="text-xl font-bold text-green-900">Successfully Published!</h3>
                <p className="text-sm text-green-800 mt-2">
                  Your article has been published on {platform}.
                </p>
                {publishResult.url && (
                  <a
                    href={publishResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-600 hover:underline text-sm mt-2 inline-block"
                  >
                    View on {platform} →
                  </a>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-6">
            <div className="flex gap-3">
              <div className="text-4xl">ℹ️</div>
              <div>
                <h3 className="text-xl font-bold text-orange-900">Export Ready</h3>
                <p className="text-sm text-orange-800 mt-2">
                  {publishResult?.error || 'Your article has been prepared for export. Download the Markdown file and publish manually.'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return null
}
