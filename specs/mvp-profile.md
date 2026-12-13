# Profile — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home?tab=profile)). Profile holds her account and her settings: her name, email and title, her organization, and her data. From here she can download her data, sign out, or delete her account.

Who she is (her Positioning Statement, goals, strengths, impact and obstacles) lives on [Presence](/specs/mvp-presence), not here. Her resume and LinkedIn screenshots live in the [Library](/specs/mvp-library). Signing back in is [Login](/specs/mvp-login). The frame and her initials are in [Shared behaviour and navigation](/specs/mvp-shared).

Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:**

- Her initials, at the top right on every page. This is the only way in: Profile is in neither the rail nor the menu.

The address is `?tab=profile`.

**Out:**

- **Go to Presence:** Presence.
- **Sign out:** "Sign out?" first, then the signed-out screen (5.3), then **Sign back in** goes to Login.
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
3. Your organization
4. Your data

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
| Backup email | Her backup email, or "Not added", over "If you can’t get into your main email, we send a code here so you can get back in." Its button is **Add**, or **Change** when she has one. |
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
  - **With a new email:** her name and title save, but the email doesn't change yet. In place of the fields: **Confirm your new email**, "We’ve sent a 6-digit code to *the new address*. Your email changes once you enter it. The code works for 10 minutes." Then the code boxes ("Type the code from the email."), **Send it again** and **Keep my current email**. Focus goes to the code.
    - **The right code:** the email changes, and the line says "Saved. Your email is now *the new address*. We’ve let your old address know too." The **Your main email changed** email goes to her old address and her backup.
    - **A wrong code:** the boxes clear and "That code doesn’t match. Check the latest email and try again." shows under them.
    - **Send it again:** a new code goes out, and the line says "Sent again."
    - **Keep my current email:** nothing more changes: "Saved. Your email is still *her email*."
- **Cancel** closes without saving.
- **Focus** goes back to Edit either way.
- **A message clears** as soon as she types in its field.

#### The backup email

Optional. If she can't get into her main email, Login sends a code here so she can get back in (see [Login](/specs/mvp-login)). It is edited on its own row, not with Edit.

- **Add** (named "Add a backup email") or **Change** ("Change your backup email") opens one field in place of the row, focused: **Backup email**, "A personal address you can always get into. Not the one you log in with.", holding her backup if she has one. Under it, **Send a code** and **Cancel**, and, if she has one, a **Remove backup email** link.
- **Send a code** checks the field:
  - Empty: "Enter an email, or cancel."
  - Not an email: "Check the email. It should look like name@example.com."
  - Her main email: "That’s the email you log in with. Use a different one."
  - The backup she already has: it closes and says "Saved. Nothing changed."
  - Otherwise: **Confirm your backup email**, "We’ve sent a 6-digit code to *the address*. It’s added once you enter it. The code works for 10 minutes." Then the code boxes ("Type the code from the email."), **Send it again** and **Don’t add it**. Focus goes to the code.
- **The right code:** it's added: "Saved. Your backup email is *the address*."
- **A wrong code, Send it again:** as for a new main email.
- **Don’t add it:** "Your backup email wasn’t changed."
- **Remove backup email:** it goes at once, with no dialog, since she can add it again: "Removed. Without a backup email, our support team can still help you get back in."
- **Cancel** closes without a message.
- **Focus** goes back to Add or Change when it closes. Its messages show on the group's line under Your account.

### 4.2 Your organization

**When she joined through an organization:**

| Row | Shows |
| --- | --- |
| Membership | The organization's name, and "Joined *date*" under it |
| Access code | `•••• •••• 7Q2K`: only the last four show. Read aloud as "ending 7Q2K". Under it: "It linked your account to the program when you signed up." |
| What it sees | "Totals for the whole group, refreshed weekly." |
| What stays private | "Your name, email and role. Your Positioning Statement, drafts, pitches and Signal Picture." |

**When she didn't:** one row, Membership: "None", with "You are not part of an organization. This account is yours alone."

**Leave the organization** (a member): the last row, "Your account and everything in it stay yours.", with **Leave** ("Leave *organization*").

- It asks first: "Leave *organization*?", "Your account and everything in it stay yours. *Organization* stops counting you in its totals. To join again, you’ll need an access code." **Leave** (a danger button) and **Stay a member**. Stay a member, Escape or a tap outside closes it and nothing changes.
- Leave takes her out of the organization. The group shows None, and announces "You’ve left *organization*. This account is yours alone." Focus goes to Join an organization.

**Join an organization** (not a member): under None, a button. It opens **Access code** ("From your program’s invitation email."), focused, with **Join** and **Cancel**.

- Empty, Join says "Enter your access code."
- Join links her to the organization the code belongs to, from today. The group shows it as a member's, with "Joined *today*", the code's last four, and "It linked your account to the program when you joined." It announces "You’ve joined *organization*. It sees only totals for the whole group." Focus goes to Leave.
- Cancel closes the field and focus returns to the button.
- In the prototype any code is taken, and it joins the sample program.

Nothing else in this group can be changed.

