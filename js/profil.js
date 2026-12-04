// [v1] page profil : l'devloppeur, ses dépôts w l'ajout l shortlist
// [v2] + cache 10 min + recherche w filtre dyal les dépôts

import { getUser, getRepos, getCandidates, addCandidate } from './api.js'
import { isValidUsername, textOr, formatDate, githubErrorMessage } from './utils.js'
import { getCachedProfile, saveProfileCache } from './cache.js'
import { showLoading, showError, show, hide } from './states.js'
import { DEFAULT_STATUS } from './config.js'


// [v1] l'éléments dyal l'page
const searchForm = document.querySelector("#search-form")
const searchInput = document.querySelector("#search-input")
const searchError = document.querySelector("#search-error")

const loading = document.querySelector("#loading")
const errorBox = document.querySelector("#error")
const errorMessage = document.querySelector("#error-message")
const retryBtn = document.querySelector("#retry-btn")
const cacheNotice = document.querySelector("#cache-notice")

const profileSection = document.querySelector("#profile")
const avatarBox = document.querySelector("#avatar-box")
const profileName = document.querySelector("#profile-name")
const profileLogin = document.querySelector("#profile-login")
const profileBio = document.querySelector("#profile-bio")
const profileLocation = document.querySelector("#profile-location")
const profileDate = document.querySelector("#profile-date")
const profileRepos = document.querySelector("#profile-repos")
const profileFollowers = document.querySelector("#profile-followers")
const profileFollowing = document.querySelector("#profile-following")
const profileLink = document.querySelector("#profile-link")
const addBtn = document.querySelector("#add-btn")
const addMessage = document.querySelector("#add-message")

const reposSection = document.querySelector("#repos")
const reposSearch = document.querySelector("#repos-search")
const reposLanguage = document.querySelector("#repos-language")
const reposEmpty = document.querySelector("#repos-empty")
const reposList = document.querySelector("#repos-list")


// [v1] state dyal l'page
let currentUser = null
let allRepos = []

const username = new URLSearchParams(window.location.search).get("username")


// [v1] bayen loading w khebbi l'profil
function showProfileLoading() {
    showLoading(loading, errorBox)
    hide(profileSection)
    hide(reposSection)
    hide(cacheNotice)
}


// [v1] bayen error w khebbi l'profil
function showProfileError(message, withRetry) {
    showError(loading, errorBox, errorMessage, retryBtn, message, withRetry)
    hide(profileSection)
    hide(reposSection)
}


// [v1] katjib l'profil + les dépôts (Promise.all = bjouj f nefs l'wa9t)
// [v2] 9bel, kat9elleb f l'cache : ila kayn w 3ndo < 10 min, bla requête
async function loadProfile(name, forceNetwork) {
    if (!forceNetwork) {
        const cached = getCachedProfile(name)

        if (cached !== null) {
            currentUser = cached.user
            allRepos = cached.repos
            reposSearch.value = ""
            reposLanguage.value = ""
            renderProfile(cached.user)
            populateLanguages()
            renderRepos()
            show(cacheNotice)
            checkShortlist(cached.user)
            return
        }
    }

    showProfileLoading()

    try {
        const [user, repos] = await Promise.all([
            getUser(name),
            getRepos(name)
        ])

        currentUser = user
        allRepos = repos

        saveProfileCache(name, user, repos)

        reposSearch.value = ""
        reposLanguage.value = ""
        renderProfile(user)
        populateLanguages()
        renderRepos()
        checkShortlist(user)
    } catch (error) {
        showProfileError(githubErrorMessage(error), error.message === "network")
    }
}


// [v1] kat3red l'profil f l'page
function renderProfile(user) {
    const avatar = document.createElement("img")
    avatar.src = user.avatar_url
    avatar.alt = "Photo de profil de " + user.login
    avatar.className = "size-24 rounded-full border border-slate-200 object-cover"
    avatarBox.replaceChildren(avatar)

    profileName.textContent = textOr(user.name, "Nom non renseigné")
    profileLogin.textContent = "@" + user.login
    profileBio.textContent = textOr(user.bio, "Aucune bio.")
    profileLocation.textContent = "Ville : " + textOr(user.location, "non renseignée")
    profileDate.textContent = "Inscrit le " + formatDate(user.created_at)
    profileRepos.textContent = textOr(user.public_repos, 0)
    profileFollowers.textContent = textOr(user.followers, 0)
    profileFollowing.textContent = textOr(user.following, 0)
    profileLink.href = user.html_url

    addBtn.disabled = true
    addBtn.textContent = "Vérification..."
    hide(addMessage)

    searchInput.value = user.login
    hide(loading)
    hide(errorBox)
    show(profileSection)
    show(reposSection)
}


// [v1] wach had l'devloppeur deja f l'shortlist
function candidateExists(candidates, login) {
    return candidates.some(function (candidate) {
        return textOr(candidate.login, "").toLowerCase() === login.toLowerCase()
    })
}


// [v1] katchecki l'shortlist bach l'bouton ykoun f l'état s7i7
async function checkShortlist(user) {
    try {
        const candidates = await getCandidates()

        if (candidateExists(candidates, user.login)) {
            addBtn.textContent = "Déjà dans la shortlist"
        } else {
            addBtn.disabled = false
            addBtn.textContent = "Ajouter à la shortlist"
        }
    } catch (error) {
        addBtn.disabled = false
        addBtn.textContent = "Ajouter à la shortlist"
    }
}


