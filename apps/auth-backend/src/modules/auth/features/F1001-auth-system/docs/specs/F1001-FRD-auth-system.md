# Feature Requirement Document: Auth System

## 1\. Overview

### 1.1 Summary

A new user creates an account with a name, an email and a password, and confirms the email from a link. After that they can sign in. Signing in opens a dashboard that shows only their own profile, and they can sign out from there.

### 1.2 Problem Statement

The site has no accounts today. It cannot tell one person from another, it cannot check that an email belongs to the person using it, and it has no private page to show them.

### 1.3 Goal

Give a person one safe path from sign-up to their own dashboard, and make sure nobody else can take over the account.

### 1.4 Non-Goals

This version does not include:

* Changing or resetting a password.  
* Creating or editing a profile. The profile shows only what sign-up already knows: name and email.  
* Managing devices, including signing out of other devices.  
* Admin pages and user roles.  
* Rate limits on sign-up, sign-in and resend.

## 2\. User Stories

The rows below are in dependency order: each story can start only once every story above it is either built or in progress. Each story is a full journey that can be tested from start to finish.

| ID | Title | Description | ACs | Serving FRs |
| :---- | :---- | :---- | :---- | :---- |
| F1001-US-1 | A new user can create an account and confirm their email | **As a new user, I want to sign up with my name, email and password and confirm my email, so I have an account I can sign in with.**1\. I enter my name, my email, my password and the password again.2\. If something is wrong, I am told what to fix and no account is created.3\. If my email already has a confirmed account, I am told so and asked to sign in.4\. I get a confirmation link by email.5\. My account is confirmed only when I choose to confirm it, not just by opening the link.6\. Once I confirm, my account is ready and I can sign in. | F1001-AC-1F1001-AC-2F1001-AC-3F1001-AC-4F1001-AC-13F1001-AC-14F1001-AC-19F1001-AC-24 | F1001-FR-1F1001-FR-2F1001-FR-3F1001-FR-4F1001-FR-5F1001-FR-6F1001-FR-15F1001-FR-16F1001-FR-17F1001-FR-18 |
| F1001-US-2 | A new user can get another confirmation link | **As a new user whose confirmation email is lost or expired, I want a new link, so I can still finish signing up.**1\. I can ask right after signing up, or when my link no longer works.2\. The new link works and the old one stops working.3\. Signing up again before I confirm also sends a new link, and my newest name and password are the ones that count.4\. I confirm with the new link and can then sign in. | F1001-AC-2F1001-AC-5F1001-AC-6F1001-AC-7F1001-AC-14F1001-AC-15F1001-AC-20F1001-AC-24 | F1001-FR-2F1001-FR-7F1001-FR-8F1001-FR-9F1001-FR-17F1001-FR-18F1001-FR-19F1001-FR-20 |
| F1001-US-3 | A confirmed user can sign in | **As a user with a confirmed account, I want to sign in with my email and password, so I can reach my dashboard.**1\. With the right email and password, I am signed in and my dashboard opens.2\. A wrong password and an unknown email show me the same message.3\. If I have not confirmed my email, I am asked to do that first. | F1001-AC-2F1001-AC-8F1001-AC-16F1001-AC-21F1001-AC-24 | F1001-FR-2F1001-FR-10F1001-FR-21 |
| F1001-US-4 | A signed-in user can see their profile on the dashboard | **As a signed-in user, I want my dashboard to show my profile, so I can see which account I am using.**1\. The dashboard shows only my profile: my name and email.2\. I only ever see my own profile.3\. I stay signed in when I refresh the page.4\. If I am not signed in, I am asked to sign in first.5\. If I am away for a while, or have been signed in for a long time, I am asked to sign in again. | F1001-AC-9F1001-AC-10F1001-AC-11F1001-AC-17F1001-AC-22F1001-AC-24 | F1001-FR-11F1001-FR-12F1001-FR-13F1001-FR-22F1001-FR-23 |
| F1001-US-5 | A signed-in user can sign out | **As a signed-in user, I want to sign out, so nobody else using this browser can open my account.**1\. I can sign out from my dashboard.2\. Signing out takes effect right away on the browser I am using.3\. After that, nobody can see my dashboard on this browser without signing in again.4\. I stay signed in on my other devices. | F1001-AC-2F1001-AC-12F1001-AC-18F1001-AC-23F1001-AC-24 | F1001-FR-2F1001-FR-14F1001-FR-24 |

