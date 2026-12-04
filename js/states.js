// [v1] les états dyal l'interface : show / hide / loading / error


// [v1] bayen élément
export function show(element) {
    element.classList.remove("hidden")
}


// [v1] khebbi élément
export function hide(element) {
    element.classList.add("hidden")
}


// [v1] bayen loading w khebbi l'error
export function showLoading(loading, errorBox) {
    show(loading)
    hide(errorBox)
}


// [v1] bayen l'error + message + bouton "Réessayer" (ila withRetry)
export function showError(loading, errorBox, messageElement, retryBtn, message, withRetry) {
    hide(loading)
    show(errorBox)
    messageElement.textContent = message
    retryBtn.classList.toggle("hidden", !withRetry)
}
