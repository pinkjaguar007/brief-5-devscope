// [v1] page recherche : validation dyal l'username + redirection
import { isValidUsername } from './utils.js'

const form = document.querySelector("#search-form")
const input = document.querySelector("#username-input")
const error = document.querySelector("#username-error")


// [v1] melli l'user ysubmit l'form
form.addEventListener("submit", function (event) {
    event.preventDefault()

    const username = input.value.trim()

    if (!isValidUsername(username)) {
        error.textContent = "Nom invalide."
        error.classList.remove("hidden")
        input.classList.add("border-red-500")
        input.focus()
        return
    }

    window.location.href = "profil.html?username=" + encodeURIComponent(username)
})


// [v1] melli ybda ykteb : n7eydo l'error
input.addEventListener("input", function () {
    error.classList.add("hidden")
    input.classList.remove("border-red-500")
})