## 3\. Functional Requirements

### 3.1 Backend API & Data Operations

This layer owns accounts, confirmation links, signing in and signing out. FRs are grouped below by the user story each one primarily serves. An FR serving more than one story sits once, under the lowest-numbered story it serves, with a one-line pointer from every other story it serves.

#### Serving F1001-US-1 — A new user can create an account and confirm their email

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-1 | **Check the sign-up details WHEN** a new user signs up, the system must check every detail before it creates an account or sends an email.1\. The name must not be empty.2\. The email must be a valid email address.3\. The password must be strong enough.4\. The two passwords must match.5\. If any detail is wrong, the user is told what to fix. No account is created and no email is sent.**EXAMPLE:** *Karim Hasan chooses a weak password. He is told that it does not meet the requirements, and no account is created.* | F1001-US-1 | F1001-AC-1 |  |
| F1001-FR-2 | **Protect users from other websites WHEN** another website tries to sign someone up, ask for a new link, confirm an email, sign someone in or sign someone out, the system must refuse it.1\. Only our own site can do these things.2\. A refused attempt changes nothing.3\. The other website is told that this is not allowed.**WHY:** Stops another website from doing these things in a user’s name.**EXAMPLE:** *A page on another website tries to sign Rahim out. The system refuses, and Rahim stays signed in.* | F1001-US-1F1001-US-2F1001-US-3F1001-US-5 | F1001-AC-2 |  |
| F1001-FR-3 | **Create a Pending account WHEN** a new user gives correct details and the email has no account yet, the system must create the account as Pending.1\. Nobody can read the password, not even our own team.2\. The system emails a confirmation link to that address.3\. The link works once, and only for a limited time.4\. The user is told to check their email.5\. A Pending account cannot sign in.**WHY:** The user must first prove that the email is theirs.**EXAMPLE:** *Sadia signs up with sadia@example.com. Her account is created as Pending, and she gets a link.* | F1001-US-1 | F1001-AC-3F1001-AC-19 |  |
| F1001-FR-4 | **Refuse a sign-up when the account already exists WHEN** someone signs up with an email that already has an Active account, the system must refuse the sign-up and leave that account as it is.1\. The user is told that the account already exists and is asked to sign in.2\. The name and password do not change.3\. No email is sent.4\. The answer is the same whether the password typed is the right one or not.**WHY:** A user who forgot that they have an account knows at once what to do.**EXAMPLE:** *Rahim signs up again by mistake. He is told that his account already exists, and he signs in with the password he already has.* | F1001-US-1 | F1001-AC-3 |  |
| F1001-FR-5 | **Check the link without using it up WHEN** a user opens a confirmation link, the system must check the link but not confirm the account yet.1\. The link must be the newest one sent, not used before, and still within its time limit.2\. The account must still be Pending.3\. Opening the link many times does not use it up.**WHY:** Some email programs open links on their own to scan them. That must not confirm an account.**EXAMPLE:** *Sadia opens a link after its time limit. She is told it is no longer valid.* | F1001-US-1 | F1001-AC-4F1001-AC-19 |  |
| F1001-FR-6 | **Confirm the email once WHEN** the user chooses to confirm their email, the system must check the link again and make the account Active.1\. The link counts as used from that moment.2\. The user is told that their email is confirmed.3\. If the link is no longer valid, nothing changes and the user is told that the link no longer works.**EXAMPLE:** *Sadia confirms and her account becomes Active. She tries the same link again and it is refused.* | F1001-US-1 | F1001-AC-4F1001-AC-19 |  |

#### Serving F1001-US-2 — A new user can get another confirmation link

F1001-FR-2 also serves this story. It sits under F1001-US-1.

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-7 | **Send a new link WHEN** a user asks for the confirmation email again, the system must replace the old link with a new one.1\. The email must be a valid email address.2\. If the account is Pending, a new link is sent and every older link stops working.3\. If the email has no account, or an Active one, no link is sent.4\. The user gets the same answer whether or not the email has an account.**WHY:** This answer does not show which emails have an account.**EXAMPLE:** *Sadia asks again. Link 1 stops working, and only link 2 makes her account Active.* | F1001-US-2 | F1001-AC-5F1001-AC-6F1001-AC-20 |  |
| F1001-FR-8 | **Handle a second sign-up on a Pending account WHEN** someone signs up with an email whose account is still Pending, the system must use the newest details.1\. The newest name and password replace the old ones.2\. A new link is sent and every older link stops working.3\. If the password changed, the email says so.4\. The user gets the same answer as for a new email.**WHY:** A user who forgot their first password can still finish. An owner who did not ask for the change knows not to confirm.**EXAMPLE:** *Rahim signs up again 2 days later with a new password. He confirms from the new link and signs in with the new password.* | F1001-US-2 | F1001-AC-7 |  |
| F1001-FR-9 | **Give one answer for every bad link WHEN** a link is wrong, too old, replaced or already used, the system must refuse it.1\. The user is only told that the link does not work.2\. The user is not told which of these problems it was.3\. A Pending account stays Pending.**EXAMPLE:** *A mistyped link and a used link get the same answer.* | F1001-US-2 | F1001-AC-6F1001-AC-20 |  |

