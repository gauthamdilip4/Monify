import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluatePasswordStrength,
  extractFirebaseErrorCode,
  isValidCategoryName,
  isValidEmail,
  mapFirebaseAuthError,
  sanitizeString,
} from './validation';

test('isValidEmail validates standard email addresses and rejects malformed ones', () => {
  assert.equal(isValidEmail('alex@monify.app'), true);
  assert.equal(isValidEmail('  alex.dev+1@example.co.in '), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('missing@domain'), false);
  assert.equal(isValidEmail(''), false);
});

test('evaluatePasswordStrength scores weak, fair, good, and strong passwords', () => {
  assert.equal(evaluatePasswordStrength('abc').label, 'Weak');
  assert.equal(evaluatePasswordStrength('password1').label, 'Fair');
  assert.equal(evaluatePasswordStrength('Password1').label, 'Good');
  const strong = evaluatePasswordStrength('Str0ng!Pass');
  assert.equal(strong.score, 4);
  assert.equal(strong.label, 'Strong');
  assert.equal(strong.checks.minLength, true);
  assert.equal(strong.checks.hasMixedCase, true);
  assert.equal(strong.checks.hasNumber, true);
  assert.equal(strong.checks.hasSpecial, true);
});

test('mapFirebaseAuthError returns clear human messages for common Firebase error codes', () => {
  assert.match(mapFirebaseAuthError('auth/email-already-in-use'), /already exists/i);
  assert.match(mapFirebaseAuthError('auth/invalid-credential'), /invalid email or password/i);
  assert.match(mapFirebaseAuthError('auth/operation-not-allowed'), /firebase console/i);
  assert.match(mapFirebaseAuthError('PASSWORD_LOGIN_DISABLED'), /firebase console/i);
  assert.match(mapFirebaseAuthError('auth/popup-blocked'), /popup/i);
});

test('extractFirebaseErrorCode extracts .code or falls back cleanly to .message', () => {
  assert.equal(extractFirebaseErrorCode({ code: 'auth/operation-not-allowed', message: 'err' }), 'auth/operation-not-allowed');
  assert.equal(extractFirebaseErrorCode(new Error('PASSWORD_LOGIN_DISABLED')), 'PASSWORD_LOGIN_DISABLED');
});

test('isValidCategoryName validates safe category names up to 40 chars', () => {
  assert.equal(isValidCategoryName('Subscriptions'), true);
  assert.equal(isValidCategoryName('Health & Fitness'), true);
  assert.equal(isValidCategoryName('   '), false);
  assert.equal(isValidCategoryName('Bad<Script>'), false);
  assert.equal(isValidCategoryName('A'.repeat(41)), false);
});

test('sanitizeString trims and enforces maxLength bounds', () => {
  assert.equal(sanitizeString('  Coffee Shop  ', 80), 'Coffee Shop');
  assert.equal(sanitizeString('abcdef', 4), 'abcd');
});
