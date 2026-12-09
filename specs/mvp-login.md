# Login — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/login)). It covers how a member who already has an account gets back in: an emailed code, Google or Apple. It ends on Home.

It is the approved Login (Concept 1 — Open page), brought back for the MVP with two changes:

- **On desktop it is one centred screen**, like the MVP's onboarding Welcome, instead of two panels side by side.
- **It joins the MVP:** sign-in lands on the MVP's Home, and the ways to start go to the MVP's onboarding.

Everything else is as the old [Login spec](/specs/login) decided. That spec is kept as history.

The page frame, the green success bar and what is kept between visits are in [Shared behaviour and navigation](/specs/mvp-shared). Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. What it is

There is no password. A member signs in one of three ways:

1. **An emailed code (the main way).** She enters her email, ExecEngine sends a 6-digit code, and she types it in.
2. **Google.**
3. **Apple.**

It opens with the same dark panel, line and promise as onboarding's Welcome, so a returning member and a new one see one product.

What it deliberately does not do:

- **Reveal who has an account.** The code screen says the same thing whether or not an account exists for the address.
- **Show any career detail.** The email's subject and preview say nothing about her career, so nothing private shows on a lock screen.
- **Offer a password,** "forgot password", or any sign-in beyond Google and Apple.

---

## 2. Ways in and out

- **In:**
  - Onboarding's Welcome: "Already have an account? **Log in**".
  - Profile's signed-out screen: **Sign back in**.
  - Any signed-in page when she is not signed in.
- **Out, signed in:** Home, in whatever state her account is in. "Logged in." is announced.
- **Out, new here:** "New to ExecEngine? **Start here**" and "That's a different account" → **Start fresh** both go to the start of [Onboarding](/specs/mvp-onboarding).

---

## 3. Layout by size

No header, no navigation, no footer.

| | Phone | Tablet | Desktop |
| --- | --- | --- | --- |
| Arrangement | Dark panel on top, a white sheet rising over it from the foot | Same as the phone | **One dark page, edge to edge.** The wordmark and the line sit centred at the top. The white sheet sits in the middle under them. |
| Dark panel | Fills what the sheet leaves: wordmark at the top, the line under it | 18rem tall; wordmark 5rem from the top | The whole page |
| Sheet | As tall as its content, at the foot, with rounded top corners | Fills the rest, with rounded top corners | At most 36rem wide, all corners rounded, with padding all round |
| Sign-in column | Screen width less 24px each side | At most 28rem, centred | Fills the sheet |
| Privacy line | At the foot of the sheet | At the foot of the sheet | At the foot of the sheet |

On desktop the dark page has large padding (48px top and bottom, 32px each side), and the wordmark, line and sheet are centred together down the page.

On the phone the dark panel runs under the status bar, so the status bar switches to its light tone.

**The compact panel.** After the first screen (the code screen, "That code has expired" and "That's a different account"), the dark panel on phone and tablet shrinks to a short band with only the wordmark, and the sheet fills the rest. This keeps the form in reach of her thumb. Desktop doesn't change.

---

## 4. Elements and behaviour

### 4.1 The first screen

In the dark panel: the **ExecEngine** wordmark and **"Part executive coach, part advisor, part confidant."** in italic serif. On desktop the line is set larger.

In the sheet, top to bottom:

1. **Welcome back** (small label), then the heading **Log in to ExecEngine**.
2. "Built exclusively around your goals, your ambitions and your path forward." This is onboarding Welcome's line, from the same place in the copy.
3. **Your email**: a pill-shaped field.
4. **Keep me logged in on this device**: a checkbox, ticked to start with.
5. **Log in**: a full-width primary button.
6. **or**, with a thin line either side.
7. **Continue with Google** and **Continue with Apple**: full-width secondary buttons with their marks.
8. **New to ExecEngine? Start here.**
9. At the foot: a lock icon, "Private to you." and **Learn more**.

**Log in** (or Enter):

- The email is checked for shape only.
- Empty: "Enter your email address to get a login code."
- Malformed: "That doesn’t look like an email address. Check it and try again."
- An error sits under the field and clears as soon as she types.
- A valid address goes to the code screen, whether or not an account exists for it.

**Keep me logged in**: ticked, she stays signed in on this device for 30 days. Unticked, the sign-in ends when the browser closes.

### 4.2 The code screen

