/** The result of an origin check; `error` says what failed. */
export interface CsrfCheckResult {
  valid: boolean;
  error?: string;
}

/** The request headers the origin check reads. */
export interface RequestOriginHeaders {
  // the Origin header, if any
  origin?: string;
  // the Referer header, used only without an Origin
  referer?: string;
}
