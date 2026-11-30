export type VoiceCommand =
  | { type: 'credit'; customer: string; amount: number }
  | { type: 'payment'; customer: string; amount: number }
  | { type: 'balance'; customer: string }
  | { type: 'promise'; customer: string; amount: number; date: string }
  | {
      type: 'newCustomer'
      customer: string
      openingBalance: number
    }
  | { type: 'unknown'; transcript: string }

type SpeechRecognitionResultItem = {
  transcript: string
}

type SpeechRecognitionResult = ArrayLike<SpeechRecognitionResultItem> & {
  isFinal: boolean
}

type SpeechRecognitionEvent = {
  results: ArrayLike<SpeechRecognitionResult>
}

type SpeechRecognitionInstance = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onstart: (() => void) | null
  onresult: ((event: SpeechRecognitionEvent) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
}

export function createRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition

  if (!SpeechRecognition) {
    throw new Error(
      'Speech recognition is not supported. Please use Chrome or Edge.'
    )
  }

  const recognition = new SpeechRecognition()

  recognition.lang = 'hi-IN'
  recognition.interimResults = true
  recognition.continuous = false

  return recognition
}

export function speak(text: string) {
  if (!('speechSynthesis' in window)) return

  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)

  utterance.lang = 'hi-IN'
  utterance.rate = 0.95
  utterance.pitch = 1

  window.speechSynthesis.speak(utterance)
}

function normalizeDigits(text: string) {
  const hindiDigits = '०१२३४५६७८९'

  return text.replace(/[०-९]/g, (digit) =>
    String(hindiDigits.indexOf(digit))
  )
}

function transliterateHindi(text: string): string {
  const input = normalizeDigits(text)

  const consonants: Record<string, string> = {
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh',
    'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh',
    'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b',
    'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r',
    'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh',
    'स': 's', 'ह': 'h', 'ड़': 'd', 'ढ़': 'dh',
  }

  const vowels: Record<string, string> = {
    'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i',
    'उ': 'u', 'ऊ': 'u', 'ऋ': 'ri', 'ए': 'e',
    'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
  }

  const matras: Record<string, string> = {
    'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u',
    'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai',
    'ो': 'o', 'ौ': 'au',
  }

  let result = ''

  for (let i = 0; i < input.length; i++) {
    const char = input[i]

    if (consonants[char]) {
      result += consonants[char]

      const next = input[i + 1]

      if (next && matras[next]) {
        result += matras[next]
        i++
      } else if (next === '्') {
        i++
      } else {
        result += 'a'
      }
    } else if (vowels[char]) {
      result += vowels[char]
    } else if (char === 'ं' || char === 'ँ') {
      result += 'n'
    } else if (char === 'ः') {
      result += 'h'
    } else if (char === '्') {
      // Skip virama
    } else {
      result += char
    }
  }

  return result.replace(/a\b/g, '')
}