- Heading: **Enter your code**
- "If there’s an account for *her address*, we’ve sent a 6-digit code. It works for 10 minutes."
- Six boxes, one field, labelled "Type the code from the email." A pasted code fills all six.
- **Send it again** (after 30 seconds) and **Use a different address**.
- "Nothing arrived? Check your junk folder. **Can’t get into that inbox?**"

Behaviour:

- **It checks the code as soon as the sixth digit is in.** There is no Continue button.
- **A right code** signs her in and goes to Home.
- **A wrong code** shows "That code doesn’t match. Check the latest email and try again." under the boxes. It clears the boxes and puts the cursor back in the first box. After **five** wrong tries the code stops working and she sees "That code has expired".
- **The code** is six digits, works for 10 minutes, and works once. A new code stops the old one working.
- **Send it again** shows "Send it again in *n*s" for the first 30 seconds, then becomes a link. Pressing it sends a new code, clears the boxes, restarts the 30 seconds and announces "Sent again."
- **Use a different address** goes back to the first screen.
- **Can’t get into that inbox?** opens the recovery screens (4.6).

The email: subject "Your login code", preview "Here’s the code you asked for." Inside it says "Type this code in ExecEngine to log in:", then the code in two groups of three, then "This code works for 10 minutes and only once. If you didn’t ask for it, you can ignore this email. No one can log in without it." There is no button or link in it.

### 4.3 "That code has expired"

Reached when the code is older than 10 minutes or has had five wrong tries.

- Heading: **That code has expired**
- "Login codes work for 10 minutes and only once. We can send a new one to *her address*."
- **Send a new code** (full width): back to the code screen with a new code.
- **Use a different address**: back to the first screen.

### 4.4 Google and Apple

The button opens the provider's own window, where she picks an account. ExecEngine compares the address it returns with the address on her account.

- **It matches:** she is signed in and goes to Home.
- **It doesn't match:** **That’s a different account**: "No ExecEngine account uses that address. Log in with the email you used when you joined, or start fresh." Then **Log in with my email** (back to the first screen) and **Start fresh** (to onboarding).

Two cases always land on "different account":

- **A work Google account**, when she joined with her personal address. ExecEngine only compares addresses. It never guesses which is personal.
- **Apple’s Hide My Email.** The relay address can't match her account's. She logs in by email instead.

### 4.5 "Learn more" (privacy)

Opens **Only you see this**, with three lines, each marked with a cross:

- **Your organization:** If you joined through your organization, it sees only totals for the whole group. Never you or your work.
- **Your colleagues:** Nothing is shared with the people you work with.
- **Your network:** Nothing is posted, and no one is told you’re here.

**Got it** closes it. It must stay true to what the Admin Dashboard shows (see the Admin Dashboard spec).

### 4.6 "Can’t get into that inbox?"

Self-service through her backup email, added in Profile (see [Profile](/specs/mvp-profile)), and the support team when she has none. Nothing on any of these screens says whether her account has a backup, so no one can find that out from Login.

**Can’t get into that inbox?**

- "If you added a backup email in Profile, we can send a code there. Then you choose a new email to log in with."
- **Send a code to my backup email** (full width), then two links: **No backup email?** and **Back to my code** (back to the code screen).

**Enter the code from your backup email**

- "If the account for *her address* has a backup email, we’ve sent a 6-digit code to it. It works for 10 minutes."
- The code boxes, labelled "Type the code from your backup email.", working as on the code screen: checked at the sixth digit, a wrong code clears them, five wrong tries show "That code has expired".
- **Send it again** (after 30 seconds) and **No backup email?**
- The email is **Your recovery code** (in the in-app messages sheet).

**Choose your new email**

- "This becomes the email you log in with. We’ll send a code to it, to make sure it’s yours."
- One field, **New email**, and **Send a code**. The first screen's two messages apply, and one more: "That’s the email you can’t get into. Use a different one."

**Confirm your new email**

- "We’ve sent a 6-digit code to *the new address*. It works for 10 minutes."
- The code boxes ("Type the code from the email."), **Send it again** and **Use a different address** (back to Choose your new email).
- The right code changes her main email, signs her in and goes to Home, announcing "Logged in. Your email is now *the new address*. We’ve let your old address and your backup know." **Your main email changed** goes to both.

**No backup email?** opens a dialog: "Write to support@execengine.com from any address. Our support team checks details only you would know, then moves your account to a new email. Both addresses are told when it changes." **Close** closes it.

### 4.7 Dialogs

The provider windows, Learn more and No backup email? all work the same way:

