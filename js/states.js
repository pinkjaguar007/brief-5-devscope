export function show(element) {
    element.classList.remove("hidden")
}


export function hide(element) {
    element.classList.add("hidden")
}


export function showLoading(loading, errorBox) {
    show(loading)
    hide(errorBox)
}


export function showError(loading, errorBox, messageElement, retryBtn, message, withRetry) {
    hide(loading)
    show(errorBox)
    messageElement.textContent = message
    retryBtn.classList.toggle("hidden", !withRetry)
}


export function showMessage(element, message, tone) {
    element.textContent = message
    show(element)
    element.classList.remove("text-slate-700", "text-red-600", "text-green-700")

    if (tone === "error") {
        element.classList.add("text-red-600")
    } else if (tone === "success") {
        element.classList.add("text-green-700")
    } else {
        element.classList.add("text-slate-700")
    }
}