#### Serving F1001-US-3 — A confirmed user can sign in

F1001-FR-2 also serves this story. It sits under F1001-US-1.

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-10 | **Check the sign-in details WHEN** a user tries to sign in, the system must check the email and password before it signs them in.1\. If the email or password is empty, the user is asked to fill in both.2\. If the email has no account or the password is wrong, the user is told that one of the two is wrong, but not which one.3\. If the password is right but the account is Pending, the user is asked to confirm their email first.4\. If the password is right and the account is Active, the user is signed in on that browser.**EXAMPLE:** *Rahim enters the right email and password and is signed in.* | F1001-US-3 | F1001-AC-8F1001-AC-21 |  |

#### Serving F1001-US-4 — A signed-in user can see their profile on the dashboard

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-11 | **Give only my own profile WHEN** a signed-in user opens the dashboard, the system must give the profile of that user and nobody else.1\. The profile holds only the name and email.2\. A user has no way to get another user’s profile.**EXAMPLE:** *Rahim can only ever see Rahim’s profile, even if he tries to ask for Sadia’s.* | F1001-US-4 | F1001-AC-9F1001-AC-22 |  |
| F1001-FR-12 | **Keep the user signed in, and end it on time WHILE** a user is signed in, the system must remember them on that browser until a time limit is reached.1\. Refreshing the page does not sign the user out.2\. The sign-in ends after a period without activity.3\. The sign-in also ends after a maximum time, even if the user is active.4\. After it ends, the user is told that their time has run out and is asked to sign in again.**EXAMPLE:** *Rahim leaves the page open and goes to lunch. On his next click he is asked to sign in.* | F1001-US-4 | F1001-AC-10F1001-AC-22 |  |
| F1001-FR-13 | **Stop a stolen sign-in from working WHILE** a user is signed in and active, the system must make sure that nobody can keep using a stolen sign-in.1\. The user notices nothing and stays signed in.2\. A stolen sign-in stops working quickly.3\. The user still has to sign in again when the maximum time is reached.**WHY:** Nobody else should be able to keep using a user’s account.**EXAMPLE:** *Someone steals Rahim’s sign-in. It soon stops working for them, and Rahim keeps using his page.* | F1001-US-4 | F1001-AC-11 |  |

#### Serving F1001-US-5 — A signed-in user can sign out

F1001-FR-2 also serves this story. It sits under F1001-US-1.

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-14 | **Sign the user out WHEN** a user signs out, the system must sign them out on that browser at once.1\. The old sign-in stops working, even for someone who stole it.2\. The system records when the user signed out.3\. The user’s other devices stay signed in.4\. The user is told that they are signed out.5\. If the user was already signed out, the answer is the same and nothing changes.**WHY:** Nobody should be able to use the account after sign-out.**EXAMPLE:** *Rahim signs out on his laptop. The laptop is signed out, and his phone stays signed in.* | F1001-US-5 | F1001-AC-12F1001-AC-23 |  |

### 3.2 Frontend UI & User Interactions

This layer owns the sign-up, email, sign-in and dashboard screens. FRs are grouped the same way as §3.1.

