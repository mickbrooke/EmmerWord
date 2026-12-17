import { WordValidationResult } from "../types.ts";
import { EMMERDALE_WORDS, EMMERDALE_WORD_DEFINITIONS } from "./emmerdaleWords.ts";

// Emmerdale words classified by length
export const FOUR_LETTER_WORDS: string[] = EMMERDALE_WORDS.filter(w => w.length === 4);
export const FIVE_LETTER_WORDS: string[] = EMMERDALE_WORDS.filter(w => w.length === 5);
export const SIX_LETTER_WORDS: string[] = EMMERDALE_WORDS.filter(w => w.length === 6);
export const SEVEN_LETTER_WORDS: string[] = EMMERDALE_WORDS.filter(w => w.length === 7);
export const EIGHT_PLUS_LETTER_WORDS: string[] = EMMERDALE_WORDS.filter(w => w.length >= 8);

export const WORD_DEFINITIONS: Record<string, string> = EMMERDALE_WORD_DEFINITIONS;

// Dictionary strictly restricted to Emmerdale / Emmerdale Farm (1972–present)
export const ALL_DICTIONARY_WORDS: string[] = [...EMMERDALE_WORDS];

// Fast lookup Set of all valid Emmerdale words (3 to 16 letters)
export const VALID_WORDS_SET = new Set<string>(ALL_DICTIONARY_WORDS);

export const DICTIONARY_WORD_COUNT: number = VALID_WORDS_SET.size;

// Precomputed Prefix Set to allow search pruning in O(1) time
export const PREFIX_SET = new Set<string>();
for (const word of VALID_WORDS_SET) {
  for (let i = 1; i <= word.length; i++) {
    PREFIX_SET.add(word.slice(0, i));
  }
}

/**
 * Check if any valid Emmerdale word begins with the given prefix
 */
export function hasWordWithPrefix(prefix: string): boolean {
  if (!prefix) return true;
  return PREFIX_SET.has(prefix.toUpperCase());
}

/**
 * Check if a word is in the Emmerdale dictionary (3 to 16 letters)
 */
export function isValidWord(word: string): boolean {
  if (!word || word.length < 3 || word.length > 16) return false;
  return VALID_WORDS_SET.has(word.toUpperCase());
}

/**
 * Retrieve Emmerdale trivia definition if available
 */
export function getWordDefinition(word: string): string | undefined {
  return WORD_DEFINITIONS[word.toUpperCase()];
}

/**
 * Word Validation Feature
 * Strictly validates against the Emmerdale / Emmerdale Farm full-history dictionary
 */
export function validateWordSubmission(
  word: string,
  alreadyFoundWords: Set<string>
): WordValidationResult {
  const upper = (word || "").toUpperCase().trim();

  // Length check: words can be between 3 and 16 characters long
  if (upper.length < 3 || upper.length > 16) {
    return {
      isValid: false,
      word: upper,
      status: "INVALID_LENGTH",
      message: upper.length < 3
        ? `"${upper}" has only ${upper.length} letters. Words must be at least 3 letters.`
        : `"${upper}" has ${upper.length} letters. Words cannot exceed 16 letters.`,
    };
  }

  // Already found check
  if (alreadyFoundWords.has(upper)) {
    return {
      isValid: false,
      word: upper,
      status: "ALREADY_FOUND",
      message: `"${upper}" is already in your word list!`,
      definition: getWordDefinition(upper),
    };
  }

  // Strict Emmerdale-only word validation
  if (!VALID_WORDS_SET.has(upper)) {
    return {
      isValid: false,
      word: upper,
      status: "NOT_IN_DICTIONARY",
      message: `"${upper}" is not in the Emmerdale dictionary.`,
    };
  }

  return {
    isValid: true,
    word: upper,
    status: "VALID",
    message: `Valid Emmerdale word! "${upper}" added to your list.`,
    definition: getWordDefinition(upper),
  };
}
