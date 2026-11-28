export type PasswordStrengthLevel = 'Weak' | 'Fair' | 'Good' | 'Strong';

export interface PasswordStrengthResult {
  score: number; // 0 to 4
  label: PasswordStrengthLevel;
  checks: {
    minLength: boolean;
    hasMixedCase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasMixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(checks).filter(Boolean).length;
  let label: PasswordStrengthLevel = 'Weak';
  if (score === 4) label = 'Strong';
  else if (score === 3) label = 'Good';
  else if (score === 2) label = 'Fair';

  return { score, label, checks };
}

const CATEGORY_REGEX = /^[a-zA-Z0-9 &/_-]+$/;

export function isValidCategoryName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 1 && trimmed.length <= 40 && CATEGORY_REGEX.test(trimmed);
}

export function extractFirebaseErrorCode(err: unknown): string {
  if (err && typeof err === 'object') {
    const maybeCode = (err as { code?: unknown }).code;
    if (typeof maybeCode === 'string' && maybeCode.length > 0) {
      return maybeCode;
    }
    const maybeMessage = (err as { message?: unknown }).message;
    if (typeof maybeMessage === 'string' && maybeMessage.length > 0) {
      return maybeMessage;
    }
  }
  return String(err ?? '');
}

export function mapFirebaseAuthError(codeOrMessage: string): string {
  if (codeOrMessage.includes('auth/email-already-in-use')) {
    return 'An account with this email address already exists. Try signing in instead.';
  }
  if (codeOrMessage.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (
    codeOrMessage.includes('auth/invalid-credential') ||
    codeOrMessage.includes('auth/wrong-password') ||
    codeOrMessage.includes('auth/user-not-found')
  ) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (codeOrMessage.includes('auth/weak-password')) {
    return 'Password is too weak. Use at least 8 characters with letters and numbers.';
  }
  if (codeOrMessage.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment before trying again.';
  }
  if (
    codeOrMessage.includes('auth/operation-not-allowed') ||
    codeOrMessage.includes('auth/configuration-not-found') ||
    codeOrMessage.includes('PASSWORD_LOGIN_DISABLED')
  ) {
    return 'Email/Password sign-in is not yet enabled in the Firebase Console for this project. Enable Authentication -> Sign-in method -> Email/Password in Firebase Console, or sign in with Google.';
  }
  if (codeOrMessage.includes('auth/popup-closed-by-user')) {
    return 'Sign-in popup was closed before completion.';
  }
  if (codeOrMessage.includes('auth/popup-blocked')) {
    return 'Sign-in popup was blocked by your browser. Allow popups and try again.';
  }
  if (codeOrMessage.includes('auth/unauthorized-domain')) {
    return 'This domain is not authorized for Google Sign-In in Firebase Authentication settings.';
  }
  if (codeOrMessage.includes('auth/account-exists-with-different-credential')) {
    return 'An account already exists with this email using a different sign-in method.';
  }
  if (codeOrMessage.includes('auth/user-disabled')) {
    return 'This account has been disabled. Contact support for assistance.';
  }
  if (codeOrMessage.includes('auth/network-request-failed')) {
    return 'Network error while reaching authentication service. Check your connection.';
  }
  return 'Authentication failed. Please try again.';
}

export function sanitizeString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}
