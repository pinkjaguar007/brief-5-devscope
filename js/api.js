import { GITHUB_API, MOCKAPI_URL, DEMO_MODE, STORAGE_KEY } from './config.js'


export async function request(url, options = {}) {
    let response

    try {
        response = await fetch(url, options)
    } catch (error) {
        throw new Error("network")
    }

    if (!response.ok) {
        if (response.status === 404) throw new Error("not_found")
        if (response.status === 403 || response.status === 429) throw new Error("rate_limit")
        throw new Error("http_" + response.status)
    }

    if (response.status === 204) return null

    try {
        return await response.json()
    } catch (error) {
        return null
    }
}



export function getUser(username) {
    return request(GITHUB_API + "/users/" + encodeURIComponent(username))
}

export function getRepos(username) {
    return request(GITHUB_API + "/users/" + encodeURIComponent(username) + "/repos?per_page=100&sort=updated")
}



function newId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID()
    }

    return "candidate-" + Date.now() + "-" + Math.random().toString(16).slice(2)
}


function readDemoCandidates() {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved === null) return []

    let candidates

    try {
        candidates = JSON.parse(saved)
    } catch (error) {
        return []
    }

    if (!Array.isArray(candidates)) return []

    let changed = false

    candidates.forEach(function (candidate) {
        if (candidate.id === undefined || candidate.id === null || candidate.id === "") {
            candidate.id = newId()
            changed = true
        }
    })

    if (changed) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates))
    }

    return candidates
}


function writeDemoCandidates(candidates) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates))
}



export async function getCandidates() {
    if (DEMO_MODE) {
        return readDemoCandidates()
    }

    return request(MOCKAPI_URL)
}


export async function addCandidate(candidate) {
    if (DEMO_MODE) {
        const candidates = readDemoCandidates()
        const created = { ...candidate, id: candidate.id || newId() }
        candidates.push(created)
        writeDemoCandidates(candidates)
        return created
    }

    return request(MOCKAPI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(candidate)
    })
}


export async function updateCandidate(id, candidate) {
    if (DEMO_MODE) {
        const candidates = readDemoCandidates()
        const index = candidates.findIndex(function (item) {
            return String(item.id) === String(id)
        })

        if (index === -1) throw new Error("not_found")

        candidates[index] = { ...candidates[index], ...candidate, id: candidates[index].id }
        writeDemoCandidates(candidates)
        return candidates[index]
    }

    return request(MOCKAPI_URL + "/" + encodeURIComponent(id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(candidate)
    })
}


export async function deleteCandidate(id) {
    if (DEMO_MODE) {
        const candidates = readDemoCandidates()
        const remaining = candidates.filter(function (item) {
            return String(item.id) !== String(id)
        })

        if (remaining.length === candidates.length) throw new Error("not_found")

        writeDemoCandidates(remaining)
        return null
    }

    return request(MOCKAPI_URL + "/" + encodeURIComponent(id), {
        method: "DELETE"
    })
}
