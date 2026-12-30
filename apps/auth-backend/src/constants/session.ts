/** A session ends after this long without any request. */
export const SESSION_IDLE_MINUTES = 30;
/** A session ends this long after sign-in, even when the user is active. */
export const SESSION_MAX_HOURS = 8;
/** The session ID is replaced when it is this old. */
export const SESSION_RENEW_MINUTES = 15;
/** After a renewal the previous ID works this much longer, for requests already on their way. */
export const PREVIOUS_SESSION_ID_SECONDS = 30;