// [v1] click 3la "Ajouter à la shortlist"
addBtn.addEventListener("click", async function () {
    if (currentUser === null) return

    addBtn.disabled = true
    addBtn.textContent = "Ajout..."
    hide(addMessage)

    try {
        const candidates = await getCandidates()

        if (candidateExists(candidates, currentUser.login)) {
            addBtn.textContent = "Déjà dans la shortlist"
            showAddMessage("Déjà dans la shortlist.", false)
            return
        }

        const candidate = {
            login: currentUser.login,
            name: textOr(currentUser.name, currentUser.login),
            avatar_url: currentUser.avatar_url,
            html_url: currentUser.html_url,
            location: textOr(currentUser.location, ""),
            public_repos: currentUser.public_repos,
            followers: currentUser.followers,
            added_at: new Date().toISOString(),
            status: DEFAULT_STATUS,
            rating: 0,
            comment: ""
        }

        await addCandidate(candidate)

        addBtn.textContent = "Ajouté à la shortlist"
        showAddMessage("Candidat ajouté.", true)
    } catch (error) {
        addBtn.disabled = false
        addBtn.textContent = "Ajouter à la shortlist"

        if (error.message === "network") {
            showAddMessage("Erreur réseau.", false)
        } else {
            showAddMessage("Ajout impossible.", false)
        }
    }
})


// [v1] message dyal l'ajout
function showAddMessage(message, success) {
    addMessage.textContent = message
    addMessage.classList.remove("hidden", "text-slate-700", "text-red-600")

    if (success) {
        addMessage.classList.add("text-slate-700")
    } else {
        addMessage.classList.add("text-red-600")
    }
}


// [v2] kat3mmer la liste dyal les langages mn les dépôts
function populateLanguages() {
    const languages = []

    allRepos.forEach(function (repo) {
        if (repo.language && !languages.includes(repo.language)) {
            languages.push(repo.language)
        }
    })

    languages.sort()

    reposLanguage.replaceChildren()

    const allOption = document.createElement("option")
    allOption.value = ""
    allOption.textContent = "Tous les langages"
    reposLanguage.appendChild(allOption)

    languages.forEach(function (language) {
        const option = document.createElement("option")
        option.value = language
        option.textContent = language
        reposLanguage.appendChild(option)
    })
}


// [v2] katfiltri les dépôts b l'ism w l'langage (bjouj m3a b3d)
function filterRepos() {
    const search = reposSearch.value.trim().toLowerCase()
    const language = reposLanguage.value

    return allRepos.filter(function (repo) {
        const name = textOr(repo.name, "").toLowerCase()
        const matchesName = name.includes(search)
        const matchesLanguage = language === "" || repo.language === language

        return matchesName && matchesLanguage
    })
}


// [v1] kat3red les dépôts f cartes
function renderRepos() {
    const filtered = filterRepos()

    reposList.replaceChildren()

    filtered.forEach(function (repo) {
        reposList.appendChild(createRepoCard(repo))
    })

    if (allRepos.length === 0) {
        reposEmpty.textContent = "Aucun dépôt."
        show(reposEmpty)
    } else if (filtered.length === 0) {
        reposEmpty.textContent = "Aucun dépôt ne correspond."
        show(reposEmpty)
    } else {
        hide(reposEmpty)
    }
}


// [v1] katbni carte dyal wa7ed dépôt
function createRepoCard(repo) {
    const card = document.createElement("article")
    card.className = "flex h-full flex-col rounded border border-slate-200 bg-white p-4"

    const name = document.createElement("a")
    name.href = repo.html_url
    name.target = "_blank"
    name.rel = "noopener noreferrer"
    name.textContent = repo.name
    name.className = "font-semibold text-slate-900 hover:underline"

    const description = document.createElement("p")
    description.textContent = textOr(repo.description, "Pas de description.")
    description.className = "mt-1 flex-1 text-sm text-slate-600"

    const info = document.createElement("div")
    info.className = "mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500"

    const language = document.createElement("span")
    language.textContent = "Langage : " + textOr(repo.language, "non précisé")

    const stars = document.createElement("span")
    stars.textContent = "Étoiles : " + repo.stargazers_count

    const forks = document.createElement("span")
    forks.textContent = "Forks : " + repo.forks_count

    info.appendChild(language)
    info.appendChild(stars)
    info.appendChild(forks)

    const updated = document.createElement("p")
    updated.textContent = "Mis à jour le " + formatDate(repo.updated_at)
    updated.className = "mt-2 text-xs text-slate-500"

    card.appendChild(name)
    card.appendChild(description)
    card.appendChild(info)
    card.appendChild(updated)

    return card
}


// [v1] recherche mn l'3ola : katbddel l'page
searchForm.addEventListener("submit", function (event) {
    event.preventDefault()

    const value = searchInput.value.trim()

    if (!isValidUsername(value)) {
        searchError.textContent = "Nom invalide."
        searchError.classList.remove("hidden")
        searchInput.classList.add("border-red-500")
        searchInput.focus()
        return
    }

    window.location.href = "profil.html?username=" + encodeURIComponent(value)
})

searchInput.addEventListener("input", function () {
    searchError.classList.add("hidden")
    searchInput.classList.remove("border-red-500")
})


// [v2] filtre f temps réel 3la les dépôts
reposSearch.addEventListener("input", function () {
    if (currentUser !== null) {
        renderRepos()
    }
})

reposLanguage.addEventListener("change", function () {
    if (currentUser !== null) {
        renderRepos()
    }
})


// [v1] "Réessayer" : kaydir requête jdida (bla cache)
retryBtn.addEventListener("click", function () {
    if (username !== null && isValidUsername(username)) {
        loadProfile(username, true)
    }
})


// [v1] lancement dyal l'page
if (username === null || !isValidUsername(username)) {
    showProfileError("Nom d'utilisateur invalide.", false)
} else {
    searchInput.value = username
    loadProfile(username, false)
}
