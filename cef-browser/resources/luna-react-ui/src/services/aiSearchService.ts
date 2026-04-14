// Luna Space AI Service — Mistral primary, Gemini upgrade when available
import { settingsStore } from './settingsStore'

const TAVILY_KEY = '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'
const TAVILY_URL = 'https://api.tavily.com/search'
const MISTRAL_KEY = '8zgORcFIhTLjue4G26oe2Fy3KPahEbtg'
const MISTRAL_URL = 'https://api.mistral.ai/v1/chat/completions'
const GEMINI_KEY = 'AIzaSyCZKUUNyGmoeXElCpE2cOM0cSb3dzvFCJE'
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent'

const getTavilyKey = () => settingsStore.get().tavilyKey || TAVILY_KEY
const getGeminiKey = () => settingsStore.get().geminiKey || GEMINI_KEY

export interface SearchResult {
  title: string; url: string; content: string; snippet: string
  score: number; domain?: string; favicon?: string; published_date?: string
}

export interface AISearchResponse {
  answer: string; results: SearchResult[]; query: string
  images?: string[]; response_time: number; mode: 'identity'|'direct'|'search'
}

const IDENTITY_PATTERNS = [/what (can|do) you do/i,/who are you/i,/what are you/i,/tell me about yourself/i,/your (capabilities|features|abilities)/i,/what is luna/i,/luna space/i,/how (do|can) you help/i,/what('s| is) your (name|purpose)/i,/introduce yourself/i]
const DIRECT_PATTERNS = [/^(hi|hello|hey|sup|yo)\b/i,/^(thanks|thank you|thx)\b/i,/^(ok|okay|sure|got it|cool)\b/i,/write (a |an )?(poem|joke|story|haiku)/i,/translate .{0,60} to /i,/^\d+\s*[\+\-\*\/]\s*\d+$/]

function classifyIntent(q: string): 'identity'|'direct'|'search' {
  if (IDENTITY_PATTERNS.some(p => p.test(q))) return 'identity'
  if (DIRECT_PATTERNS.some(p => p.test(q))) return 'direct'
  if (q.split(' ').length === 1 && !/\b(news|price|weather|stock|latest|today|current)\b/i.test(q)) return 'direct'
  return 'search'
}

const LUNA_IDENTITY = `You are Luna, an intelligent AI browser built into Luna Space. Powered by Mistral AI and Gemini. You can search the web, summarize pages, and control the browser. Be confident and specific. No markdown symbols.`

export class AISearchService {
  private cleanMarkdown(t: string): string {
    return t.replace(/#{1,6}\s+/g,'').replace(/\n{3,}/g,'\n\n').trim()
  }

  private async mistral(system: string, user: string, maxTokens = 3000): Promise<string> {
    const res = await fetch(MISTRAL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${MISTRAL_KEY}` },
      body: JSON.stringify({ model: 'mistral-small-latest', messages: [{ role: 'system', content: system }, { role: 'user', content: user }], temperature: 0.4, max_tokens: maxTokens })
    })
    if (!res.ok) throw new Error(`Mistral ${res.status}`)
    const data = await res.json()
    return this.cleanMarkdown(data.choices[0].message.content.trim())
  }

  private async gemini(prompt: string, system?: string): Promise<string> {
    const body: any = { contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 8192 } }
    if (system) body.systemInstruction = { parts: [{ text: system }] }
    const res = await fetch(`${GEMINI_URL}?key=${getGeminiKey()}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (!res.ok) { const e = await res.text(); throw new Error(`Gemini ${res.status}: ${e.substring(0,100)}`) }
    const data = await res.json()
    return this.cleanMarkdown(data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '')
  }

  private async ai(system: string, user: string): Promise<string> {
    // Mistral first (reliable, no quota issues), Gemini as upgrade
    try {
      return await this.mistral(system, user, 3000)
    } catch (mistralErr: any) {
      console.warn('[Luna] Mistral failed, trying Gemini:', mistralErr.message?.substring(0, 40))
      try {
        return await this.gemini(user, system)
      } catch (geminiErr: any) {
        throw new Error(`Both AI services failed. Mistral: ${mistralErr.message?.substring(0, 40)}`)
      }
    }
  }

  async extractPageContent(url: string): Promise<string> {
    try {
      const res = await fetch('https://api.tavily.com/extract', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: getTavilyKey(), urls: [url] }) })
      if (!res.ok) throw new Error(`Extract ${res.status}`)
      const data = await res.json()
      const r = data.results?.[0]
      return (r?.raw_content || r?.content || '').substring(0, 12000)
    } catch (e) { console.error('[Luna] Extract failed:', e); return '' }
  }

  async summarizePage(url: string, userQuery = 'Summarize this page'): Promise<AISearchResponse> {
    const t = Date.now()
    const content = await this.extractPageContent(url)
    if (!content) return { answer: 'Could not extract page content. The page may require login or block automated access.', results: [], query: userQuery, response_time: Date.now()-t, mode: 'direct' }
    const system = `You are Luna, an AI assistant in Luna Space browser. Read the page content and answer the user's request thoroughly. Aim for 400-600 words. No markdown symbols.`
    const answer = await this.ai(system, `Page URL: ${url}\n\nContent:\n${content}\n\nRequest: ${userQuery}`)
    return { answer, results: [], query: userQuery, response_time: Date.now()-t, mode: 'direct' }
  }

  async search(query: string, _depth = 'basic'): Promise<AISearchResponse> {
    const t = Date.now()
    const intent = classifyIntent(query)
    try {
      if (intent === 'identity') {
        const answer = await this.ai(LUNA_IDENTITY, query)
        return { answer, results: [], query, response_time: Date.now()-t, mode: 'identity' }
      }
      if (intent === 'direct') {
        const answer = await this.ai('You are Luna, an AI assistant in Luna Space browser. Answer clearly and helpfully. No markdown symbols.', query)
        return { answer, results: [], query, response_time: Date.now()-t, mode: 'direct' }
      }
      const { results, images } = await this.tavilySearch(query)
      const answer = await this.generateAnswer(query, results)
      return { answer, results, query, images, response_time: Date.now()-t, mode: 'search' }
    } catch (err) {
      console.error('Luna AI error:', err)
      return { answer: 'Sorry, something went wrong. Please try again.', results: [], query, response_time: Date.now()-t, mode: 'direct' }
    }
  }

  private async tavilySearch(query: string): Promise<{ results: SearchResult[]; images?: string[] }> {
    const cfg = settingsStore.get()
    const res = await fetch(TAVILY_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: getTavilyKey(), query, search_depth: cfg.searchDepth || 'advanced', include_answer: false, include_images: cfg.showImages !== false, max_results: cfg.searchSources || 12, include_raw_content: true }) })
    if (!res.ok) throw new Error(`Tavily ${res.status}`)
    const data = await res.json()
    const results: SearchResult[] = (data.results || []).map((r: any) => {
      let domain = ''; try { domain = new URL(r.url).hostname.replace('www.','') } catch {}
      return { title: r.title||'', url: r.url||'', content: r.raw_content||r.content||'', snippet: (r.content||'').substring(0,250), score: r.score||0, published_date: r.published_date, domain, favicon: domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : undefined }
    })
    return { results, images: data.images || [] }
  }

  private async generateAnswer(query: string, results: SearchResult[]): Promise<string> {
    if (!results.length) return "I couldn't find relevant information. Try rephrasing your question."
    const context = results.slice(0,12).map((r,i) => `[${i+1}] ${r.title} (${r.domain})\n${r.content.substring(0,1500)}`).join('\n\n---\n\n')
    const system = `You are Luna, an AI search assistant. Synthesize the sources into a comprehensive, detailed answer.
- Minimum 600 words, aim for 800
- Use inline citations [1][2][3]
- Use bullet points for lists, **bold** for key terms
- Cover all important angles
- End with Key Takeaways`
    return this.ai(system, `Question: ${query}\n\nSources:\n${context}\n\nWrite a comprehensive answer:`)
  }

  async quickAnswer(query: string): Promise<string> { return (await this.search(query)).answer }
  async deepResearch(query: string): Promise<AISearchResponse> { return this.search(query, 'advanced') }
}

export const aiSearchService = new AISearchService()

