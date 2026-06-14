import { z } from 'zod/v3'

export const LanguageSchema = z.enum(['english', 'portuguese', 'spanish'])
export type Language = z.infer<typeof LanguageSchema>

const LANGUAGE_ALIASES: Record<string, Language> = {
    english: 'english',
    inglês: 'english',
    ingles: 'english',
    en: 'english',
    portuguese: 'portuguese',
    português: 'portuguese',
    portugues: 'portuguese',
    pt: 'portuguese',
    spanish: 'spanish',
    espanhol: 'spanish',
    es: 'spanish',
}

const LANGUAGE_LABELS: Record<Language, string> = {
    english: 'English',
    portuguese: 'Portuguese',
    spanish: 'Spanish',
}

export function normalizeLanguage(input?: string): Language {
    if (!input) {
        return 'portuguese'
    }

    const normalized = LANGUAGE_ALIASES[input.toLowerCase().trim()]
    if (!normalized) {
        throw new Error(
            `Invalid language "${input}". Use: english, portuguese, spanish (or inglês, português, espanhol)`
        )
    }

    return normalized
}

export function languageInstruction(language: Language): string {
    return `Write ALL output text in ${LANGUAGE_LABELS[language]}. Hashtags may stay universal.`
}

export function getLanguageLabel(language: Language): string {
    return LANGUAGE_LABELS[language]
}
