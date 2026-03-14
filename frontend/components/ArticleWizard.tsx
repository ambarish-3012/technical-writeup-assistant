'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createArticle } from '@/lib/api'

export default function ArticleWizard() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    title: '',
    topic: '',
    audience: 'advanced' as const,
    style: 'deep_dive' as const,
    depth: 'comprehensive' as const,
    user_notes: '',
  })

  const topics = [
    'Microservices Architecture',
    'Distributed Systems',
    'System Design',
    'Cloud Architecture (AWS)',
    'Security & Authentication',
    'Java Spring Framework',
    'Generative AI & LLMs',
    'AI Agents & Agentic Frameworks',
    'Design Patterns',
    'Event-Driven Architecture',
    'API Design',
    'Database Optimization',
  ]

  const audiences = [
    { value: 'beginner', label: 'Beginner (Starting their career)' },
    { value: 'intermediate', label: 'Intermediate (Few years experience)' },
    { value: 'advanced', label: 'Advanced (5+ years experience)' },
    { value: 'expert', label: 'Expert (15+ years experience)' },
  ]

  const styles = [
    { value: 'tutorial', label: 'Tutorial (Step-by-step how-to)' },
    { value: 'deep_dive', label: 'Deep Dive (In-depth exploration)' },
    { value: 'architectural', label: 'Architectural (System design focus)' },
    { value: 'opinion', label: 'Opinion (Perspective & insights)' },
    { value: 'comparative', label: 'Comparative (Compare approaches)' },
  ]

  const depths = [
    { value: 'brief', label: 'Brief (Quick read, ~1000 words)' },
    { value: 'medium', label: 'Medium (~2000 words)' },
    { value: 'comprehensive', label: 'Comprehensive (Deep dive, 3000+ words)' },
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await createArticle(formData)
      router.push(`/article/${response.id}/outline`)
    } catch (err: any) {
      setError(err.message || 'Failed to create article')
      setLoading(false)
    }
  }

  const isFilled = formData.title && formData.topic

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-900 mb-2">
          Article Title *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          placeholder="e.g., Why Many Microservices Architectures Fail"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <p className="text-xs text-gray-600 mt-1">
          Make it specific and technical. Avoid generic titles.
        </p>
      </div>

      {/* Topic */}
      <div>
        <label htmlFor="topic" className="block text-sm font-medium text-gray-900 mb-2">
          Topic *
        </label>
        <select
          id="topic"
          name="topic"
          value={formData.topic}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        >
          <option value="">Select a topic...</option>
          {topics.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <p className="text-xs text-gray-600 mt-1">
          Choose a domain you want to write about
        </p>
      </div>

      {/* Audience */}
      <div>
        <label htmlFor="audience" className="block text-sm font-medium text-gray-900 mb-2">
          Target Audience
        </label>
        <select
          id="audience"
          name="audience"
          value={formData.audience}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {audiences.map(a => (
            <option key={a.value} value={a.value}>{a.label}</option>
          ))}
        </select>
        <p className="text-xs text-gray-600 mt-1">
          Affects depth and explanation level
        </p>
      </div>

      {/* Style */}
      <div>
        <label htmlFor="style" className="block text-sm font-medium text-gray-900 mb-2">
          Article Style
        </label>
        <select
          id="style"
          name="style"
          value={formData.style}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {styles.map(s => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <p className="text-xs text-gray-600 mt-1">
          How you want to approach the topic
        </p>
      </div>

      {/* Depth */}
      <div>
        <label htmlFor="depth" className="block text-sm font-medium text-gray-900 mb-2">
          Article Depth
        </label>
        <select
          id="depth"
          name="depth"
          value={formData.depth}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {depths.map(d => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
        <p className="text-xs text-gray-600 mt-1">
          Determines article length and detail level
        </p>
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="user_notes" className="block text-sm font-medium text-gray-900 mb-2">
          Additional Notes (Optional)
        </label>
        <textarea
          id="user_notes"
          name="user_notes"
          value={formData.user_notes}
          onChange={handleInputChange}
          placeholder="Any specific angles, examples, or points you want to emphasize..."
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-xs text-gray-600 mt-1">
          Provide context to help shape the article
        </p>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={!isFilled || loading}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
      >
        {loading ? 'Creating Article...' : 'Create Article & Generate Outline'}
      </button>

      <p className="text-center text-xs text-gray-600">
        Next: Review and refine the AI-generated outline
      </p>
    </form>
  )
}
