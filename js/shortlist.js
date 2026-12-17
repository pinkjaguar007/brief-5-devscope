// [v1] page shortlist : liste dyal les candidats + recherche + tri
// [v2] + statut, note, commentaire, modification (PUT) w suppression (DELETE)

import { getCandidates, updateCandidate, deleteCandidate } from './api.js'
import { textOr, formatDate, statusOrDefault, ratingOrDefault } from './utils.js'
import { showLoading, showError, show, hide } from './states.js'


// [v1] l'éléments dyal l'page
const list = document.querySelector("#candidates-list")
const loading = document.querySelector("#loading")
const errorBox = document.querySelector("#error")
const errorMessage = document.querySelector("#error-message")
const retryBtn = document.querySelector("#retry-btn")
const empty = document.querySelector("#empty")
const count = document.querySelector("#count")
const searchInput = document.querySelector("#search-input")
const sortSelect = document.querySelector("#sort-select")
const actionMessage = document.querySelector("#action-message")

// [v2] fenêtre dyal modification
const editDialog = document.querySelector("#edit-dialog")
const editForm = document.querySelector("#edit-form")
const editCandidate = document.querySelector("#edit-candidate")
const editStatus = document.querySelector("#edit-status")
const editRating = document.querySelector("#edit-rating")
const editComment = document.querySelector("#edit-comment")
const editError = document.querySelector("#edit-error")
const editSave = document.querySelector("#edit-save")
const editCancel = document.querySelector("#edit-cancel")


// [v1] state dyal l'page
let candidates = null

// [v2] l'id dyal candidat li kanbddlo daba
let editingId = null

// [v2] les ids li 3ndhom requête f l'khdma (bach n9eflo l'boutons)
const busyIds = new Set()


// [v1] bayen loading w khwi l'liste
function showShortlistLoading() {
    showLoading(loading, errorBox)
    hide(empty)
    hide(actionMessage)
    list.replaceChildren()
}


// [v1] katjib l'candidats mn MockAPI (GET)
async function loadShortlist() {
    showShortlistLoading()

    try {
        const data = await getCandidates()
        candidates = data.map(normalizeCandidate)
        renderCandidates()
    } catch (error) {
        candidates = null
        count.textContent = "0 candidat"
        showError(loading, errorBox, errorMessage, retryBtn,
            error.message === "network" ? "Erreur réseau." : "Chargement impossible.", true)
    }
}


// [v2] kat3mmer les valeurs par défaut (statut / note / commentaire)
function normalizeCandidate(candidate) {
    return {
        ...candidate,
        status: statusOrDefault(candidate.status),
        rating: ratingOrDefault(candidate.rating),
        comment: textOr(candidate.comment, "")
    }
}


// [v1] date dyal l'ajout b milliseconds (bach n9edro n9arno)
function addedTime(candidate) {
    if (!candidate.added_at) return 0

    const time = new Date(candidate.added_at).getTime()

    if (isNaN(time)) return 0

    return time
}


// [v1] katbddel l'compteur dyal l'candidats
function updateCount() {
    const total = candidates.length
    count.textContent = total + (total > 1 ? " candidats" : " candidat")
}


// [v1] kat3red l'candidats : filtre (recherche) + tri + cartes
function renderCandidates() {
    if (candidates === null) return

    updateCount()

    const search = searchInput.value.trim().toLowerCase()
    const sort = sortSelect.value

    const results = candidates.filter(function (candidate) {
        const name = textOr(candidate.name, "").toLowerCase()
        const login = textOr(candidate.login, "").toLowerCase()

        return name.includes(search) || login.includes(search)
    })

    results.sort(function (a, b) {
        if (sort === "name") {
            const nameA = textOr(a.name, a.login).toLowerCase()
            const nameB = textOr(b.name, b.login).toLowerCase()
            return nameA.localeCompare(nameB)
        }

        if (sort === "oldest") {
            return addedTime(a) - addedTime(b)
        }

        return addedTime(b) - addedTime(a)
    })

    list.replaceChildren()

    results.forEach(function (candidate) {
        list.appendChild(createCandidateCard(candidate))
    })

    if (candidates.length === 0) {
        empty.textContent = "Aucun candidat."
        show(empty)
    } else if (results.length === 0) {
        empty.textContent = "Aucun résultat."
        show(empty)
    } else {
        hide(empty)
    }

    hide(loading)
}


// [v2] couleur dyal badge 7asb l'statut
function statusBadgeClass(status) {
    if (status === "Entretien") return "border-blue-200 bg-blue-50 text-blue-700"
    if (status === "Retenu") return "border-green-200 bg-green-50 text-green-700"
    if (status === "Refusé") return "border-red-200 bg-red-50 text-red-700"

    return "border-slate-200 bg-slate-100 text-slate-700"
}