- A sheet rising from the foot on phone and tablet, and a centred dialog on desktop. At most 85% of the screen's height and 68ch wide.
- Modal: the page behind is inert. Focus moves into it, Tab stays inside, and focus returns to what opened it on close.
- The ×, Escape, a tap outside and the dialog's own button all close it.
- It rises over 240ms, or appears at once with reduced motion.

---

## 5. States

| Screen | State | What shows |
| --- | --- | --- |
| First | Empty | Field empty; Keep me logged in ticked. |
| First | Error | Message under the email field. |
| Code | Waiting | Six empty boxes; "Send it again in *n*s". |
| Code | Can resend | "Send it again" as a link. |
| Code | Wrong | Error under the boxes; boxes cleared; cursor in the first. |
| Code | Resent | Boxes cleared; "Sent again." announced. |
| Expired | — | Heading, line, Send a new code, Use a different address. |
| Different account | — | Heading, line, Log in with my email, Start fresh. |
| Can’t get into that inbox? | — | Heading, line, Send a code to my backup email, No backup email?, Back to my code. |
| Backup code | As Code | Six boxes; Send it again; No backup email? |
| New email | Empty / error | New email field; Send a code; message under the field. |
| New email's code | As Code | Six boxes; Send it again; Use a different address. |
| Any later screen, phone and tablet | Compact | Dark panel shrunk to a band with the wordmark. |
| Dialog open | — | Page inert behind it. |

---

## 6. Accessibility

- One level-one heading per screen, the screen's title. "Welcome back" is a label, not a heading.
- When the screen changes, focus moves to its heading (never on first load), with a visible focus ring from the keyboard.
- Every field has a visible label. The code boxes have one group label ("Type the code from the email.") and a name ("Six-digit code from the email"). A screen reader reads the code digit by digit.
- Errors sit under their field, are tied to it, mark it invalid, are announced, and don't rely on colour.
- Tab order follows reading order: email, Keep me logged in, Log in, Google, Apple, Start here, Learn more.
- A polite live region announces "Sent again." and "Logged in."
- Every control has a target of at least 44 by 44 pixels at every size. Text links get an invisible 44px-tall target, and no two overlap.
- Contrast holds on the dark panel and the white sheet.
- The provider marks are decorative; the buttons carry the provider's name.

---

## 7. Data

- **Reads:** her account, by email address or by the address Google or Apple returns.
- **Writes:** her signed-in session on this device, lasting 30 days with Keep me logged in, or until the browser closes without it.
- **Through recovery,** her new main email, once its code is right.
- Nothing else. Signing in does not change anything she has saved.

---

## 8. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **"Wherever you work"** becomes "… so it always stays with you", as in onboarding.
- **Linking Google, Apple and email.** Not in V1. "That's a different account" sends her to the email code.
- **Keep me logged in** lasts 30 days.
- **What Login promises about her organization**. "Learn more" says "If you joined through your organization, it sees only totals for the whole group. Never you or your work." in place of "Your employer can't see that you have an account", which the Admin Dashboard's Joined count broke.
- **Recovery**. An optional backup email in Profile, confirmed by a code. "Can't get into that inbox?" sends a code to the backup, and she sets a new main email; both addresses are told when the main one changes. Without a backup, the support team checks details only she would know and moves the account.

---

## Prototype versus production

- **Nothing is sent.** About 1.6 seconds after she asks for a code, the prototype drops in a drawn phone notification ("New email from ExecEngine: Your login code."). Tapping it opens the drawn email in a sheet. Production sends a real email, and she opens her own mail app.
- **Any six digits sign in**, so a reviewer never needs the drawn email. 000000 shows the wrong-code error, and five wrong tries show the code expired. A code expires on time only when the drawn email's "Open it again after 10 minutes" is pressed. Production checks the code properly.
- **Google and Apple** open a stand-in window, each offering one account that matches and one that doesn't: a work Google account, or Apple's Hide My Email. In the prototype, notes on the stand-ins and on "That's a different account" say what is still to be decided. They are for reviewers and are not in the product. Production uses the providers' real windows, following their brand rules.
- **Signing in** goes to Home in whatever day the reviewer last picked. Production opens Home with her real account.
- **Nothing is stored.** Keep me logged in has no effect in the prototype.
- **Recovery** sends nothing and has no drawn email. Any six digits pass both codes, whether or not a backup was added in Profile. The new email replaces the sample's in this browser; production also sends Your main email changed.
