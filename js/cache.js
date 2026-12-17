// [v2] l'cache dyal les profils : localStorage + 10 minutes
import { CACHE_DURATION, CACHE_PREFIX } from './config.js'


// [v2] smiya dyal l'clé f localStorage
function cacheKey(username) {
    return CACHE_PREFIX + username.toLowerCase()
}


// [v2] kat9ra l'profil mn l'cache
// ila ma kaynch wla 3da 3lih 10 min → katrje3 null
export function getCachedProfile(username) {
    const saved = localStorage.getItem(cacheKey(username))

    if (saved === null) return null

    let entry

    try {
        entry = JSON.parse(saved)
    } catch (error) {
        return null
    }

    if (!entry || typeof entry.savedAt !== "number" || !entry.user || !Array.isArray(entry.repos)) {
        return null
    }

    if (Date.now() - entry.savedAt >= CACHE_DURATION) {
        localStorage.removeItem(cacheKey(username))
        return null
    }

    return entry
}


// [v2] kat7fed l'profil + les dépôts f l'cache
export function saveProfileCache(username, user, repos) {
    const entry = {
        savedAt: Date.now(),
        user: user,
        repos: repos
    }

    localStorage.setItem(cacheKey(username), JSON.stringify(entry))
}
