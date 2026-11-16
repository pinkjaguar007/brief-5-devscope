export const GITHUB_API = "https://api.github.com"

export const MOCKAPI_URL = "https://6afaef45730c1d152f32c71a.mockapi.io/v1/candidates"

export const DEMO_MODE = MOCKAPI_URL.includes("VOTRE-ID")

export const STORAGE_KEY = "devscope-candidates"

export const STATUSES = ["À contacter", "Entretien", "Retenu", "Refusé"]
export const DEFAULT_STATUS = "À contacter"

export const CACHE_DURATION = 10 * 60 * 1000
export const CACHE_PREFIX = "devscope-profile-"
