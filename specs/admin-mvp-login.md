# Admin login — interaction spec

Admin Dashboard MVP, written 8 December 2026 from the built prototype ([open it](/admin-mvp/login)). It replaces the [archived Admin login spec](/specs/sponsor-login). The page is the same. Two things changed: the line on the dark panel, and What you can see, which now matches the [Admin Dashboard](/specs/admin-mvp-dashboard).

The Admin login is how a program admin gets in. It works like the member [Login](/specs/mvp-login): the same three ways in (an emailed code, Google or Apple), no password, and a code screen that says the same whether or not an account exists. This spec gives the whole page, and says where it differs from the member Login.

**What differs from the member Login:**

| | Member Login | Admin login |
| --- | --- | --- |
| Address | Her personal email | The **work email** ExecEngine set up when the program was agreed |
| New here | "New to ExecEngine? Start here" → onboarding | No sign-up: "Not set up yet? Your ExecEngine contact sends the invitation." |
| A provider address that doesn't match | "That’s a different account", with Start fresh | "That account isn’t set up", with no Start fresh |
| Privacy | "Only you see this": what her employer and network can't see | "What you can see": what the admin sees, totals only |
| Help | ExecEngine's support team | The admin's ExecEngine contact |
| Size | Phone, tablet and desktop | Web only |
| Signed in | Home | The Admin Dashboard |

Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:**

- Any admin page while not signed in.
- The Admin profile's **Sign out**.

**Out, signed in:** the Admin Dashboard. "Logged in." is announced. An admin with no cohort yet lands on the dashboard's setup.

---

## 2. Layout

Web only. No header, no navigation, no footer.

- **One dark page, edge to edge.** At the top, centred: the ExecEngine logo with "Enterprise" after it, and one serif line under it: "See how your leaders are showing up in the world."
- **A white sheet** in the middle, under them, at most 36rem wide, all corners rounded. It holds the screen's eyebrow, heading, line and controls.
- **The privacy line** sits at the foot of the sheet, on the first screen only.

---

## 3. The screens

### 3.1 The first screen

- **Eyebrow:** Welcome back
- **Heading:** **Log in to ExecEngine Enterprise**
- "Use the work email your ExecEngine contact set up for you."
- **Your work email** (a field, pill-shaped)
- **Keep me logged in on this computer** (a checkbox, ticked)
- **Log in** (full width)
- "or"
- **Continue with Google**, **Continue with Apple**
- "Not set up yet? Your ExecEngine contact sends the invitation."
- **At the foot**, with a lock: "Totals for your cohort. Never a participant. **Learn more**"

**Log in** checks the address:

| What she typed | Message under the field |
| --- | --- |
| Nothing | Enter your email address to get a login code. |
| Not an email | That doesn’t look like an email address. Check it and try again. |
| An email | Goes to the code screen. |

A message clears as soon as they type. The code screen is the same whether or not an account uses that address.

### 3.2 The code screen

As the member Login's (4.2):

- **Heading:** **Enter your code**
- "If there’s an account for *the address*, we’ve sent a 6-digit code. It works for 10 minutes."
- **Six boxes**, one field, labelled "Type the code from the email." A pasted code fills all six.
- **Send it again** (after 30 seconds) and **Use a different address**.
- "Nothing arrived? Check your junk folder. **Can’t get into that inbox?**"

**Behaviour:**

- **It checks the code as soon as the sixth digit is in.** There is no Continue button.
- **A right code** signs them in and goes to the dashboard.
- **A wrong code** shows "That code doesn’t match. Check the latest email and try again." It clears the boxes and puts the cursor in the first. After **five** wrong tries the code stops working: "That code has expired".
- **The code** is six digits, works for 10 minutes, and works once. A new code stops the old one working.
- **Send it again** shows "Send it again in *n*s" for 30 seconds, then becomes a link. It sends a new code, clears the boxes, restarts the wait and announces "Sent again."
- **Use a different address** goes back to the first screen.
- **Can’t get into that inbox?** opens the recovery dialog (3.6).

**The email** is the member Login's: subject "Your login code", from ExecEngine, the code in two groups of three, no button or link.

### 3.3 "That code has expired"

Reached when the code is older than 10 minutes or has had five wrong tries.

