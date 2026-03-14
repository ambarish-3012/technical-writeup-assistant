'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Section {
  id?: string
  title: string
  type: string
  content: string
  order: number
}

interface ArticleEditorProps {
  articleId: string
  title: string
  sections: Section[]
}

// Render markdown-style content with proper formatting
function RenderContent({ content }: { content: string }) {
  const renderLine = (line: string, idx: number) => {
    // Headers
    if (line.startsWith('###')) {
      return (
        <h4 key={idx} className="text-base font-semibold text-gray-900 mt-4 mb-2">
          {line.replace(/^#+\s*/, '')}
        </h4>
      )
    }
    if (line.startsWith('##')) {
      return (
        <h3 key={idx} className="text-lg font-bold text-gray-900 mt-5 mb-3">
          {line.replace(/^#+\s*/, '')}
        </h3>
      )
    }
    if (line.startsWith('#')) {
      return (
        <h2 key={idx} className="text-2xl font-bold text-gray-900 mt-6 mb-4">
          {line.replace(/^#+\s*/, '')}
        </h2>
      )
    }

    // Horizontal rules
    if (line.match(/^-{3,}$/)) {
      return <hr key={idx} className="my-4 border-gray-300" />
    }

    // Bullet points
    if (line.trim().startsWith('-') || line.trim().startsWith('•')) {
      const bulletText = line.replace(/^[-•]\s*/, '')
      return (
        <li key={idx} className="ml-4 text-gray-700 leading-relaxed">
          {renderFormattedText(bulletText)}
        </li>
      )
    }

    // Code blocks (backtick fence)
    if (line.startsWith('```')) {
      return null // Handled separately
    }

    // Empty lines
    if (line.trim() === '') {
      return <div key={idx} className="h-2" />
    }

    // Regular paragraphs
    return (
      <p key={idx} className="text-gray-700 leading-relaxed mb-3">
        {renderFormattedText(line)}
      </p>
    )
  }

  return (
    <div className="prose prose-sm max-w-none">
      {content.split('\n').map((line, idx) => renderLine(line, idx))}
    </div>
  )
}

// Helper to render formatted text with bold, italic, code
function renderFormattedText(text: string) {
  const parts: (string | JSX.Element)[] = []
  let lastIndex = 0

  // Regex to find **bold**, *italic*, and `code`
  const regex = /\*\*([^\*]+)\*\*|\*([^\*]+)\*|`([^`]+)`/g
  let match

  while ((match = regex.exec(text)) !== null) {
    // Add text before match
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }

    // Add formatted element
    if (match[1]) {
      // **bold**
      parts.push(
        <strong key={`${match.index}-bold`} className="font-semibold text-gray-900">
          {match[1]}
        </strong>
      )
    } else if (match[2]) {
      // *italic*
      parts.push(
        <em key={`${match.index}-italic`} className="italic text-gray-800">
          {match[2]}
        </em>
      )
    } else if (match[3]) {
      // `code`
      parts.push(
        <code key={`${match.index}-code`} className="bg-gray-100 px-2 py-0.5 rounded text-sm font-mono text-gray-800">
          {match[3]}
        </code>
      )
    }

    lastIndex = regex.lastIndex
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts.length > 0 ? parts : text
}

export default function ArticleEditor({ articleId, title, sections: initialSections }: ArticleEditorProps) {
  const router = useRouter()
  const [sections, setSections] = useState<Section[]>(initialSections)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [regenerating, setRegenerating] = useState<number | null>(null)
  const [previewMode, setPreviewMode] = useState(true)

  const handleSectionEdit = (index: number, newContent: string) => {
    const updated = [...sections]
    updated[index] = { ...updated[index], content: newContent }
    setSections(updated)
  }

  const handleRegenerate = async (index: number) => {
    setRegenerating(index)
    // This will be implemented in Phase 3
    setTimeout(() => {
      setRegenerating(null)
    }, 2000)
  }

  const handleContinue = () => {
    router.push(`/article/${articleId}/diagrams`)
  }

  const wordCount = sections.reduce((total, s) => total + Math.ceil(s.content.length / 5), 0)

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-5">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-blue-900 mb-2 text-base">📝 Article Editor</h3>
            <p className="text-sm text-blue-800">
              Review and refine each section. Click "Regenerate" to rewrite a section with a different angle or depth.
            </p>
            <p className="text-xs text-blue-700 mt-2">
              Total word count: <strong>{wordCount.toLocaleString()}</strong> words • <strong>{sections.length}</strong> sections
            </p>
          </div>
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="text-xs px-3 py-1 bg-white border border-blue-300 text-blue-700 rounded-full hover:bg-blue-50 transition whitespace-nowrap"
          >
            {previewMode ? 'Show Raw' : 'Show Preview'}
          </button>
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {sections.map((section, index) => (
          <div key={index} className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition">
            {/* Section Header */}
            <div className="bg-gradient-to-r from-gray-50 to-white px-6 py-4 border-b border-gray-200 flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div className="text-2xl font-bold text-gray-300 w-8">{index + 1}</div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg">{section.title}</h3>
                    <p className="text-xs text-gray-500 mt-1 space-x-2">
                      <span className="inline-block px-2 py-1 bg-indigo-100 text-indigo-700 rounded">
                        {section.type.replace(/_/g, ' ').toUpperCase()}
                      </span>
                      <span>•</span>
                      <span>{Math.ceil(section.content.length / 5)} words</span>
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingIndex(editingIndex === index ? null : index)}
                  className="text-xs px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition font-medium text-gray-700"
                >
                  {editingIndex === index ? 'Collapse' : 'Edit'}
                </button>
                <button
                  onClick={() => handleRegenerate(index)}
                  disabled={regenerating === index}
                  className="text-xs px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 disabled:bg-gray-100 disabled:text-gray-400 transition font-medium"
                >
                  {regenerating === index ? 'Regenerating...' : 'Regenerate'}
                </button>
              </div>
            </div>

            {/* Section Content */}
            {editingIndex === index ? (
              <div className="p-6 bg-gray-50">
                <div className="mb-3">
                  <label className="text-xs font-semibold text-gray-600 block mb-2">Edit Content (Markdown Supported)</label>
                  <textarea
                    value={section.content}
                    onChange={(e) => handleSectionEdit(index, e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    rows={16}
                    placeholder="Edit the section content. Markdown formatting is supported."
                  />
                </div>
                <p className="text-xs text-gray-600">
                  Supports Markdown: <code className="bg-gray-200 px-2 py-1 rounded text-xs">**bold**</code>,
                  <code className="bg-gray-200 px-2 py-1 rounded text-xs ml-2">`code`</code>,
                  <code className="bg-gray-200 px-2 py-1 rounded text-xs ml-2"># Headers</code>
                </p>
              </div>
            ) : (
              <div className="p-6 bg-white prose-sm prose max-w-none">
                {previewMode ? (
                  <RenderContent content={section.content} />
                ) : (
                  <pre className="bg-gray-50 p-4 rounded-lg text-xs overflow-auto max-h-96 border border-gray-200">
                    <code className="text-gray-800">{section.content}</code>
                  </pre>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex justify-between items-center">
        <div className="text-sm">
          <span className="font-semibold text-gray-900">{sections.length}</span>
          <span className="text-gray-600 ml-1">sections</span>
          <span className="text-gray-400 mx-2">•</span>
          <span className="font-semibold text-gray-900">{wordCount.toLocaleString()}</span>
          <span className="text-gray-600 ml-1">words</span>
        </div>
        <div className="text-xs text-gray-500">
          Ready for diagrams and export
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={handleContinue}
          className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition shadow-md hover:shadow-lg"
        >
          Continue to Diagrams & Export
        </button>
      </div>
    </div>
  )
}
