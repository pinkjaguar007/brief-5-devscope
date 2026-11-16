import { STATUSES, DEFAULT_STATUS } from './config.js'

const usernameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/

export function isValidUsername(username) {
    return usernameRegex.test(username)
}


export function textOr(value, fallback) {
    if (value === null || value === undefined || value === "") {
        return fallback
    }

    return value
}


export function formatDate(date) {
    const parsedDate = new Date(date)

    if (isNaN(parsedDate.getTime())) {
        return "Date inconnue"
    }

    return parsedDate.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric"
    })
}


export function statusOrDefault(status) {
    return STATUSES.includes(status) ? status : DEFAULT_STATUS
}


export function ratingOrDefault(rating) {
    const value = Number(rating)

    if (Number.isInteger(value) && value >= 1 && value <= 5) {
        return value
    }

    return 0
}


export function githubErrorMessage(error) {
    if (error.message === "not_found") {
        return "Développeur introuvable."
    }

    if (error.message === "rate_limit") {
        return "Limite GitHub atteinte. Réessaie plus tard."
    }

    if (error.message === "network") {
        return "Erreur réseau."
    }

    return "Une erreur est survenue."
}
