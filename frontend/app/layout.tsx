import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Technical Write-up Assistant',
  description: 'Generate architect-level technical articles with AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-white">
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-4 py-4">
              <h1 className="text-2xl font-bold text-gray-900">Technical Write-up Assistant</h1>
              <p className="text-sm text-gray-600 mt-1">Generate architect-level technical articles for Medium</p>
            </div>
          </header>
          <main className="flex-1">
            {children}
          </main>
          <footer className="border-t border-gray-200 bg-gray-50 py-4 mt-8">
            <div className="max-w-6xl mx-auto px-4 text-center text-sm text-gray-600">
              <p>© 2024 Technical Write-up Assistant. Local-first AI-powered article generation.</p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
