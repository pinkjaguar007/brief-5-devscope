// toutes les requêtes de l'application (GitHub et MockAPI)

const GITHUB_API = "https://api.github.com"
const MOCKAPI_URL = "https://6afaef45730c1d152f32c71a.mockapi.io/v1/candidates"


// fonction de base : fetch + vérification du status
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

    return response.json()
}


// API GitHub : le développeur et ses dépôts
export function getUser(username) {
    return request(GITHUB_API + "/users/" + encodeURIComponent(username))
}

export function getRepos(username) {
    return request(GITHUB_API + "/users/" + encodeURIComponent(username) + "/repos?per_page=100&sort=updated")
}


// API MockAPI : la shortlist
export function getCandidates() {
    return request(MOCKAPI_URL)
}

export function addCandidate(candidate) {
    return request(MOCKAPI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(candidate)
    })
}
