// [v1] l'adresses dyal les API
import { GITHUB_API, MOCKAPI_URL } from './config.js'


// [v1] request : kol l'appels kaydouzo mn hna
// katdir fetch, katchecki response.ok, w kat7ewwel l'errors l codes sghar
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

    // DELETE kayrje3 204 : bla data
    if (response.status === 204) return null

    return response.json()
}


// [v1] katjib l'profil dyal wa7ed mn GitHub (GET)
export function getUser(username) {
    return request(GITHUB_API + "/users/" + encodeURIComponent(username))
}


// [v1] katjib les dépôts dyal wa7ed mn GitHub (GET)
export function getRepos(username) {
    return request(GITHUB_API + "/users/" + encodeURIComponent(username) + "/repos?per_page=100&sort=updated")
}


// [v1] katjib l'shortlist mn MockAPI (GET)
export function getCandidates() {
    return request(MOCKAPI_URL)
}


// [v1] katzid candidat f MockAPI (POST)
export function addCandidate(candidate) {
    return request(MOCKAPI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(candidate)
    })
}


// [v2] katbddel candidat f MockAPI (PUT)
export function updateCandidate(id, candidate) {
    return request(MOCKAPI_URL + "/" + encodeURIComponent(id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(candidate)
    })
}


// [v2] kat7yed candidat mn MockAPI (DELETE)
export function deleteCandidate(id) {
    return request(MOCKAPI_URL + "/" + encodeURIComponent(id), {
        method: "DELETE"
    })
}
