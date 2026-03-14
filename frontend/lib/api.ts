/**
 * API client for communicating with the FastAPI backend.
 */

import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Health check endpoint
 */
export async function checkHealth() {
  try {
    const response = await apiClient.get('/api/health')
    return response.data
  } catch (error) {
    console.error('Health check failed:', error)
    throw error
  }
}

/**
 * Create a new article
 */
export async function createArticle(data: {
  title: string
  topic: string
  audience: string
  style: string
  depth: string
  user_notes?: string
}) {
  try {
    const response = await apiClient.post('/api/articles/', data)
    return response.data
  } catch (error) {
    console.error('Failed to create article:', error)
    throw error
  }
}

/**
 * Get an article by ID
 */
export async function getArticle(articleId: string) {
  try {
    const response = await apiClient.get(`/api/articles/${articleId}`)
    return response.data
  } catch (error) {
    console.error('Failed to get article:', error)
    throw error
  }
}

/**
 * Analyze a topic
 */
export async function analyzeTopic(articleId: string) {
  try {
    const response = await apiClient.post(`/api/articles/${articleId}/analyze`)
    return response.data
  } catch (error) {
    console.error('Failed to analyze topic:', error)
    throw error
  }
}

/**
 * Generate outline for an article
 */
export async function generateOutline(articleId: string) {
  try {
    const response = await apiClient.post(`/api/articles/${articleId}/outline`)
    return response.data
  } catch (error) {
    console.error('Failed to generate outline:', error)
    throw error
  }
}

/**
 * Generate draft with streaming
 */
export async function generateDraft(articleId: string, onChunk: (chunk: any) => void) {
  const url = `${API_URL}/api/articles/${articleId}/draft`
  console.log('generateDraft: Opening EventSource to', url)
  try {
    const eventSource = new EventSource(url)

    return new Promise((resolve, reject) => {
      eventSource.onopen = () => {
        console.log('EventSource connected successfully')
      }

      eventSource.onmessage = (event) => {
        console.log('Received message:', event.data.substring(0, 100))
        try {
          const data = JSON.parse(event.data)

          // Check for errors in the stream
          if (data.type === 'error') {
            console.error('Stream error:', data.error)
            onChunk(data)
            eventSource.close()
            reject(new Error(data.error))
            return
          }

          onChunk(data)

          if (data.type === 'draft_complete') {
            console.log('Draft complete, closing EventSource')
            eventSource.close()
            resolve(data)
          }
        } catch (error) {
          console.error('Error parsing draft chunk:', error, 'Raw data:', event.data)
          onChunk({
            type: 'error',
            error: `Failed to parse response: ${error instanceof Error ? error.message : String(error)}`
          })
          eventSource.close()
          reject(error)
        }
      }

      eventSource.onerror = (error) => {
        console.error('EventSource connection error:', error)
        eventSource.close()
        reject(new Error(`Connection failed: ${error instanceof Event ? error.type : String(error)}`))
      }
    })
  } catch (error) {
    console.error('Failed to generate draft:', error)
    throw error
  }
}

/**
 * Regenerate a specific section
 */
export async function regenerateSection(articleId: string, sectionId: string) {
  try {
    const response = await apiClient.post(
      `/api/articles/${articleId}/sections/${sectionId}/regenerate`
    )
    return response.data
  } catch (error) {
    console.error('Failed to regenerate section:', error)
    throw error
  }
}

/**
 * Publish an article
 */
export async function publishArticle(articleId: string, platform: string = 'manual') {
  try {
    const response = await apiClient.post(`/api/articles/${articleId}/publish`, {
      article_id: articleId,
      platform,
      approved: true,
    })
    return response.data
  } catch (error) {
    console.error('Failed to publish article:', error)
    throw error
  }
}
