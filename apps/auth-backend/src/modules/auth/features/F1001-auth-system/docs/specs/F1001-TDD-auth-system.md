# Auth System:TDD

**Shared conventions:**

* Base path: /api/auth/v1  
* Session cookie: \_\_Host-sid (HttpOnly, Secure, SameSite) carries the session. Never return sessionId in JSON bodies.  
* Origin check: Every POST must come from our own site, otherwise 403 “Request blocked.” No CSRF token is needed.  
* Dates: All timestamps use full ISO-8601 UTC date-times (e.g., 2026-01-10T09:00:00Z).  
* IDs: Every id is a UUID string.  
* Response shape: Every answer follows the standard response object below. data is {} when there is nothing to return.  
* Bad input status: 422 Unprocessable Entity (from validateRequest middleware). message is the first error, and data.errors holds one message per wrong field.  
* Headers: Every POST sends Content-Type: application/json.

**Standard response object**  
`{`  
  `"success": true,`  
  `"message": "Data retrieved successfully",`  
  `"data": {},`  
  `"pagination": {`  
    `"limit": 10,`  
    `"offset": 0,`  
    `"totalItems": 2,`  
    `"totalPages": 1`  
  `}`  
`}`  
pagination is only for endpoints that return a list. None of the 8 endpoints below returns a list, so their answers do not have it.  
**Standard error object**  
`{`  
  `"success": false,`  
  `"message": "Invalid email address.",`  
  `"data": {`  
    `"errors": {`  
      `"email": "Invalid email address."`  
    `}`  
  `}`  
`}`  
data.errors is only in 422 answers. In other errors data is {}.

## Common Errors

Every endpoint can also return these. The endpoint tables below do not repeat them.

| Status | When | Response Object |
| :---- | :---- | :---- |
| 400 Bad Request | The JSON is broken and cannot be read. | `{  "success": false,  "message": "Invalid request.",  "data": {}}` |
| 403 Forbidden | A POST comes from another website. | `{  "success": false,  "message": "Request blocked.",  "data": {}}` |
| 404 Not Found | The endpoint does not exist. | `{  "success": false,  "message": "Not found.",  "data": {}}` |
| 413 Payload Too Large | The request body is over the size limit. | `{  "success": false,  "message": "Invalid request.",  "data": {}}` |
| 422 Unprocessable Entity | The request has an unknown field or a wrong type, such as a list where text is expected. | `{  "success": false,  "message": "Invalid request.",  "data": {    "errors": {      "role": "Unknown field."    }  }}` |
| 500 Internal Server Error | The server or the database fails. The real cause goes only to the log. | `{  "success": false,  "message": "Something went wrong. Please try again.",  "data": {}}` |

## F1001-US-1, F1001-US-2: Sign-up and Email Confirmation

| Method | Endpoint | Access | Serving FRs | Request Object | Response Object |
| :---- | :---- | :---- | :---- | :---- | :---- |
| POST | /api/auth/v1/signup | Public | F1001-FR-1F1001-FR-2F1001-FR-3F1001-FR-4F1001-FR-8 | `{  "name": "Sadia Khan",  "email": "newuser@example.com",  "password": "Sunny-Lake7",  "confirmPassword": "Sunny-Lake7"}` | **200 OK**The same for a new or Pending email.`{  "success": true,  "message": "Check your email for a verification link.",  "data": {    "email": "newuser@example.com",    "expiresInMinutes": 30  }}`**422 Wrong input**`{  "success": false,  "message": "Please enter your name.",  "data": {    "errors": {      "name": "Please enter your name.",      "email": "Invalid email address.",      "password": "Password doesn’t meet requirements.",      "confirmPassword": "Passwords don’t match."    }  }}`**409 Account already exists**`{  "success": false,  "message": "Account already exists. Please sign in.",  "data": {}}`**What happens**New email: creates a Pending account and sends a link.Pending: saves the new name and password if they changed, turns off old links and sends a new link. If the password changed, the email says so.Active: changes nothing, sends no email and returns 409\. The page shows the message with a link to Sign in. |
| POST | /api/auth/v1/resend-verification | Public | F1001-FR-2F1001-FR-7 | `{  "email": "newuser@example.com"}` | **200 OK**The same for a Pending, Active or unknown email.`{  "success": true,  "message": "Verification email sent.",  "data": {    "email": "newuser@example.com"  }}`**422 Wrong input**`{  "success": false,  "message": "Invalid email address.",  "data": {    "errors": {      "email": "Invalid email address."    }  }}` |
| GET | /api/auth/v1/verify-email | Public | F1001-FR-5F1001-FR-9 | No body. Query:`?token=v11abc123` | **200 OK**The link is not used up.`{  "success": true,  "message": "Valid link.",  "data": {    "valid": true  }}`**400 Bad link**The same for a wrong, expired, replaced or used link.`{  "success": false,  "message": "Invalid or expired link.",  "data": {}}` |
| POST | /api/auth/v1/verify-email | Public | F1001-FR-2F1001-FR-6F1001-FR-9 | `{  "token": "v11abc123"}` | **200 OK**`{  "success": true,  "message": "Email verified.",  "data": {    "status": "Active"  }}`**400 Bad link**The same for a wrong, expired, replaced or used link.`{  "success": false,  "message": "Invalid or expired link.",  "data": {}}` |