#### Serving F1001-US-1 — A new user can create an account and confirm their email

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-15 | **Show the Sign-up form WHILE** a user is on the Sign-up page, the system must show a form that helps them choose a good password.1\. The user gives a name, an email and a password, and enters the password again.2\. The user can see what makes a password strong enough, and what is still missing.3\. The user can then create the account.**EXAMPLE:** *Sadia types a weak password and sees what is missing. She makes it stronger and sees that it is good enough.* | F1001-US-1 | F1001-AC-13F1001-AC-19 |  |
| F1001-FR-16 | **Show why a sign-up was refused WHEN** a sign-up is refused, the system must show the user why and what to do next.1\. Each problem is shown with the detail it is about.2\. The user does not have to type the name or email again.3\. If the account already exists, the user is told so and can go to sign in from there.**EXAMPLE:** *Karim types two different passwords and is told that they are not the same.* | F1001-US-1 | F1001-AC-13 |  |
| F1001-FR-17 | **Tell the user to check their email WHEN** a sign-up is accepted, the system must tell the user to check their email.1\. The user is told that a link was sent and works only for a limited time.2\. The user can ask for a new link.3\. A user who signs up again before confirming gets the same answer.**EXAMPLE:** *Sadia signs up and is told to check her email for the link.* | F1001-US-1F1001-US-2 | F1001-AC-14F1001-AC-19 |  |
| F1001-FR-18 | **Confirm only when the user chooses to WHEN** a user opens the link from the email, the system must show whether the link is valid.1\. If the link is valid, the user can confirm their email.2\. Opening the link alone does not confirm the account.3\. If the link is not valid, the user is told so and cannot confirm.4\. After confirming, the user is told that it worked and can sign in.**EXAMPLE:** *Sadia confirms her email, is told that it worked, and can sign in.* | F1001-US-1F1001-US-2 | F1001-AC-14F1001-AC-19 |  |

#### Serving F1001-US-2 — A new user can get another confirmation link

F1001-FR-17 also serves this story. It sits under F1001-US-1.  
F1001-FR-18 also serves this story. It sits under F1001-US-1.

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-19 | **Let the user ask for a new link WHILE** a user is waiting for the email or has a link that no longer works, the system must let them ask for a new link.1\. The user gives their email and asks for the link.2\. If the email is not valid, the user is told so.3\. If the email is valid, the user is told to check their email.**EXAMPLE:** *Sadia asks for a new link and is told to check her email.* | F1001-US-2 | F1001-AC-15F1001-AC-20 |  |
| F1001-FR-20 | **Explain a link that no longer works WHEN** a link is refused, the system must tell the user and offer a way forward.1\. The user is told that the link no longer works.2\. The user can ask for a new link.**EXAMPLE:** *Karim opens a link that is 2 days old. He asks for a new one right away.* | F1001-US-2 | F1001-AC-15F1001-AC-20 |  |

#### Serving F1001-US-3 — A confirmed user can sign in

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-21 | **Let the user sign in and open the dashboard WHEN** a user tries to sign in, the system must show the result.1\. If the sign-in works, the dashboard opens.2\. If the sign-in is refused, the user stays on the page and is told the reason (F1001-FR-10).3\. A user without an account can go to sign-up from here.**EXAMPLE:** *Rahim enters the right email and password and sees his dashboard.* | F1001-US-3 | F1001-AC-16F1001-AC-21 |  |

#### Serving F1001-US-4 — A signed-in user can see their profile on the dashboard

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-22 | **Show only the profile on the dashboard WHEN** the dashboard opens, the system must show the user’s profile.1\. The profile shows only the user’s name and email.2\. The user can sign out from here.3\. The dashboard shows nothing else.**EXAMPLE:** *Rahim sees his name, Rahim Uddin, and his email, rahim@example.com.* | F1001-US-4 | F1001-AC-17F1001-AC-22 |  |
| F1001-FR-23 | **Send signed-out users to Sign in WHEN** a user who is not signed in opens the dashboard, the system must open the Sign-in page instead.1\. No profile details are shown.2\. If the user was signed in before and the time ran out, the user is told so and asked to sign in again.3\. After signing in, the user sees the dashboard.**EXAMPLE:** *After a long break, Rahim’s next click takes him to Sign in. He signs in and sees his dashboard again.* | F1001-US-4 | F1001-AC-17F1001-AC-22 |  |

#### Serving F1001-US-5 — A signed-in user can sign out

| ID | Requirement | User Story | Verified By | Reference |
| :---- | :---- | :---- | :---- | :---- |
| F1001-FR-24 | **Let the user sign out from the dashboard WHEN** the user signs out, the system must show the result.1\. If it works, the user is told so and sees the Sign-in page.2\. After that, going back does not show the profile.3\. If it fails, the user stays on the dashboard and is asked to try again.**EXAMPLE:** *Rahim signs out and sees the Sign-in page. He goes back and does not see his profile.* | F1001-US-5 | F1001-AC-18F1001-AC-23 |  |

