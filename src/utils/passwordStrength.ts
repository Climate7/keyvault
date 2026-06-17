/**
 * Password strength estimator.
 * Returns a score 0-4 and a label.
 *
 * 0 = very weak
 * 1 = weak
 * 2 = fair
 * 3 = strong
 * 4 = very strong
 */

// Common weak passwords to penalize.
const COMMON_PASSWORDS = new Set([
  "password", "123456", "12345678", "123456789", "qwerty", "abc123",
  "monkey", "letmein", "dragon", "111111", "baseball", "iloveyou",
  "trustno1", "sunshine", "master", "welcome", "shadow", "ashley",
  "football", "jesus", "michael", "ninja", "mustang", "password1",
]);

// Repeating patterns (keyboard rows, sequences).
const SEQUENCES = [
  "qwertyuiop", "asdfghjkl", "zxcvbnm",
  "1234567890", "abcdefghijklmnopqrstuvwxyz",
];

function scoreLength(pw: string): number {
  const len = pw.length;
  if (len < 6) return 0;
  if (len < 8) return 1;
  if (len < 12) return 2;
  if (len < 16) return 3;
  return 4;
}

function scoreVariety(pw: string): number {
  let score = 0;
  if (/[a-z]/.test(pw)) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^a-zA-Z0-9]/.test(pw)) score++;
  return score;
}

function hasSequences(pw: string): boolean {
  const lower = pw.toLowerCase();
  for (const seq of SEQUENCES) {
    for (let i = 0; i < seq.length - 2; i++) {
      const chunk = seq.slice(i, i + 3);
      if (lower.includes(chunk)) return true;
    }
  }
  return false;
}

function hasRepeats(pw: string): boolean {
  return /(.)\1{2,}/.test(pw);
}

export interface StrengthResult {
  score: number; // 0-4
  label: string;
  color: string;
}

function getLabel(score: number): StrengthResult {
  switch (score) {
    case 0: return { score: 0, label: "非常弱", color: "#ef4444" };
    case 1: return { score: 1, label: "弱", color: "#f97316" };
    case 2: return { score: 2, label: "一般", color: "#eab308" };
    case 3: return { score: 3, label: "强", color: "#22c55e" };
    case 4: return { score: 4, label: "非常强", color: "#16a34a" };
    default: return { score: 0, label: "非常弱", color: "#ef4444" };
  }
}

export function estimateStrength(password: string): StrengthResult {
  if (!password) return { score: 0, label: "", color: "#d4d4d0" };

  const lower = password.toLowerCase();

  // Immediate fail for common passwords.
  if (COMMON_PASSWORDS.has(lower)) return getLabel(0);

  let score = 0;

  // Length factor (weight: 40%).
  const lenScore = scoreLength(password);
  score += lenScore * 1.0;

  // Variety factor (weight: 30%).
  const varScore = scoreVariety(password);
  score += varScore * 0.75;

  // Penalty for sequences.
  if (hasSequences(password)) score -= 1.0;
  if (hasRepeats(password)) score -= 0.5;

  // Penalty for too few unique chars.
  const unique = new Set(password).size;
  if (unique < 4) score -= 1.0;

  // Clamp.
  const finalScore = Math.max(0, Math.min(4, Math.round(score)));

  return getLabel(finalScore);
}
