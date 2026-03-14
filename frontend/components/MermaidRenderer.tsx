'use client'

import { useEffect, useRef, useState } from 'react'

interface MermaidRendererProps {
  code: string
  title?: string
  id?: string
}

let mermaidModule: any = null
let mermaidInitialized = false
let renderCounter = 0

export default function MermaidRenderer({ code, title, id = 'diagram' }: MermaidRendererProps) {
  const [svg, setSvg] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function renderDiagram() {
      try {
        // Dynamically import mermaid to avoid SSR issues
        if (!mermaidModule) {
          mermaidModule = (await import('mermaid')).default
        }
        if (!mermaidInitialized) {
          mermaidModule.initialize({
            startOnLoad: false,
            theme: 'default',
            securityLevel: 'loose',
            suppressErrors: true,
          })
          mermaidInitialized = true
        }

        const uniqueId = `mermaid-${id}-${++renderCounter}`
        const { svg: renderedSvg } = await mermaidModule.render(uniqueId, code)
        if (!cancelled) {
          setSvg(renderedSvg)
          setError(null)
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || 'Failed to render diagram')
          setSvg('')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (code?.trim()) {
      renderDiagram()
    } else {
      setLoading(false)
      setError('No diagram code provided')
    }

    return () => { cancelled = true }
  }, [code, id])

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
      {title && <h4 className="font-semibold text-gray-900 mb-3">{title}</h4>}
      {loading ? (
        <div className="flex justify-center py-4">
          <div className="text-gray-400 text-sm">Rendering diagram...</div>
        </div>
      ) : error ? (
        <div className="text-sm">
          <p className="text-amber-600 mb-2">Could not render diagram preview</p>
          <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-48 text-gray-700 whitespace-pre-wrap">
            {code}
          </pre>
        </div>
      ) : (
        <div
          className="flex justify-center overflow-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
    </div>
  )
}