## 4\. Acceptance Criteria

### 4.1 Backend ACs (API & Data Operations)

ACs are grouped below by the user story their FRs serve, mirroring §3.1. An AC verifying FRs that serve more than one story sits once, under the lowest-numbered story among them, with a one-line pointer from every other story it touches.

#### Serving F1001-US-1 — A new user can create an account and confirm their email

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-1 | F1001-FR-1 | Sign-up details | A user tries to sign up with an empty name, a wrong email, a weak password, and two different passwords | Each time, the user is told what to fix. No account is created and no email is sent. | Backend check — wrong sign-up details |
| F1001-AC-2 | F1001-FR-2 | Signing up, asking for a new link, confirming an email, signing in and signing out | Each one is tried from another website | Each one is refused and nothing changes. | Backend check — other websites are refused |
| F1001-AC-3 | F1001-FR-3F1001-FR-4 | A new email and an email with an Active account | Someone signs up with each one, and tries the Active one with its own password and with a different password | The new email gets a Pending account and a link, and nobody can read its password. For the Active one, the user is told both times that the account already exists and is asked to sign in. That account is unchanged and no email is sent. | Backend check — new and existing email |
| F1001-AC-4 | F1001-FR-5F1001-FR-6 | A valid link | It is opened twice, then confirmed twice. A link that is too old is opened and confirmed too | Opening it leaves the account Pending. The first confirm makes it Active. The second is refused. The link that is too old is refused, and its account stays Pending. | Backend check — a link works only once |

#### Serving F1001-US-2 — A new user can get another confirmation link

F1001-AC-2 also covers this story. It sits under F1001-US-1.

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-5 | F1001-FR-7 | A wrong email, an email with no account, and an email with an Active account | A new link is asked for with each one | With the wrong email, the user is told that it is not valid. The other two get the same answer as a Pending account, and no confirmation link is sent. | Backend check — asking for a new link |
| F1001-AC-6 | F1001-FR-7F1001-FR-9 | A Pending account with link 1 | A new link is asked for, then link 1 and link 2 are used. A mistyped link, one that is too old, and link 2 again are tried too | Link 1 is refused and the account stays Pending. Link 2 makes it Active. Every refused link gets the same answer, and the user is not told what was wrong with it. | Backend check — a new link replaces the old one |
| F1001-AC-7 | F1001-FR-8 | A Pending account | The user signs up again with the same password, then with a different name and password | Each time, the answer is the same as for a new email. When the password changed, the email says so. A new link replaces the old one, the newest name is kept, and only the newest password signs in after confirming. | Backend check — second sign-up |

#### Serving F1001-US-3 — A confirmed user can sign in

F1001-AC-2 also covers this story. It sits under F1001-US-1.

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-8 | F1001-FR-10 | An Active and a Pending account | A user tries to sign in with nothing filled in, a wrong password, an unknown email and the right password | Nothing filled in: the user is asked to fill in both. Wrong password or unknown email: the same answer, without saying which one is wrong. Pending with the right password: the user is asked to confirm their email first. Active with the right password: the user is signed in. | Backend check — every sign-in result |

#### Serving F1001-US-4 — A signed-in user can see their profile on the dashboard

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-9 | F1001-FR-11 | Two signed-in users, A and B | A asks for their own profile, then for B’s profile | A only ever gets A’s own name and email. | Backend check — own profile only |
| F1001-AC-10 | F1001-FR-12 | A user who was active recently, one with no activity for too long, one signed in for longer than the maximum time, and one who is not signed in | Each asks for their own profile | The recently active user is still signed in. The others are asked to sign in. | Backend check — sign-in time limits |
| F1001-AC-11 | F1001-FR-13 | An active user, and someone who stole that user’s sign-in earlier | Both try to see the user’s profile | The user stays signed in. The stolen sign-in no longer works. The user still has to sign in again when the maximum time is reached. | Backend check — stolen sign-in |

#### Serving F1001-US-5 — A signed-in user can sign out

F1001-AC-2 also covers this story. It sits under F1001-US-1.

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-12 | F1001-FR-14 | A user signed in on two browsers, A and B | A signs out, then A’s old sign-in and B are both tried, then A signs out again | A is signed out and the time is recorded. A’s old sign-in no longer works. B stays signed in. The second sign-out gets the same answer. | Backend check — sign out |

### 4.2 Frontend ACs (UI & User Interactions)