## F1001-US-3: Sign-in

| Method | Endpoint | Access | Serving FRs | Request Object | Response Object |
| :---- | :---- | :---- | :---- | :---- | :---- |
| POST | /api/auth/v1/signin | Public | F1001-FR-2F1001-FR-10 | `{  "email": "user@example.com",  "password": "Sunny-Lake7"}` | **200 OK**Also sets the \_\_Host-sid cookie.`{  "success": true,  "message": "Signed in.",  "data": {    "user": {      "id": "3f2b8c1e-7a4d-4e9b-9c55-2d61f0a7b812",      "name": "Rahim Uddin",      "email": "user@example.com",      "status": "Active"    }  }}`**401 Wrong details**`{  "success": false,  "message": "Invalid email or password.",  "data": {}}`**403 Email not confirmed**`{  "success": false,  "message": "Please verify your email first.",  "data": {}}`**422 Empty fields**`{  "success": false,  "message": "Email and password are required.",  "data": {    "errors": {      "email": "Email is required.",      "password": "Password is required."    }  }}` |

## F1001-US-4: Dashboard and Session

| Method | Endpoint | Access | Serving FRs | Request Object | Response Object |
| :---- | :---- | :---- | :---- | :---- | :---- |
| GET | /api/auth/v1/session | Signed-in | F1001-FR-12F1001-FR-13 | No body. | **200 OK**`{  "success": true,  "message": "Session active.",  "data": {    "user": {      "id": "3f2b8c1e-7a4d-4e9b-9c55-2d61f0a7b812",      "name": "Rahim Uddin",      "email": "user@example.com",      "status": "Active"    }  }}`**401 Session ended**`{  "success": false,  "message": "Session expired. Please sign in.",  "data": {}}`**401 No session cookie**`{  "success": false,  "message": "Please sign in.",  "data": {}}` |
| GET | /api/auth/v1/profile | Signed-in | F1001-FR-11F1001-FR-12F1001-FR-13 | No body. | **200 OK**`{  "success": true,  "message": "Profile retrieved.",  "data": {    "id": "3f2b8c1e-7a4d-4e9b-9c55-2d61f0a7b812",    "name": "Rahim Uddin",    "email": "user@example.com"  }}`**401 Session ended**`{  "success": false,  "message": "Session expired. Please sign in.",  "data": {}}`**401 No session cookie**`{  "success": false,  "message": "Please sign in.",  "data": {}}` |

## F1001-US-5: Sign-out

| Method | Endpoint | Access | Serving FRs | Request Object | Response Object |
| :---- | :---- | :---- | :---- | :---- | :---- |
| POST | /api/auth/v1/signout | Signed-in (also answers 200 OK when the session has already ended) | F1001-FR-2F1001-FR-14 | `{}` | **200 OK**Also clears the \_\_Host-sid cookie.`{  "success": true,  "message": "Signed out.",  "data": {}}` |

# Auth System: Validation List

## Security (Cross-Cutting)