function normalizeText(text: string) {
  return normalizeDigits(text)
    .toLowerCase()
    .replace(/[।,.!?]/g, ' ')
    .replace(/[₹]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeForMatching(text: string) {
  const normalized = normalizeText(text)
  const romanized = transliterateHindi(normalized)

  return `${normalized} ${romanized}`
}

function extractAmount(text: string): number {
  const normalized = normalizeDigits(text)

  const match = normalized.match(
    /(?:₹|rs\.?|rupees?|rupaye?|रुपये?|रुपया)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)/
  )

  if (!match) return 0

  return Number(match[1].replace(/,/g, ''))
}

function extractCustomer(
  text: string,
  knownCustomers: string[]
): string {
  const normalizedTranscript = normalizeText(text)
  const romanizedTranscript = transliterateHindi(text).toLowerCase()

  for (const name of knownCustomers) {
    const normalizedName = normalizeText(name)
    const romanizedName = transliterateHindi(name).toLowerCase()

    const firstName = normalizedName.split(' ')[0]
    const romanizedFirstName = transliterateHindi(firstName).toLowerCase()

    const variants = [
      normalizedName,
      romanizedName,
      firstName,
      romanizedFirstName,
    ].filter((variant) => variant.length > 2)

    const matched = variants.some(
      (variant) =>
        normalizedTranscript.includes(variant) ||
        romanizedTranscript.includes(variant)
    )

    if (matched) {
      return name
    }
  }

  return ''
}



export function parseVoiceCommand(
  transcript: string,
  knownCustomers: string[] = []
): VoiceCommand {
  const text = normalizeText(transcript)
  const matchingText = normalizeForMatching(transcript)
  const amount = extractAmount(text)

  // New customer / new khata
  
  
  // New customer / new khata
  const newCustomerTrigger =
    /(?:naya\s+khata|khata\s+banao|new\s+customer|add\s+customer|नया\s+खाता|खाता\s+बनाओ|नया\s+ग्राहक|ग्राहक\s+जोड़ो)/i

  if (newCustomerTrigger.test(matchingText)) {
    const openingBalance = extractAmount(transcript)

    
      
const customerName = normalizeDigits(transcript)
.toLowerCase()
.replace(
  /(?:naya\s+khata(?:\s+banao|\s+kholo)?|khata\s+banao|new\s+customer|add\s+customer|नया\s+खाता(?:\s+बनाओ|\s+बनाएं|\s+खोलो)?|खाता\s+बनाओ|नया\s+ग्राहक|ग्राहक\s+जोड़ो)/gi,
  ' '
)
.replace(
  /(?:के\s+नाम\s+से|के\s+लिए|का\s+नाम|नाम\s+से|बनाओ|बनाएं|खोलो|खोलना\s+है|customer|name|naam|opening\s+balance|पुराना\s+उधार|उधार|रुपये?|रुपया|rs\.?|rupees?)/gi,
  ' '
)
.replace(/\d+(?:,\d{3})*(?:\.\d+)?/g, ' ')
.replace(/[।,.!?]/g, ' ')
.replace(/\s+/g, ' ')
.trim()


    if (customerName) {
      return {
        type: 'newCustomer',
        customer: customerName,
        openingBalance,
      }
    }

    return {
      type: 'unknown',
      transcript,
    }
  }



  const customer = extractCustomer(transcript, knownCustomers)

  if (!customer) {
    return {
      type: 'unknown',
      transcript,
    }
  }

  // Balance query
  if (
    /balance|kitna udhaar|kitne paise|baaki|batao|बताओ|बकाया|बाकी|बैलेंस|हिसाब/.test(
      matchingText
    )
  ) {
    return {
      type: 'balance',
      customer,
    }
  }

  // Payment promise
  if (
    /promise|kal de|kal.*dunga|payment.*kal|वाद|वादा|कल.*देगा|कल.*दूँगा|कल.*दूंगा/.test(
      matchingText
    )
  ) {
    return {
      type: 'promise',
      customer,
      amount,
      date: 'Tomorrow',
    }
  }

  // Payment received
  if (
    /payment|paid|received|de diye|diye|diya|jama|wapas|mil gaye|भुगतान|जमा|मिल गए|दे दिए|दिए|दिया|वापस|पैसे मिले|ने.*दिए|ने.*दिया/.test(
      matchingText
    )
  ) {
    if (amount <= 0) {
      return {
        type: 'unknown',
        transcript,
      }
    }

    return {
      type: 'payment',
      customer,
      amount,
    }
  }

  // New credit / udhaar
  if (
    /udhaar|credit|add|lena|liye|likh|उधार|लिख लो|लिख दो|लिखना|का उधार|का हिसाब/.test(
      matchingText
    )
  ) {
    if (amount <= 0) {
      return {
        type: 'unknown',
        transcript,
      }
    }

    return {
      type: 'credit',
      customer,
      amount,
    }
  }

  return {
    type: 'unknown',
    transcript,
  }
}