ACs are grouped below by the user story their FRs serve, mirroring §3.2. Tests that cover the backend and the frontend together are in §4.3.

#### Serving F1001-US-1 — A new user can create an account and confirm their email

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-13 | F1001-FR-15F1001-FR-16 | The Sign-up page | The user types a weak then a strong password, then tries to sign up with wrong details and with an email that already has an Active account | The user sees what the password still needs, and when it is strong enough. Each problem is shown with the detail it is about. The name and email stay filled in. For the existing account, the user is told so and can go to sign in. | Frontend check — sign-up form |
| F1001-AC-14 | F1001-FR-17F1001-FR-18 | A user opening a link, and a user who has just signed up | A valid and an invalid link are opened, and a new email and a Pending one are used to sign up | A valid link lets the user confirm, and confirms nothing by itself. An invalid link does not let them confirm. After both sign-ups, the user is told to check their email, and that the link works only for a limited time. | Frontend check — opening a link and signing up |

#### Serving F1001-US-2 — A new user can get another confirmation link

F1001-AC-14 also covers this story. It sits under F1001-US-1.

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-15 | F1001-FR-19F1001-FR-20 | A user waiting for the email, and one whose link no longer works | Each asks for a new link with a wrong email, then with a right one | With the wrong email, the user is told that it is not valid. With the right one, the user is told to check their email. | Frontend check — asking for a new link |

#### Serving F1001-US-3 — A confirmed user can sign in

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-16 | F1001-FR-21 | The Sign-in page | The sign-in is refused for each reason in F1001-FR-10, and a user without an account wants to sign up | After a refusal, the user stays on the page and is told the reason. A user without an account can go to sign-up from this page. | Frontend check — refused sign-in |

#### Serving F1001-US-4 — A signed-in user can see their profile on the dashboard

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-17 | F1001-FR-22F1001-FR-23 | The dashboard, signed in and signed out | It opens | Signed in: only the name and email, and a way to sign out. Signed out: the Sign-in page and no profile details. | Frontend check — dashboard profile |

#### 

#### Serving F1001-US-5 — A signed-in user can sign out

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-18 | F1001-FR-24 | A signed-in user on the dashboard | The user signs out. It works the first time and fails another time | When it works, the Sign-in page opens. When it fails, the user stays on the dashboard and is asked to try again. | Frontend check — signing out |

### 4.3 Cross-Cutting ACs (Full Journeys, Privacy)

Not grouped by user story. Each full-journey row checks the backend and the frontend of one story together. The privacy row applies to every story.

| ID | Requirement (FRs) | Given | When | Then | Validated By (Layer) |
| :---- | :---- | :---- | :---- | :---- | :---- |
| F1001-AC-19 | F1001-FR-3F1001-FR-5F1001-FR-6F1001-FR-15F1001-FR-17F1001-FR-18 | A new email with no account | The user signs up, opens the link from the email and confirms | The user is told to check their email, then that the email is confirmed, and can sign in. The account is Active. | Full journey check — sign-up to active account |
| F1001-AC-20 | F1001-FR-7F1001-FR-9F1001-FR-19F1001-FR-20 | A Pending account whose link is too old | The user opens the old link, asks for a new one, opens it and confirms | The user is first told that the old link no longer works. The new link then works, and the user can sign in with an Active account. | Full journey check — getting a new link when the old one is too old |
| F1001-AC-21 | F1001-FR-10F1001-FR-21 | A confirmed account | The user enters the right email and password | The sign-in succeeds and the dashboard opens. | Full journey check — sign-in to dashboard |
| F1001-AC-22 | F1001-FR-11F1001-FR-12F1001-FR-22F1001-FR-23 | A confirmed user who has just signed in | They view the dashboard, refresh it, and click again after the sign-in has ended | Their own profile shows and stays after the refresh. After the sign-in ends, the user is told that their time has run out. Signing in again opens the dashboard. | Full journey check — dashboard and staying signed in |
| F1001-AC-23 | F1001-FR-14F1001-FR-24 | A signed-in user on the dashboard | They sign out, go back, then sign in again | The user is told that they are signed out. Going back does not show the profile. Signing in again opens the dashboard. | Full journey check — sign out |
| F1001-AC-24 | All backend FRs | Everything the user sees, and every record kept | They are checked during all the tests above | No password, confirmation link or other secret is ever shown or kept in a record. The user is always told clearly when a detail is wrong. | Full journey check — privacy |