- **Heading:** **That code has expired**
- "Login codes work for 10 minutes and only once. We can send a new one to *the address*."
- **Send a new code** (full width): back to the code screen with a new code.
- **Use a different address**: back to the first screen.

### 3.4 Google and Apple

The button opens the provider's own window, where they pick an account. ExecEngine compares the address it returns with the work email on the admin's account.

- **It matches:** signed in; the dashboard.
- **It doesn't match:** **That account isn’t set up**: "No ExecEngine Enterprise account uses that address. Log in with the work email your ExecEngine contact set up." Then **Log in with my work email**, back to the first screen.

Two cases always land there:

- **A personal Google account**, not the work one.
- **Apple’s Hide My Email.** The relay address can't match. They log in by email instead.

### 3.5 Learn more: What you can see

A dialog, **What you can see**, with the same five rules and quote as the [Admin profile](/specs/admin-mvp-profile) (3.3):

- "Totals for the whole cohort. Never a participant, their Positioning Statement, drafts, pitches or Signal Picture."
- "Every figure but how many joined stays hidden until 10 or more participants are active in the dates you choose."
- "A signal in the Signal Picture shows only when 10 or more are behind it."
- "Figures update every Monday."
- "Exports carry the same totals, with no row for any person."

Then "What participants are told, in their own Profile:" and the quote from the member Profile. **Got it** closes it.

### 3.6 "Can’t get into that inbox?"

"Write to your ExecEngine contact from any address. They can check the email on your account, and send a new invitation if it has changed." **Close** closes it.

### 3.7 Dialogs

The provider windows, Learn more and the recovery dialog work the same way:

- A centred dialog.
- Modal: the page behind is inert. Focus moves into it, Tab stays inside, and focus returns to what opened it on close.
- The ×, Escape, a click outside and the dialog's own button all close it.
- It appears at once with reduced motion.

---

## 4. States

| Screen | State | What shows |
| --- | --- | --- |
| First | Ready | As 3.1. |
| First | An error | Message under the field. |
| Code | Waiting | Boxes; "Send it again in *n*s". |
| Code | Can resend | Send it again. |
| Code | Wrong code | Message; boxes cleared. |
| Expired | | Send a new code; Use a different address. |
| Not set up | | Log in with my work email. |
| Dialogs | Open | Provider window, What you can see, or the recovery dialog. |

---

## 5. Accessibility

- **Headings.** Each screen's heading is the page's level-1 heading. When the screen changes, focus moves to it (not on first load).
- **Fields.** The email field and the code boxes are labelled, and their errors are tied to them and announced.
- **Announcements.** "Sent again." and "Logged in." are announced politely.
- **Keyboard.** Everything works with the keyboard alone. Focus is visible on every control.
- **Learn more** and **Can’t get into that inbox?** are buttons, not links: they open dialogs.

---

## 6. Data

**Reads:** whether an admin account uses the address (never shown); the address a provider returns.

**Writes:**

| What | When |
| --- | --- |
| A login code, sent to the address | Log in, Send it again, Send a new code |
| The admin's session, kept on this computer when the box is ticked | A right code, or a matching provider account |

---

## 7. Open questions

- **The work email and Google or Apple.** Must the admin's work Google account be on the same domain as the work email? What if the organization doesn't use Google or Apple at all?
- **Who the ExecEngine contact is.** The page sends the admin to "your ExecEngine contact" three times but never says who that is or how to reach them. Should the recovery dialog give an address?
- **Changing the work email.** It's the same support process as the Admin profile's open question, still to be written up.
- **Keep me logged in on this computer.** How long does it last for an admin, who sees organization-wide totals? Should it be shorter than a member's?

---

## Prototype versus production

- **Nothing is sent.** About 1.6 seconds after the code is asked for, a drawn email notification drops in ("New email from ExecEngine: Your login code."). Clicking it opens the drawn email. Production sends a real email.
- **Any six digits sign in**, so a reviewer never needs the drawn email. 000000 shows the wrong-code error, and five wrong tries show the code expired. Production checks the code properly.
- **Google and Apple** open a stand-in window, each with one account that matches and one that doesn't: Dana Okafor's work address and a personal one for Google; Share my email and Hide my email for Apple. A line notes the stand-ins follow no brand rules; the real buttons follow Google's and Apple's.
- **Signing in** goes to the dashboard for the cohort the dock last picked.
- **Nothing is stored.** Keep me logged in has no effect.
