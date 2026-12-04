// [v1] les outils li kayst3melhom l'projet : validation, textes, dates, errors
import { STATUSES, DEFAULT_STATUS } from './config.js'

// [v1] regex dyal username GitHub : lettres, chiffres, tirets (1 à 39)
const usernameRegex = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/


// [v1] wach l'username s7i7
export function isValidUsername(username) {
    return usernameRegex.test(username)
}


// [v1] ila l'value khawya (null / undefined / "") → 3ti fallback
export function textOr(value, fallback) {
    if (value === null || value === undefined || value === "") {
        return fallback
    }

    return value
}


// [v1] kat7ewwel date l "3 septembre 2011"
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


// [v2] statut s7i7 wla "À contacter"
export function statusOrDefault(status) {
    return STATUSES.includes(status) ? status : DEFAULT_STATUS
}


// [v2] note mn 1 l 5, wla 0 ila ma kaynach
export function ratingOrDefault(rating) {
    const value = Number(rating)

    if (value >= 1 && value <= 5) {
        return value
    }

    return 0
}


// [v1] message dyal error 7asb l'code
export function githubErrorMessage(error) {
    if (error.message === "not_found") return "Développeur introuvable."
    if (error.message === "rate_limit") return "Limite GitHub atteinte. Réessaie plus tard."
    if (error.message === "network") return "Erreur réseau."

    return "Une erreur est survenue."
}