| Endpoint | Field / Rule | Validation | Message / Status |
| :---- | :---- | :---- | :---- |
| All POST routes | Origin header | Request Origin must match the allowed site origin | 403 — "Request blocked." |
| GET session, GET profile | \_\_Host-sid cookie | Required. Must belong to a session that is not signed out, was active in the last 30 minutes and started less than 8 hours ago. The session ID is renewed every 15 minutes; the previous one works for 30 more seconds | 401 — "Session expired. Please sign in." The cookie is cleared |
| All JSON / query inputs | Request parsing & schema | Enforce body size limit before JSON parsing; strict data types (reject arrays/objects where string expected); reject unknown JSON properties (prevent mass assignment) | 400 broken JSON, 413 too large, 422 unknown field or wrong type — "Invalid request." |
| GET session, GET profile | No \_\_Host-sid cookie | The browser has no session to check | 401 — "Please sign in." |

## F1001-US-1, F1001-US-2: Sign-up and Email Confirmation

| Endpoint | Field / Rule | Validation | Message / Status |
| :---- | :---- | :---- | :---- |
| POST /api/auth/v1/signup | name | Required string, trimmed, 1–100 characters | 422 — "Please enter your name." when empty, "Name must be 100 characters or less." when too long |
| POST /api/auth/v1/signup | email | Required string, UTF-8 normalized, trimmed, lowercased, max 254 chars (local part ≤ 64), valid email format | 422 — "Invalid email address." |
| POST /api/auth/v1/signup | password | Required string; 8–128 chars, allow spaces/Unicode, never truncate; must meet ALL 4 rules (8+ chars, lowercase letter, uppercase letter, number) | 422 — "Password doesn't meet requirements." |
| POST /api/auth/v1/signup | confirmPassword | Required string, must match password | 422 — "Passwords don't match." |
| POST /api/auth/v1/signup | Account state | The email must not belong to an Active account. Checked only after every field is valid. The password is never compared, so the answer is the same for any password. A Pending account is allowed | 409 — "Account already exists. Please sign in." |
| POST /api/auth/v1/resend-verification | email | Required string, UTF-8 normalized, trimmed, lowercased, max 254 chars (local part ≤ 64), valid email format | 422 — "Invalid email address." |
| POST /api/auth/v1/resend-verification | Account state | A link is sent only to a Pending account. Unknown and Active emails get the same answer and no link | 200 — "Verification email sent." |
| GET / POST /api/auth/v1/verify-email | token | Required single string (reject duplicate query params/arrays), expected token format/length; must exist, be unused, not replaced by a newer link, not expired (≤ 30 min), and belong to a Pending account | 400 — "Invalid or expired link." (same message always) |

## F1001-US-3: Sign-in

| Endpoint | Field / Rule | Validation | Message / Status |
| :---- | :---- | :---- | :---- |
| POST /api/auth/v1/signin | email & password | Required non-empty strings; email UTF-8 normalized, trimmed, lowercased | 422 — "Email and password are required." |
| POST /api/auth/v1/signin | Credentials | Must match account and password (constant-time hash comparison). A badly formed email, an email over 254 chars or a password over 128 chars counts as wrong details, checked before hashing to prevent DoS | 401 — "Invalid email or password." (same for a wrong password, an unknown email and a badly formed email) |
| POST /api/auth/v1/signin | Account status (after valid password) | Must be Active | 403 — Pending: "Please verify your email first." |

## F1001-US-4: Dashboard and Session

| Endpoint | Field / Rule | Validation | Message / Status |
| :---- | :---- | :---- | :---- |
| GET /api/auth/v1/session | Session | Same check as the \_\_Host-sid cookie rule above | 401 — "Session expired. Please sign in." |
| GET /api/auth/v1/profile | User | Always the user of the session. An id sent in the request is ignored | 200 — only the signed-in user's own profile |

## F1001-US-5: Sign-out

| Endpoint | Field / Rule | Validation | Message / Status |
| :---- | :---- | :---- | :---- |
| POST /api/auth/v1/signout | Session | Only the current session ends (revoked\_at is set); other devices stay signed in. With no active session, nothing changes | 200 — "Signed out." |

