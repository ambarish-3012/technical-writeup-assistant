'use client'

import Link from 'next/link'

export default function Dashboard() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 gap-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-8 border border-blue-100">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Welcome to Technical Write-up Assistant</h2>
          <p className="text-gray-700 mb-4">
            Generate publication-ready technical articles with architect-level insight. Powered by Claude AI.
          </p>
          <Link
            href="/new"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Create New Article
          </Link>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-2">📝 Intelligent Outlines</h3>
            <p className="text-gray-600 text-sm">
              AI-generated outlines tailored to your topic, audience, and style
            </p>
          </div>
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-2">🎯 Section Control</h3>
            <p className="text-gray-600 text-sm">
              Regenerate individual sections without rewriting the entire article
            </p>
          </div>
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-2">📊 Diagrams</h3>
            <p className="text-gray-600 text-sm">
              Automatically suggested Mermaid diagrams with interactive editing
            </p>
          </div>
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-2">📤 Multi-Platform Export</h3>
            <p className="text-gray-600 text-sm">
              Export to Medium-ready Markdown, with repurposing support coming soon
            </p>
          </div>
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-2">✅ Approval-Gated Publishing</h3>
            <p className="text-gray-600 text-sm">
              Manual review and explicit approval before any content is published
            </p>
          </div>
          <div className="border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-2">💾 Draft History</h3>
            <p className="text-gray-600 text-sm">
              Track article versions and restore previous drafts
            </p>
          </div>
        </div>

        {/* Getting Started */}
        <div className="border border-gray-200 rounded-lg p-6 bg-gray-50">
          <h3 className="text-lg font-semibold mb-4">Getting Started</h3>
          <ol className="space-y-2 text-gray-700 list-decimal list-inside">
            <li>Click "Create New Article" to start</li>
            <li>Fill in your topic, title, and preferences</li>
            <li>Review and refine the AI-generated outline</li>
            <li>Let the AI draft your article section by section</li>
            <li>Edit sections individually and regenerate as needed</li>
            <li>Add diagrams and prepare for export</li>
            <li>Export as Markdown or publish directly</li>
          </ol>
        </div>

        {/* Status */}
        <div className="text-center text-gray-600 text-sm">
          <p>MVP Phase 1: Project Scaffolding Complete ✓</p>
        </div>
      </div>
    </div>
  )
}
