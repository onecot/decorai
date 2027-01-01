/**
 * Email validation utility for preventing spam and invalid submissions.
 * Checks for proper email format and common spam patterns.
 */

// RFC 5322 simplified regex - covers most valid email formats
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Common spam/test domains and patterns
const SPAM_PATTERNS = [
  /^test@/i,
  /spam/i,
  /^admin@/i,
  /^root@/i,
  /^noreply@/i,
  /mailinator/i,
  /tempmail/i,
  /guerrillamail/i,
  /10minutemail/i,
]

// Disposable email domains
const DISPOSABLE_DOMAINS = [
  'mailinator.com',
  'tempmail.com',
  'throwaway.email',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'maildrop.cc',
  'spam4.me',
]

/**
 * Validates email format and checks for spam patterns
 * @param email - Email address to validate
 * @returns Object with isValid flag and error message if invalid
 */
export const validateEmail = (email: string): { isValid: boolean; error?: string } => {
  const trimmedEmail = email.trim().toLowerCase()

  // Check if email is empty
  if (!trimmedEmail) {
    return { isValid: false, error: 'email_required' }
  }

  // Check basic format
  if (!EMAIL_REGEX.test(trimmedEmail)) {
    return { isValid: false, error: 'email_invalid_format' }
  }

  // Check length (RFC 5321)
  if (trimmedEmail.length > 254) {
    return { isValid: false, error: 'email_too_long' }
  }

  // Check for spam patterns
  for (const pattern of SPAM_PATTERNS) {
    if (pattern.test(trimmedEmail)) {
      return { isValid: false, error: 'email_spam_pattern' }
    }
  }

  // Check for disposable email domains
  const domain = trimmedEmail.split('@')[1]
  if (DISPOSABLE_DOMAINS.includes(domain)) {
    return { isValid: false, error: 'email_disposable_domain' }
  }

  // Check for multiple @ symbols
  if ((trimmedEmail.match(/@/g) || []).length !== 1) {
    return { isValid: false, error: 'email_invalid_format' }
  }

  // Check for spaces
  if (trimmedEmail.includes(' ')) {
    return { isValid: false, error: 'email_invalid_format' }
  }

  // Check for consecutive dots
  if (trimmedEmail.includes('..')) {
    return { isValid: false, error: 'email_invalid_format' }
  }

  // Check if domain has at least one dot
  const domainPart = trimmedEmail.split('@')[1]
  if (!domainPart || !domainPart.includes('.')) {
    return { isValid: false, error: 'email_invalid_format' }
  }

  // Check for valid TLD (at least 2 characters after the last dot)
  const tld = domainPart.split('.').pop()
  if (!tld || tld.length < 2) {
    return { isValid: false, error: 'email_invalid_format' }
  }

  return { isValid: true }
}

/**
 * Quick check if email looks valid (no detailed error)
 * @param email - Email address to check
 * @returns Boolean indicating if email is valid
 */
export const isValidEmail = (email: string): boolean => {
  const result = validateEmail(email)
  return result.isValid
}