// [v1] katbni carte dyal candidat
// [v2] + badge statut, note, commentaire, boutons Modifier / Supprimer
function createCandidateCard(candidate) {
    const card = document.createElement("article")
    card.className = "rounded border border-slate-200 bg-white p-4"
    card.dataset.id = String(candidate.id)

    const top = document.createElement("div")
    top.className = "flex items-start gap-3"

    if (candidate.avatar_url) {
        const avatar = document.createElement("img")
        avatar.src = candidate.avatar_url
        avatar.alt = "Photo de " + textOr(candidate.login, "candidat")
        avatar.className = "size-12 shrink-0 rounded-full border border-slate-200 object-cover"
        top.appendChild(avatar)
    }

    const info = document.createElement("div")
    info.className = "min-w-0 flex-1"

    const heading = document.createElement("div")
    heading.className = "flex flex-wrap items-center gap-2"

    const name = document.createElement("p")
    name.textContent = textOr(candidate.name, "Nom non renseigné")
    name.className = "truncate font-semibold text-slate-900"

    const badge = document.createElement("span")
    badge.textContent = candidate.status
    badge.className = "rounded-full border px-2 py-0.5 text-xs font-medium " + statusBadgeClass(candidate.status)

    heading.appendChild(name)
    heading.appendChild(badge)

    const login = document.createElement("p")
    login.textContent = "@" + textOr(candidate.login, "inconnu")
    login.className = "truncate text-sm text-slate-500"

    const rating = document.createElement("p")

    if (candidate.rating === 0) {
        rating.textContent = "Note : non notée"
        rating.className = "mt-1 text-sm text-slate-500"
    } else {
        rating.textContent = "★".repeat(candidate.rating) + "☆".repeat(5 - candidate.rating)
            + "  " + candidate.rating + "/5"
        rating.className = "mt-1 text-sm text-amber-600"
        rating.setAttribute("aria-label", "Note : " + candidate.rating + " sur 5")
    }

    info.appendChild(heading)
    info.appendChild(login)
    info.appendChild(rating)

    if (candidate.comment !== "") {
        const comment = document.createElement("p")
        comment.textContent = candidate.comment
        comment.className = "mt-1 whitespace-pre-line break-words text-sm text-slate-600"
        info.appendChild(comment)
    }

    if (candidate.added_at) {
        const date = document.createElement("p")
        date.textContent = "Ajouté le " + formatDate(candidate.added_at)
        date.className = "mt-1 text-xs text-slate-500"
        info.appendChild(date)
    }

    top.appendChild(info)

    const footer = document.createElement("div")
    footer.className = "mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3"

    const profileLink = document.createElement("a")
    profileLink.href = "profil.html?username=" + encodeURIComponent(textOr(candidate.login, ""))
    profileLink.textContent = "Voir le profil"
    profileLink.className = "text-sm text-slate-900 hover:underline"

    const actions = document.createElement("div")
    actions.className = "flex gap-2"

    const disabled = busyIds.has(String(candidate.id))

    const editBtn = document.createElement("button")
    editBtn.type = "button"
    editBtn.textContent = "Modifier"
    editBtn.disabled = disabled
    editBtn.className = "rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
    editBtn.addEventListener("click", function () {
        openEdit(candidate)
    })

    const deleteBtn = document.createElement("button")
    deleteBtn.type = "button"
    deleteBtn.textContent = "Supprimer"
    deleteBtn.disabled = disabled
    deleteBtn.className = "rounded border border-red-300 bg-white px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
    deleteBtn.addEventListener("click", function () {
        handleDelete(candidate)
    })

    actions.appendChild(editBtn)
    actions.appendChild(deleteBtn)

    footer.appendChild(profileLink)
    footer.appendChild(actions)

    card.appendChild(top)
    card.appendChild(footer)

    return card
}


// [v2] 9fel / 7el l'boutons dyal l'fenêtre
function setFormBusy(busy) {
    editSave.disabled = busy
    editCancel.disabled = busy
    editSave.textContent = busy ? "Enregistrement..." : "Enregistrer"
}


// [v2] 9fel / 7el l'boutons dyal carte wa7da
function setCardBusy(id, busy) {
    Array.from(list.children).forEach(function (card) {
        if (card.dataset.id === String(id)) {
            card.querySelectorAll("button").forEach(function (button) {
                button.disabled = busy
            })
        }
    })
}


