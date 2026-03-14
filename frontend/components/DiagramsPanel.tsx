'use client'

import { useState } from 'react'
import MermaidRenderer from './MermaidRenderer'

interface Diagram {
  title: string
  type: string
  purpose: string
  mermaid: string
  caption: string
}

interface DiagramsPanelProps {
  diagrams: Diagram[]
  articleId: string
  onUpdate?: (diagrams: Diagram[]) => void
}

export default function DiagramsPanel({ diagrams, articleId, onUpdate }: DiagramsPanelProps) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editingCode, setEditingCode] = useState<string>('')

  const handleEditStart = (index: number) => {
    setEditingIndex(index)
    setEditingCode(diagrams[index].mermaid)
  }

  const handleEditSave = (index: number) => {
    const updated = [...diagrams]
    updated[index].mermaid = editingCode
    onUpdate?.(updated)
    setEditingIndex(null)
  }

  const handleDelete = (index: number) => {
    const updated = diagrams.filter((_, i) => i !== index)
    onUpdate?.(updated)
  }

  if (diagrams.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800">
        <p className="font-medium">No diagrams yet</p>
        <p className="text-sm mt-1">Diagrams will be suggested after you generate the article draft.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">📊 Article Diagrams</h3>
        <p className="text-sm text-blue-800">
          Edit diagram code directly or add new diagrams. All changes are interactive.
        </p>
      </div>

      {diagrams.map((diagram, index) => (
        <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
          {/* Diagram Header */}
          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">{diagram.title}</h4>
                <p className="text-xs text-gray-600 mt-1">
                  {diagram.type.replace(/_/g, ' ').toUpperCase()}
                </p>
                <p className="text-sm text-gray-700 mt-2 italic">{diagram.purpose}</p>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => {
                    if (editingIndex === index) {
                      handleEditSave(index)
                    } else {
                      handleEditStart(index)
                    }
                  }}
                  className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                >
                  {editingIndex === index ? 'Save' : 'Edit'}
                </button>
                <button
                  onClick={() => handleDelete(index)}
                  className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>

          {/* Edit Mode */}
          {editingIndex === index ? (
            <div className="p-4">
              <label className="text-sm font-semibold text-gray-900 block mb-2">
                Mermaid Code
              </label>
              <textarea
                value={editingCode}
                onChange={(e) => setEditingCode(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={12}
              />
              <p className="text-xs text-gray-600 mt-2">
                Edit the Mermaid diagram code directly
              </p>
            </div>
          ) : (
            <div className="p-4">
              <MermaidRenderer code={diagram.mermaid} title="" />
              <p className="text-sm text-gray-700 mt-3 italic">
                <strong>Caption:</strong> {diagram.caption}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
