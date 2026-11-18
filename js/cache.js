import { CACHE_DURATION, CACHE_PREFIX } from './config.js'


function cacheKey(username) {
    return CACHE_PREFIX + username.toLowerCase()
}


export function getCachedProfile(username) {
    const key = cacheKey(username)
    let saved

    try {
        saved = localStorage.getItem(key)
    } catch (error) {
        return null
    }

    if (saved === null) return null

    let entry

    try {
        entry = JSON.parse(saved)
    } catch (error) {
        localStorage.removeItem(key)
        return null
    }

    const isValid = entry !== null
        && typeof entry === "object"
        && typeof entry.savedAt === "number"
        && entry.user !== null
        && typeof entry.user === "object"
        && Array.isArray(entry.repos)

    if (!isValid) {
        localStorage.removeItem(key)
        return null
    }

    if (Date.now() - entry.savedAt >= CACHE_DURATION) {
        localStorage.removeItem(key)
        return null
    }

    return {
        user: entry.user,
        repos: entry.repos,
        savedAt: entry.savedAt
    }
}


export function saveProfileCache(username, user, repos) {
    const entry = {
        savedAt: Date.now(),
        user: user,
        repos: repos
    }

    try {
        localStorage.setItem(cacheKey(username), JSON.stringify(entry))
    } catch (error) {
    }

    return entry
}


export function clearProfileCache(username) {
    try {
        localStorage.removeItem(cacheKey(username))
    } catch (error) {
    }
}
