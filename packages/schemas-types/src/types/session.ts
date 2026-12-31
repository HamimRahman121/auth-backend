/** The two secret values for the cookies. The database keeps only their hashes. */
export interface StartSessionServiceDataType {
  sessionToken: string;
  csrfToken: string;
}
