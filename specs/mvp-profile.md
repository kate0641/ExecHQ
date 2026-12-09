# Profile — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home?tab=profile)). Profile holds her account and her settings: her name, email and title, the one email choice she has, her organization, and her data. From here she can download her data, sign out, or delete her account.

Who she is (her Positioning Statement, goals, strengths, impact and obstacles) lives on [Presence](/specs/mvp-presence), not here. Her resume and LinkedIn screenshots live in the [Library](/specs/mvp-library). Signing back in is [Login](/specs/mvp-login). The frame and her initials are in [Shared behaviour and navigation](/specs/mvp-shared).

Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:**

- Her initials, at the top right on every page. This is the only way in: Profile is in neither the rail nor the menu.

The address is `?tab=profile`.

**Out:**

- **Go to Presence:** Presence.
- **Sign out:** the signed-out screen (5.3), then **Sign back in** goes to Login.
- **Delete:** the delete dialog (5.4), then the deleted screen.

---

## 2. Layout by size

The same on every size: one column of groups. Each group has a heading, then rows. Each row has a label, its value under it, and its action at the right.

| | Phone and tablet | Desktop |
| --- | --- | --- |
| Heading | **Profile**, level one, and "Your account and your settings." | **Profile**, under the logo, in the main column beside the rail |
| Groups | Level-two headings | Level-three headings |
| The account form | One field a row | Fields across the width |

Top to bottom:

1. the pointer to Presence
2. Your account
3. Email
4. Your organization
5. Your data

---

## 3. The pointer to Presence

A card:

- the Presence icon
- **Who you are lives on Presence**
- "Your Positioning Statement, goals, strengths, impact and obstacles, with Edit on each."
- **Go to Presence** (secondary button)

---

## 4. The groups

### 4.1 Your account

**Edit** at the top right, named "Edit your account".

| Row | Shows |
| --- | --- |
| Name | Her first and last name, or "Add your name" |
| Email | Her email |
| Current title | Her title, or "Not added" |

Her title is the same "role today" Presence shows on her Positioning Statement. Changing it in one place changes it in the other.

**Edit** opens the fields in place of the rows, with focus on the first:

| Field | Required | Message |
| --- | --- | --- |
| First name | Yes | Add your first name. |
| Last name | Yes | Add your last name. |
| Email | Yes | Add your email. / Check your email. It should look like name@example.com. |
| Current title (optional) | No | "As you’d say it yourself. Never your employer." |

- **Save** checks the fields.
  - **With errors:** each shows under its field.
  - **Without:** it saves, closes the fields and says "Saved."
- **Cancel** closes without saving.
- **Focus** goes back to Edit either way.
- **A message clears** as soon as she types in its field.

### 4.2 Email

One row, **Moves and follow-ups**: "A question after you use something, and a nudge when a move is due." A switch at the right turns it on or off.

Under the row, a line says what changed: "Moves and follow-ups emails: on." or "… off." Before any change it says "ExecEngine sends these by email. There are no app or push notifications."

### 4.3 Your organization

**When she joined through an organization:**

| Row | Shows |
| --- | --- |
| Membership | The organization's name, and "Joined *date*" under it |
| Access code | `•••• •••• 7Q2K`: only the last four show. Read aloud as "ending 7Q2K". Under it: "It linked your account to the program when you signed up." |
| What it sees | "Totals for the whole group, refreshed weekly." |
| What stays private | "Your name, email and role. Your Positioning Statement, drafts, pitches and Signal Picture." |

**When she didn't:** one row, Membership: "None", with "You are not part of an organization. This account is yours alone."

Nothing in this group can be changed.

### 4.4 Your data

**Download your data:** "Everything you’ve made and everything you've shared with ExecEngine, as a PDF."

- **Download** starts it.
- The button reads "Downloading…" and is held for 2 seconds.
- The line under the group says "Your data is downloading as a PDF."

**Sign out:** "On this browser."

- **Sign out** signs her out at once, with no confirmation (5.3).

**Delete account**, its label in the danger colour: "Removes your Positioning Statement and everything you’ve made."

- **Delete** (named "Delete your account") opens the delete dialog (5.4).

---

## 5. Ending

### 5.1 The delete dialog

A dialog: a sheet on the phone and tablet, centred on the desktop. Titled **Delete your account**: "This removes everything below, straight away. It can’t be undone."

**The list:**

