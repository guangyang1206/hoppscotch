import { GQLError } from "../backend/GQLClient"

/**
 * Detect CORS (Cross-Origin Resource Sharing) errors from the error object.
 * These occur when the target API does not send an `Access-Control-Allow-Origin` header.
 */
function isCORSError(err: GQLError<string>): boolean {
  const errObj = (err as any).error
  if (errObj instanceof TypeError || (errObj && errObj.message)) {
    const msg = errObj.message as string
    if (
      msg.includes("Failed to fetch") ||
      msg.includes("NetworkError") ||
      msg.includes("Network request failed")
    ) {
      // Likely CORS if it's a TypeError / network error without more detail
      return true
    }
  }
  return false
}

export const getEnvActionErrorMessage = (err: GQLError<string>) => {
  if (err.type === "network_error") {
    // Provide a CORS-specific hint for first-time users
    if (isCORSError(err)) {
      return "error.cors_help"
    }
    return "error.network_error"
  }

  switch (err.error) {
    case "team_environment/not_found":
      return "team_environment.not_found"
    case "team_environment/short_name":
      return "environment.short_name"
    case "Forbidden resource":
      return "profile.no_permission"
    default:
      return "error.something_went_wrong"
  }
}
