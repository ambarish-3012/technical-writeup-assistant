'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'

interface ExportPanelProps {
  articleId: string
  articleTitle: string
}

export default function ExportPanel({ articleId, articleTitle }: ExportPanelProps) {
  const [markdown, setMarkdown] = useState<string>('')
  const [validation, setValidation] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

  useEffect(() => {
    loadMarkdown()
  }, [articleId])

  const loadMarkdown = async () => {
    setLoading(true)
    try {
      const response = await axios.get(`${API_URL}/api/export/${articleId}/markdown`)
      setMarkdown(response.data.markdown)
      setValidation(response.data.validation)
    } catch (error) {
      console.error('Failed to load markdown:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(markdown)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = async () => {
    try {
      const response = await axios.post(
        `${API_URL}/api/export/${articleId}/download/markdown`,
        {},
        { responseType: 'blob' }
      )

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${articleTitle.replace(/\s+/g, '_')}.md`)
      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to download:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Export Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">📤 Export Your Article</h3>
        <p className="text-sm text-blue-800">
          Your article is ready for export! Copy to clipboard or download as Markdown for publishing to Medium or other platforms.
        </p>
      </div>

      {/* Validation Status */}
      {validation && (
        <div className={`border rounded-lg p-4 ${validation.is_valid ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
          <div className="flex gap-3">
            <div className="text-2xl">
              {validation.is_valid ? '✅' : '⚠️'}
            </div>
            <div>
              <h4 className={`font-semibold ${validation.is_valid ? 'text-green-900' : 'text-yellow-900'}`}>
                {validation.is_valid ? 'Ready for Publishing' : 'Review Needed'}
              </h4>
              <div className="text-sm mt-2 space-y-1">
                <p>{validation.word_count} words</p>
                <p>{validation.character_count} characters</p>
                {validation.issues.length > 0 && (
                  <div className="mt-2">
                    <p className="font-medium">Issues to address:</p>
                    <ul className="list-disc list-inside">
                      {validation.issues.map((issue: string, i: number) => (
                        <li key={i} className="text-sm">{issue}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Markdown Preview */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
          <h4 className="font-semibold text-gray-900">Preview</h4>
        </div>
        <div className="p-4 bg-white max-h-96 overflow-y-auto text-sm whitespace-pre-wrap font-mono text-gray-700">
          {markdown}
        </div>
      </div>

      {/* Export Actions */}
      <div className="flex gap-3">
        <button
          onClick={handleCopyToClipboard}
          className={`flex-1 py-3 rounded-lg font-medium transition ${
            copied
              ? 'bg-green-600 text-white'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {copied ? '✓ Copied!' : 'Copy to Clipboard'}
        </button>
        <button
          onClick={handleDownload}
          className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition"
        >
          Download as .md
        </button>
      </div>

      {/* Medium Instructions */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm">
        <h4 className="font-semibold text-gray-900 mb-2">Publishing to Medium</h4>
        <ol className="list-decimal list-inside space-y-1 text-gray-700">
          <li>Copy the Markdown or download the file</li>
          <li>Go to <a href="https://medium.com/new-story" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Medium.com/new-story</a></li>
          <li>Paste or upload your content</li>
          <li>Review formatting and add tags</li>
          <li>Publish!</li>
        </ol>
      </div>
    </div>
  )
}