### 4.3 Your data

**Download your data:** "Everything you’ve made and everything you’ve shared with ExecEngine, as a PDF. A link comes by email when it’s ready." Its button is **Request**.

- **Download** starts it.
- The button reads "Downloading…" and is held for 2 seconds.
- The button reads "Requesting…" for a moment, and the line under the group says "Your PDF is being prepared. The link will go to *her email*."

**Sign out:** "On this browser."

- **Sign out** asks first: "Sign out?", "Next time, we’ll email a login code to *her email*.", with **Sign out** and **Stay signed in**. Stay signed in, Escape or a tap outside closes it and focus goes back to Sign out. Sign out goes to the signed-out screen (5.3).

**Delete account**, its label in the danger colour: "Removes your Positioning Statement and everything you’ve made."

- **Delete** (named "Delete your account") opens the delete dialog (5.4).

---

## 5. Ending

### 5.1 The delete dialog

A dialog: a sheet on the phone and tablet, centred on the desktop. Titled **Delete your account**: "This removes everything below, straight away. It can’t be undone."

**The list:**

- "Your account and *her email*"
- "Your Positioning Statement and onboarding answers"
- "Your *n* drafts" ("Your draft" for one), when she has any: every draft in her Library, at every size
- "Your logs and Signal Picture"

**Want a copy first? Download**: the same download as 4.3.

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
| Account | New email, waiting for its code | Confirm your new email; code boxes; Send it again, Keep my current email. |
| Account | New email confirmed | "Saved. Your email is now … We’ve let your old address know too." |
| Backup email | None / added | "Not added", Add / her backup, Change. |
| Backup email | Editing | Backup email field; Send a code, Cancel; Remove backup email if she has one. |
| Backup email | Waiting for its code | Confirm your backup email; code boxes; Send it again, Don’t add it. |
| Backup email | Added / removed | "Saved. Your backup email is …" / "Removed. …" |
| Account | No name / no title | "Add your name" / "Not added". |
| Organization | Member / none | As 4.2. |
| Data | Requested | "Requesting…", held; "Your PDF is being prepared. The link will go to *her email*." |
| Delete dialog | Open | The list; Download; Delete my account; Keep my account. |
| Page | Signed out | "You’re signed out"; Sign back in. |
| Page | Deleted | "Your account is deleted"; Reset this page. |

---

## 7. Accessibility

- **Headings.** **Profile** is the page's heading on the phone and tablet. Each group is a heading under it. On desktop the logo is level one, so all of these move down a level.
- **Named buttons.** Edit, Delete, Add and Change say what they act on: "Edit your account", "Delete your account", "Add a backup email", "Change your backup email".
- **The access code's dots** are hidden from screen readers, which hear "ending 7Q2K".
- **Messages.** Field errors are tied to their fields and announced. "Saved." and the download line are announced politely.
- **The delete dialog** is modal: Tab stays inside, Escape closes it, and focus returns to Delete.
- **After signing out or deleting**, focus moves to the new heading.

---

## 8. Data

**Reads:**

- her name, email and title (shared with Presence)
- her organization, when she joined, her access code's last four, and what it sees
- how many drafts she has

**Writes:**

| What | When |
| --- | --- |
| First name, last name, email | Save |
| Backup email | The right code; cleared by Remove backup email |
| Title (her role today) | The same Save. Shared with Presence. |
| Her organization, from today, and the code's last four | Join |
| Her organization taken away; her account kept | Leave |
| Her session ended | Sign out |
| Her account and everything in it, deleted | Delete my account |

---

## 9. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **No email settings.** ExecEngine's messages are in the web app only: no push, and no email but the codes and links she asks for. The Email group and its Moves and follow-ups switch are gone.
- **Sign out asks first.** "Sign out? Next time, we'll email a login code to …", with Stay signed in.
- **Download your data** holds everything: her answers, statement, signals, drafts, logs and files. A link comes by email when it's ready. *Not yet in the prototype.*
- **Getting back in.** An optional backup email, here, confirmed by a code. If she can't get into her main email, Login sends a code to the backup and she sets a new main one. Without a backup, the support team checks details only she would know and moves the account. Both addresses are told when the main one changes.
- **The organization.** She can join one later with a code, and leave one, both in Profile. Leaving keeps her account and everything in it.

**Still open:**

- **"What it sees."** "Totals for the whole group, refreshed weekly" must match the Admin Dashboard exactly. Check it against the Admin Dashboard spec.

---

## Prototype versus production

- **The sample member** is Maya Chen, in the Northgate Leadership Program, who joined the day before Day 1.
- **Download** makes no file: it only shows "Downloading…".
- **Sign out and Delete** only change this page. Nothing is signed out or deleted, and Reset this page brings Profile back.
- **Saving the account** keeps it in this browser only. Production saves it to her account.
- **The email code.** Any six digits but 000000 confirm a new email or a backup, and nothing is sent. Production sends the code to the new address and checks it, and sends Your main email changed.
- **The backup email** is kept in this browser only, apart from the rest of the account.
