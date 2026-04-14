// Smart input detection: URL vs AI query

export type InputType = 'url' | 'query'

const URL_PATTERNS = [
  /^https?:\/\//i,                    // http:// or https://
  /^[a-z0-9-]+\.[a-z]{2,}/i,          // domain.com
  /^www\./i,                          // www.something
  /^localhost(:\d+)?/i,               // localhost
  /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/  // IP address
]

const COMMON_DOMAINS = [
  'com', 'org', 'net', 'edu', 'gov', 'io', 'co', 'ai', 'dev', 'app',
  'uk', 'de', 'fr', 'jp', 'cn', 'in', 'au', 'ca', 'br', 'ru'
]

export function detectInputType(input: string): InputType {
  const trimmed = input.trim().toLowerCase()
  
  // Empty input
  if (!trimmed) return 'query'
  
  // Explicit URL patterns
  if (URL_PATTERNS.some(pattern => pattern.test(trimmed))) {
    return 'url'
  }
  
  // Check for domain-like structure (word.tld)
  const parts = trimmed.split('.')
  if (parts.length >= 2) {
    const tld = parts[parts.length - 1].split('/')[0].split(':')[0]
    if (COMMON_DOMAINS.includes(tld)) {
      return 'url'
    }
  }
  
  // Single word without spaces - could be domain or query
  // If it has no spaces and looks like a domain, treat as URL
  if (!trimmed.includes(' ')) {
    // Check if it's a known site pattern
    if (
      trimmed.includes('.') ||
      trimmed === 'localhost' ||
      /^[a-z0-9-]+$/.test(trimmed.split('.')[0])
    ) {
      // Could be URL, but let's be smart about it
      // If it's a single word with no dots, it's probably a search
      if (!trimmed.includes('.')) {
        return 'query'
      }
      return 'url'
    }
  }
  
  // Everything else is a query
  return 'query'
}

export function normalizeUrl(input: string): string {
  let url = input.trim()
  
  // Add protocol if missing
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url
  }
  
  return url
}

// Examples:
// "google.com" -> url
// "youtube.com" -> url
// "best laptops 2026" -> query
// "how to code" -> query
// "github.com/user/repo" -> url
// "localhost:3000" -> url
// "192.168.1.1" -> url
// "what is AI" -> query
