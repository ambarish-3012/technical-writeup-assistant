'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { generateDraft } from '@/lib/api'

interface Section {
  title: string
  type: string
  description: string
  order: number
}

interface OutlineData {
  title: string
  sections: Section[]
  raw?: string
}

interface OutlineEditorProps {
  outline: OutlineData
  articleId: string
}

export default function OutlineEditor({ outline, articleId }: OutlineEditorProps) {
  const router = useRouter()
  const [sections, setSections] = useState<Section[]>(outline.sections)
  const [generating, setGenerating] = useState(false)
  const [generateProgress, setGenerateProgress] = useState<string>('')

  const handleSectionEdit = (index: number, field: keyof Section, value: string) => {
    const updated = [...sections]
    updated[index] = { ...updated[index], [field]: value }
    setSections(updated)
  }

  const handleAddSection = () => {
    setSections([
      ...sections,
      {
        title: 'New Section',
        type: 'core_concepts',
        description: '',
        order: sections.length,
      },
    ])
  }

  const handleRemoveSection = (index: number) => {
    setSections(sections.filter((_, i) => i !== index))
  }

  const handleGenerateDraft = async () => {
    console.log('handleGenerateDraft called with articleId:', articleId)
    setGenerating(true)
    setGenerateProgress('Starting draft generation...')

    try {
      await generateDraft(articleId, (chunk) => {
        if (chunk.type === 'section_chunk') {
          setGenerateProgress(`Generating: ${chunk.section_title}...`)
        } else if (chunk.type === 'section_complete') {
          setGenerateProgress(`Completed: ${chunk.section_title}`)
        } else if (chunk.type === 'draft_complete') {
          setGenerateProgress('Draft complete! Redirecting...')
          setTimeout(() => {
            router.push(`/article/${articleId}/editor`)
          }, 1000)
        } else if (chunk.type === 'error') {
          setGenerateProgress(`Error: ${chunk.error}`)
          setGenerating(false)
        }
      })
    } catch (error) {
      console.error('Draft generation failed:', error)
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      setGenerateProgress(`Error: ${errorMsg}`)
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">📋 Review Your Outline</h3>
        <p className="text-sm text-blue-800 mb-3">
          Review the AI-generated outline below. You can edit section titles and descriptions, add or remove sections.
          When ready, click "Generate Article Draft" to have the AI write the full article.
        </p>
      </div>

      {/* Sections List */}
      <div className="space-y-3">
        {sections.map((section, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-gray-600 block mb-1">Section Title</label>
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) => handleSectionEdit(index, 'title', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Type</label>
                <select
                  value={section.type}
                  onChange={(e) => handleSectionEdit(index, 'type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="hook">Hook</option>
                  <option value="background">Background</option>
                  <option value="core_concepts">Core Concepts</option>
                  <option value="deep_technical">Deep Technical</option>
                  <option value="architecture">Architecture</option>
                  <option value="tradeoffs">Trade-offs</option>
                  <option value="antipatterns">Anti-patterns</option>
                  <option value="real_world_examples">Real-world Examples</option>
                  <option value="best_practices">Best Practices</option>
                  <option value="summary">Summary</option>
                  <option value="further_reading">Further Reading</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1">Description / Notes</label>
              <textarea
                value={section.description}
                onChange={(e) => handleSectionEdit(index, 'description', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="What should be covered in this section?"
              />
            </div>

            {sections.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveSection(index)}
                className="mt-3 text-xs text-red-600 hover:text-red-700 font-medium"
              >
                Remove Section
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add Section Button */}
      <button
        type="button"
        onClick={handleAddSection}
        className="w-full border border-dashed border-gray-300 rounded-lg py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
      >
        + Add Section
      </button>

      {/* Generate Draft */}
      {!generating && (
        <button
          onClick={handleGenerateDraft}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
        >
          Generate Article Draft
        </button>
      )}

      {/* Progress */}
      {generating && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="animate-spin h-5 w-5 border-2 border-blue-600 border-t-transparent rounded-full" />
            <span className="text-sm font-medium text-gray-900">Generating Article...</span>
          </div>
          <div className="text-sm text-gray-600">
            {generateProgress}
          </div>
        </div>
      )}
    </div>
  )
}
