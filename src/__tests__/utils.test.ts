import { describe, expect, it } from 'vitest'
import { validateEmail } from '../utils/emailValidator'
import { getErrorMessage } from '../utils/errorMessage'

describe('validateEmail', () => {
  it.each(['an@gmail.com', ' An.Nguyen@UIT.edu.vn ', 'latest@gmail.com', 'sysadmin@company.vn'])('accepts %s', (email) => {
    expect(validateEmail(email)).toEqual({ isValid: true })
  })

  it.each([
    ['', 'email_required'],
    ['an', 'email_invalid_format'],
    ['an@gmail', 'email_invalid_format'],
    ['an@@gmail.com', 'email_invalid_format'],
    ['an..b@gmail.com', 'email_invalid_format'],
    ['an@gmail.c', 'email_invalid_format'],
    [`${'a'.repeat(250)}@gmail.com`, 'email_too_long'],
    ['test@gmail.com', 'email_spam_pattern'],
    ['admin@company.vn', 'email_spam_pattern'],
    ['an@yopmail.com', 'email_disposable_domain'],
  ])('rejects "%s" with %s', (email, error) => {
    expect(validateEmail(email)).toEqual({ isValid: false, error })
  })
})

describe('getErrorMessage', () => {
  it('reads errors and plain objects', () => {
    expect(getErrorMessage(new Error('Failed'), 'Fallback')).toBe('Failed')
    expect(getErrorMessage({ message: 'Denied' }, 'Fallback')).toBe('Denied')
  })

  it.each([null, undefined, 'text', {}, { message: '' }, { message: 42 }])('uses the fallback for %o', (error) => {
    expect(getErrorMessage(error, 'Fallback')).toBe('Fallback')
  })
})