# Auth System: Database Schema

PostgreSQL, 3 tables. One user can have many sessions and many confirmation links. Deleting a user also deletes both.

## users

One row per account. The dashboard profile (name and email) comes from here.

| Column | Type | Required | Default | Key | Description |
| :---- | :---- | :---- | :---- | :---- | :---- |
| id | uuid | Yes | gen\_random\_uuid() | Primary key | The user’s ID. Returned as id. |
| name | varchar(100) | Yes | — | — | The name typed at sign-up, up to 100 characters. Shown on the dashboard. |
| email | varchar(254) | Yes | — | Unique | Trimmed and lowercase, up to 254 characters. Used to sign in. |
| password\_hash | varchar(255) | Yes | — | — | argon2id hash. The password itself is never stored or returned. |
| status | user\_status (Pending, Active) | Yes | Pending | — | Active once the email is confirmed. |
| email\_verified\_at | timestamptz | No | NULL | — | When the email was confirmed. Empty only while Pending. |
| created\_at | timestamptz | Yes | now() | — | When the user signed up. |
| updated\_at | timestamptz | Yes | now() | — | When the row last changed. Set automatically. |

## sessions

One row per signed-in browser. No column here is ever returned by the API.

| Column | Type | Required | Default | Key | Description |
| :---- | :---- | :---- | :---- | :---- | :---- |
| id | uuid | Yes | gen\_random\_uuid() | Primary key | The row’s ID. Not the value in the cookie. |
| user\_id | uuid | Yes | — | Foreign key: users.id | Whose session it is. |
| session\_token\_hash | varchar(64) | Yes | — | Unique | SHA-256 hash (64 hex characters) of the session ID in the \_\_Host-sid cookie. |
| previous\_session\_token\_hash | varchar(64) | No | NULL | Unique when set | Hash of the session ID used before the last renewal. |
| previous\_token\_expires\_at | timestamptz | No | NULL | — | The previous ID works until this time, 30 seconds after a renewal. |
| created\_at | timestamptz | Yes | now() | — | When the user signed in. |
| last\_active\_at | timestamptz | Yes | now() | — | Last activity. The session ends after 30 minutes without any. |
| last\_rotated\_at | timestamptz | Yes | now() | — | When the session ID was last renewed. Renewed every 15 minutes. |
| expires\_at | timestamptz | Yes | now() \+ 8 hours | — | The session ends here even if the user is active. Never moves. |
| revoked\_at | timestamptz | No | NULL | — | When the user signed out. Empty means not signed out. |

## auth\_tokens

One row per email confirmation link.

| Column | Type | Required | Default | Key | Description |
| :---- | :---- | :---- | :---- | :---- | :---- |
| id | uuid | Yes | gen\_random\_uuid() | Primary key | The row’s ID. Not the value in the link. |
| user\_id | uuid | Yes | — | Foreign key: users.id | Whose link it is. A user has at most 1 working link at a time. |
| token\_hash | varchar(64) | Yes | — | Unique | SHA-256 hash (64 hex characters) of the token in the link. |
| created\_at | timestamptz | Yes | now() | — | When the link was made. |
| expires\_at | timestamptz | Yes | now() \+ 30 minutes | — | When the link stops working. |
| used\_at | timestamptz | No | NULL | — | When the link confirmed the email. A used link no longer works. |
| invalidated\_at | timestamptz | No | NULL | — | When a newer link replaced this one. |

## Endpoints and Tables

| Endpoint | Tables | What it changes |
| :---- | :---- | :---- |
| POST /signup | users, auth\_tokens | Adds or updates a Pending user, turns off old links and adds a new one |
| POST /resend-verification | users, auth\_tokens | Turns off old links and adds a new one |
| GET /verify-email | auth\_tokens, users | Only reads |
| POST /verify-email | auth\_tokens, users | Sets used\_at, status and email\_verified\_at together |
| POST /signin | users, sessions | Adds a session |
| GET /session | sessions, users | Updates last\_active\_at, and renews the session ID when it is 15 minutes old |
| GET /profile | sessions, users | The same as GET /session, then reads the profile |
| POST /signout | sessions | Sets revoked\_at |