// [v2] error f l'fenêtre
function showEditError(message) {
    editError.textContent = message
    show(editError)
}


// [v2] kat7el l'fenêtre dyal modification
function openEdit(candidate) {
    editingId = String(candidate.id)

    editCandidate.textContent = textOr(candidate.name, candidate.login)
        + " (@" + textOr(candidate.login, "inconnu") + ")"

    editStatus.value = statusOrDefault(candidate.status)
    editRating.value = String(ratingOrDefault(candidate.rating) || 3)
    editComment.value = textOr(candidate.comment, "")

    editError.textContent = ""
    hide(editError)
    setFormBusy(false)

    editDialog.showModal()
}


// [v2] submit dyal l'fenêtre : PUT l MockAPI
editForm.addEventListener("submit", async function (event) {
    event.preventDefault()

    if (editingId === null || candidates === null) return

    const id = editingId
    const index = candidates.findIndex(function (candidate) {
        return String(candidate.id) === id
    })

    if (index === -1) {
        showEditError("Candidat introuvable.")
        return
    }

    const candidate = candidates[index]
    const payload = {
        ...candidate,
        status: statusOrDefault(editStatus.value),
        rating: ratingOrDefault(editRating.value),
        comment: editComment.value.trim()
    }

    busyIds.add(id)
    setFormBusy(true)
    setCardBusy(id, true)
    hide(editError)

    try {
        const updated = await updateCandidate(id, payload)

        candidates[index] = normalizeCandidate(updated || payload)

        editDialog.close()
        renderCandidates()
        showActionMessage("Candidat mis à jour.", "success")
    } catch (error) {
        if (error.message === "not_found") {
            showEditError("Candidat introuvable.")
        } else if (error.message === "network") {
            showEditError("Erreur réseau.")
        } else {
            showEditError("Modification impossible.")
        }
    } finally {
        busyIds.delete(id)
        setFormBusy(false)
        setCardBusy(id, false)
    }
})


// [v2] Annuler / Escape
editCancel.addEventListener("click", function () {
    editDialog.close()
})

editDialog.addEventListener("cancel", function (event) {
    if (editSave.disabled) {
        event.preventDefault()
    }
})

// [v2] clic 3la l'backdrop : 9fel l'fenêtre (ila ma kaynch envoi)
editDialog.addEventListener("click", function (event) {
    if (event.target === editDialog && !editSave.disabled) {
        editDialog.close()
    }
})

editDialog.addEventListener("close", function () {
    editingId = null
    setFormBusy(false)
    hide(editError)
})


// [v2] suppression : confirmation + DELETE
async function handleDelete(candidate) {
    const id = String(candidate.id)

    if (busyIds.has(id)) return

    const label = textOr(candidate.name, candidate.login)

    if (!window.confirm("Supprimer " + label + " de la shortlist ?")) {
        return
    }

    busyIds.add(id)
    setCardBusy(id, true)
    hide(actionMessage)

    try {
        await deleteCandidate(id)

        candidates = candidates.filter(function (item) {
            return String(item.id) !== id
        })

        renderCandidates()
        showActionMessage("Candidat supprimé.", "success")
    } catch (error) {
        if (error.message === "not_found") {
            candidates = candidates.filter(function (item) {
                return String(item.id) !== id
            })

            renderCandidates()
            showActionMessage("Candidat introuvable : il a été retiré de la liste.", "error")
        } else if (error.message === "network") {
            showActionMessage("Erreur réseau.", "error")
        } else {
            showActionMessage("Suppression impossible.", "error")
        }
    } finally {
        busyIds.delete(id)
        setCardBusy(id, false)
    }
}


// [v2] message dyal succès / error f l'3ola dyal l'liste
function showActionMessage(message, tone) {
    actionMessage.textContent = message
    show(actionMessage)
    actionMessage.classList.remove(
        "border-red-200", "bg-red-50", "text-red-700",
        "border-green-200", "bg-green-50", "text-green-700"
    )

    if (tone === "success") {
        actionMessage.classList.add("border-green-200", "bg-green-50", "text-green-700")
    } else {
        actionMessage.classList.add("border-red-200", "bg-red-50", "text-red-700")
    }
}


// [v1] recherche + tri : ghir f l'mémoire, bla requête
searchInput.addEventListener("input", function () {
    if (candidates !== null) {
        renderCandidates()
    }
})

sortSelect.addEventListener("change", function () {
    if (candidates !== null) {
        renderCandidates()
    }
})

retryBtn.addEventListener("click", function () {
    loadShortlist()
})


// [v1] lancement dyal l'page
loadShortlist()