- "Your account and *her email*"
- "Your direction and onboarding answers"
- "Your *n* drafts" ("Your draft" for one), when she has any
- "Your Loop record"

**Want a copy first? Download**: the same download as 4.4.

**The buttons:**

- **Delete my account:** deletes it and shows the deleted screen.
- **Keep my account:** closes the dialog. So do Escape and a tap outside.

### 5.2 The deleted screen

The whole page becomes:

- **Your account is deleted** (focus moves to it)
- "Everything on the list is gone. If you come back, you’ll start fresh."
- **Reset this page:** prototype only; it brings Profile back.

In production she is signed out and the account is gone. The screen offers no way back in, only a way to start fresh from onboarding.

### 5.3 The signed-out screen

The whole page becomes:

- **You’re signed out** (focus moves to it)
- "We’ll email you a login code when you want to sign back in."
- **Sign back in:** goes to Login.

---

## 6. States

| What | State | What shows |
| --- | --- | --- |
| Account | Reading | Three rows; Edit. |
| Account | Editing | Four fields; Save, Cancel. |
| Account | An error | Message under its field. |
| Account | Saved | "Saved." |
| Account | No name / no title | "Add your name" / "Not added". |
| Email | Before a change | "ExecEngine sends these by email…" |
| Email | After a change | "… emails: on." / "… emails: off." |
| Organization | Member / none | As 4.3. |
| Data | Downloading | "Downloading…", held; "Your data is downloading as a PDF." |
| Delete dialog | Open | The list; Download; Delete my account; Keep my account. |
| Page | Signed out | "You’re signed out"; Sign back in. |
| Page | Deleted | "Your account is deleted"; Reset this page. |

---

## 7. Accessibility

- **Headings.** **Profile** is the page's heading on the phone and tablet. Each group is a heading under it. On desktop the logo is level one, so all of these move down a level.
- **Named buttons.** Edit and Delete say what they act on: "Edit your account", "Delete your account".
- **The switch** is labelled "Moves and follow-ups", and its change is announced in the line under it.
- **The access code's dots** are hidden from screen readers, which hear "ending 7Q2K".
- **Messages.** Field errors are tied to their fields and announced. "Saved." and the download line are announced politely.
- **The delete dialog** is modal: Tab stays inside, Escape closes it, and focus returns to Delete.
- **After signing out or deleting**, focus moves to the new heading.

---

## 8. Data

**Reads:**

- her name, email and title (shared with Presence)
- her email choice
- her organization, when she joined, her access code's last four, and what it sees
- how many drafts she has

**Writes:**

| What | When |
| --- | --- |
| First name, last name, email | Save |
| Title (her role today) | The same Save. Shared with Presence. |
| Moves and follow-ups email, on or off | The switch |
| Her session ended | Sign out |
| Her account and everything in it, deleted | Delete my account |

---

## 9. Open questions

- **Changing her email.** Saving a new email changes it at once. Production should confirm the new address with a code first, as onboarding does. The messaging sheet already says "email change by code".
- **Sign out has no confirmation.** The copy for a "Sign out?" dialog ("Next time, we’ll email a login code to…", Stay signed in) exists but isn't used. Should it ask?
- **The delete list's words are out of date.** "Your direction and onboarding answers" should be "Your Positioning Statement and onboarding answers". "Your Loop record" is an internal name she has never seen: it should say what it is, for example "Your logs and Signal Picture".
- **The draft count.** On the desktop the delete list counts only older records, not her Workshop drafts, so it can say no drafts when she has some. The phone counts both. It should count everything in her Library.
- **What the PDF holds.** "Everything you’ve made and everything you've shared." What goes in it, and how is it delivered: downloaded at once, or emailed when ready?
- **The organization.** Can she leave an organization, or join one later with a code? Who does she contact if the access code was wrong?
- **"What it sees."** "Totals for the whole group, refreshed weekly" must match the Admin Dashboard exactly, and Login's "Only you see this". Check it against the Admin Dashboard spec.
- **Mixed apostrophes.** "everything you've shared" uses a straight apostrophe where the rest of the copy uses a curly one.

---

## Prototype versus production

- **The sample member** is Maya Chen, in the Northgate Leadership Program, who joined the day before Day 1.
- **Download** makes no file: it only shows "Downloading…".
- **Sign out and Delete** only change this page. Nothing is signed out or deleted, and Reset this page brings Profile back.
- **Saving the account** keeps it in this browser only. Production saves it to her account, and confirms a new email first.
