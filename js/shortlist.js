import { getCandidates, updateCandidate, deleteCandidate } from './api.js'
import { textOr, formatDate, statusOrDefault, ratingOrDefault } from './utils.js'
import { STATUSES } from './config.js'
import { showLoading, showError, show, hide } from './states.js'


const list = document.querySelector("#candidates-list")
const loading = document.querySelector("#loading")
const errorBox = document.querySelector("#error")
const errorMessage = document.querySelector("#error-message")
const retryBtn = document.querySelector("#retry-btn")
const empty = document.querySelector("#empty")
const count = document.querySelector("#count")
const searchInput = document.querySelector("#search-input")
const sortSelect = document.querySelector("#sort-select")
const statusTabs = document.querySelector("#status-tabs")
const actionMessage = document.querySelector("#action-message")

const editDialog = document.querySelector("#edit-dialog")
const editForm = document.querySelector("#edit-form")
const editCandidate = document.querySelector("#edit-candidate")
const editStatus = document.querySelector("#edit-status")
const editRating = document.querySelector("#edit-rating")
const editComment = document.querySelector("#edit-comment")
const editError = document.querySelector("#edit-error")
const editSave = document.querySelector("#edit-save")
const editCancel = document.querySelector("#edit-cancel")


let candidates = null

let statusFilter = ""

let editingId = null

const busyIds = new Set()


function showShortlistLoading() {
    showLoading(loading, errorBox)
    hide(empty)
    hide(actionMessage)
    list.replaceChildren()
    statusTabs.replaceChildren()
}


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


function normalizeCandidate(candidate) {
    return {
        ...candidate,
        status: statusOrDefault(candidate.status),
        rating: ratingOrDefault(candidate.rating),
        comment: textOr(candidate.comment, "")
    }
}


function addedTime(candidate) {
    if (!candidate.added_at) return 0

    const time = new Date(candidate.added_at).getTime()

    if (isNaN(time)) return 0

    return time
}


function updateCount() {
    const total = candidates.length
    count.textContent = total + (total > 1 ? " candidats" : " candidat")
}



function renderStatusTabs() {
    const counts = candidates.reduce(function (totals, candidate) {
        totals[candidate.status] = (totals[candidate.status] || 0) + 1
        return totals
    }, {})

    const options = [{ value: "", label: "Tous", total: candidates.length }]

    STATUSES.forEach(function (status) {
        options.push({
            value: status,
            label: status,
            total: counts[status] || 0
        })
    })

    statusTabs.replaceChildren()

    options.forEach(function (option) {
        const button = document.createElement("button")
        const selected = option.value === statusFilter

        button.type = "button"
        button.setAttribute("role", "tab")
        button.setAttribute("aria-selected", String(selected))
        button.textContent = option.label + " (" + option.total + ")"
        button.className = selected
            ? "rounded-full border border-slate-900 bg-slate-900 px-3 py-1 text-sm text-white"
            : "rounded-full border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 hover:bg-slate-100"

        button.addEventListener("click", function () {
            statusFilter = option.value
            renderCandidates()
        })

        statusTabs.appendChild(button)
    })
}


function renderCandidates() {
    if (candidates === null) return

    updateCount()
    renderStatusTabs()

    const search = searchInput.value.trim().toLowerCase()
    const sort = sortSelect.value

    const results = candidates.filter(function (candidate) {
        const matchesStatus = statusFilter === "" || candidate.status === statusFilter
        const name = textOr(candidate.name, "").toLowerCase()
        const login = textOr(candidate.login, "").toLowerCase()
        const matchesSearch = name.includes(search) || login.includes(search)

        return matchesStatus && matchesSearch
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
        if (search !== "" && statusFilter !== "") {
            empty.textContent = "Aucun résultat pour cette recherche et ce statut."
        } else if (search !== "") {
            empty.textContent = "Aucun résultat."
        } else if (statusFilter !== "") {
            empty.textContent = "Aucun candidat avec ce statut."
        } else {
            empty.textContent = "Aucun résultat."
        }

        show(empty)
    } else {
        hide(empty)
    }

    hide(loading)
}


function statusBadgeClass(status) {
    if (status === "Entretien") return "border-blue-200 bg-blue-50 text-blue-700"
    if (status === "Retenu") return "border-green-200 bg-green-50 text-green-700"
    if (status === "Refusé") return "border-red-200 bg-red-50 text-red-700"
    return "border-slate-200 bg-slate-100 text-slate-700"
}


function createCandidateCard(candidate) {
    const card = document.createElement("article")
    card.className = "rounded border border-slate-200 bg-white p-4"
    card.dataset.id = candidate.id === undefined || candidate.id === null ? "" : String(candidate.id)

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



function setFormBusy(busy) {
    editSave.disabled = busy
    editCancel.disabled = busy
    editSave.textContent = busy ? "Enregistrement..." : "Enregistrer"
}


function setCardBusy(id, busy) {
    const key = String(id)

    Array.from(list.children).forEach(function (card) {
        if (card.dataset.id === key) {
            card.querySelectorAll("button").forEach(function (button) {
                button.disabled = busy
            })
        }
    })
}


function showEditError(message) {
    editError.textContent = message
    show(editError)
}


function openEdit(candidate) {
    if (candidate.id === undefined || candidate.id === null || candidate.id === "") {
        showActionMessage("Candidat introuvable.", "error")
        return
    }

    editingId = String(candidate.id)

    editCandidate.textContent = textOr(candidate.name, candidate.login)
        + " (@" + textOr(candidate.login, "inconnu") + ")"
    editStatus.value = statusOrDefault(candidate.status)

    const rating = ratingOrDefault(candidate.rating)
    editRating.value = String(rating === 0 ? 3 : rating)
    editComment.value = textOr(candidate.comment, "")

    editError.textContent = ""
    hide(editError)
    setFormBusy(false)

    editDialog.showModal()
}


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
    const status = statusOrDefault(editStatus.value)
    const rating = ratingOrDefault(editRating.value)
    const comment = editComment.value.trim()

    if (rating < 1) {
        showEditError("La note doit être comprise entre 1 et 5.")
        return
    }

    const payload = {
        login: candidate.login,
        name: candidate.name,
        avatar_url: candidate.avatar_url,
        html_url: candidate.html_url,
        location: textOr(candidate.location, ""),
        public_repos: textOr(candidate.public_repos, 0),
        followers: textOr(candidate.followers, 0),
        added_at: candidate.added_at,
        status: status,
        rating: rating,
        comment: comment
    }

    busyIds.add(id)
    setFormBusy(true)
    setCardBusy(id, true)
    hide(editError)

    try {
        const updated = await updateCandidate(id, payload)

        candidates[index] = normalizeCandidate({
            ...candidate,
            ...payload,
            ...(updated || {})
        })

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


editCancel.addEventListener("click", function () {
    editDialog.close()
})


editDialog.addEventListener("cancel", function (event) {
    if (editSave.disabled) {
        event.preventDefault()
    }
})


editDialog.addEventListener("close", function () {
    editingId = null
    setFormBusy(false)
    hide(editError)
})



async function handleDelete(candidate) {
    if (candidate.id === undefined || candidate.id === null || candidate.id === "") {
        showActionMessage("Candidat introuvable.", "error")
        return
    }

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



loadShortlist()
