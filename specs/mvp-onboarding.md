# Onboarding — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/onboarding)). It covers a new member's first visit: Welcome, her account, the emailed code that confirms it, and her Positioning Statement, built from where she is and where she wants to go. It ends on Home.

The page frame, the mic and what is kept between visits are in [Shared behaviour and navigation](/specs/mvp-shared). Replaces the old [Onboarding spec](/specs/onboarding), whose plan pages, reflections and first story draft are gone.

Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. What it is

Four screens, in order:

1. **Welcome:** what ExecEngine is, in one line, with Get started and a way to log in.
2. **Account:** Google, Apple or her personal email, and her invite code.
3. **Check your email:** a 6-digit code, for a typed address only.
4. **Your Positioning Statement:** three short screens (the introduction, where she is now, where she wants to go), a short moment while ExecEngine writes it, then her statement to check, edit or rework. **Ready to Go** saves it and opens Home.

The member it is built for is a senior manager to SVP who wants to grow inside her company. Nothing in onboarding suggests leaving it.

---

## 2. Ways in and out

- **In:** the product's front door. An invitation email links here.
- **Already a member:** Welcome's "Already have an account? Log in" goes to [Login](/specs/mvp-login).
- **Out, finished:** Ready to Go saves everything (see 7) and opens Home on her first day, with Home's first-visit introduction.
- **Back in later, to change it:** Presence opens this flow on the Positioning Statement screens only (see 4.6). Ready to Go then returns to Presence instead of Home.
- **Leaving part way:** nothing she has typed is kept until her account is made and, for the statement, until Ready to Go. See Open questions.

---

## 3. Layout by size

All four screens use one frame:

- **Phone and tablet:** a dark header (Welcome fills the whole screen with it) over a white sheet holding the questions. The status bar turns light over the dark header. The main button sits at the foot of the page, never under the last line of text.
- **Desktop:** one screen, not split into two panels. Welcome is the phone's dark cover, larger and centred. The Account and Positioning Statement screens run full width and larger.

### The step bar

Across the top of Account and the Positioning Statement screens, a dark bar with three named parts, each with a thick line under it:

| Part | Covers |
| --- | --- |
| Account | Account and Check your email |
| Positioning Statement | The introduction and where she is now |
| Your Future | Where she wants to go, and her statement |

Done parts and the current part are filled. The current part's name is bold, and parts still to come are muted. Screen readers hear it as "Onboarding progress", with the current part marked and done parts followed by "done". It is not a control: she cannot jump with it.

It does not show when she comes back from Presence to change her statement.

---

## 4. Elements and behaviour

### 4.1 Welcome

| Element | Copy |
| --- | --- |
| Wordmark | ExecEngine |
| Heading | The private career momentum platform for executives |
| Line | Built exclusively around your goals, your ambitions and your path forward. |
| Quote (serif) | Part executive coach, part advisor, part confidant. |
| Button | Get started |
| Under it | Already have an account? **Log in** |

- **Get started** opens Account.
- **Log in** goes to Login.

### 4.2 Account

Kicker "Your account", heading "Your private HQ starts here".

1. **Continue with Google** and **Continue with Apple**, as full-width buttons.
2. "or"
3. **Your personal email**, required. Placeholder "you@example.com". Under it: "Use your personal address so your account always stays with you."
4. **Your invite code**, required. Under it: "From your invitation."
5. **Continue**, at the foot.

**Google or Apple:**

- Opens the provider's own account window.
- Once she picks an account, the email field is replaced by a card: "With Google" (or Apple), her address, and **Change**. Change clears it and brings back the email field, with the cursor in it.
- The provider has confirmed the address, so Continue skips Check your email and goes straight to the Positioning Statement.
- **A work account** (for example her employer's Google account) is allowed, but see Open questions: the product asks for a personal address.
- **Apple's Hide My Email** gives a relay address. It still makes an account.

**Typed email:**

- Continue goes to Check your email.

**Checks on Continue:**

| Case | What she sees |
| --- | --- |
| Email empty | Under the field: "We need an email address to create the account." |
| Email not an address | Under the field: "That does not look like an email address." |
| Invite code empty | The field is required and says so. |
| Invite code not recognised | A notice under the code: **We do not recognize that code.** "Check it against the invitation you were sent. A code only changes who pays, never what you get." It is announced as it appears. |

An error clears as soon as she edits that field.

The invite code only decides who pays (her company or her). It never changes what she gets.

### 4.3 Check your email

A modal over the Account screen, which stays visible behind it.

| Element | Copy |
| --- | --- |
| Kicker | Your account |
| Heading | Check your email |
| Line | ExecEngine has sent a 6-digit code to *her address*. It works for 10 minutes. |
| Why | So the account is yours: only someone with your inbox can open it, and it’s where your Next Moves and your story come back to you. |
| Field | Type the code from the email. (six boxes, one digit each) |
| Help | Nothing arrived? Check your junk folder. Send it again in *n*s / **Send it again** |
| Button | Continue, disabled until all six digits are in |
| Close (×) | Named "Use a different address" |

- **Send it again** waits 30 seconds after the code is sent, counting down, so it cannot be pressed over and over. Pressing it sends a new code, clears the boxes, restarts the 30 seconds and announces "Sent again."
- **Continue** with the right code confirms the address and opens the Positioning Statement.
- **The close button, Escape, or a tap outside** goes back to Account to use a different address.
- **A wrong code** and **an expired code** use Login's own messages and screens (see the Login spec).

The email itself says nothing about her career, so nothing private shows on a lock screen. Subject "Confirm your email", preview "Here’s the code to finish setting up." It says the code works for 10 minutes and only once.

### 4.4 Your Positioning Statement: the three screens

Each screen has the same kicker, "Your Positioning Statement", and a dark header with a small map: a starting dot, a winding dotted trail, and an X where she is going. The map is decorative, and each screen's heading says the same thing in words. Each new screen flies in from the right, and its heading takes focus.

The way on is a smaller button at the right, under the content, named for where it goes, with **Previous** as a text link at the left. These are not pinned to the foot of the screen.

**Screen 1: Introduction.** The map is still.

- Heading: "Where you are, and where you’re going"
- Line: "Your Positioning Statement steers the guidance and insights to help you get from where you are to where you want to go."
- What it gives her, as four lines with icons, dropping in one after another:
  - Something to work on each day
  - Insights to level up
  - A check-in each week to adjust your trajectory
  - Private to you: your organization never sees it
- Button: **Next: Where You Are**. There is no Previous.

**Screen 2: Where you are now.** The starting dot pulses.

- Heading: "Where you are now"
- Line: "Your title is enough to start. Your resume or LinkedIn bio adds detail about your experience and strengths, so your plan begins with a comprehensive picture."
- **What’s your role today?** A field with a mic, placeholder "Your title, in your words". Required. There are no options to tap.
- **Upload (optional):**
  - **Choose files** opens the file picker. A PDF resume, screenshots of her LinkedIn profile, or both.
  - Each file joins a list with its icon (document or image), its name and **Remove**. The button becomes **Add another**.
  - Once at least one file is in, **Done** appears. Done reads the files: each gets a check ("Uploaded"), and the list takes focus. They are kept for her Library and her statement.
  - **Remove** works before and after Done. After Done, removing one updates what is kept. Removing the last one goes back to Choose files.
  - The note under the button: "Upload a PDF of your resume and/or screenshots of your LinkedIn profile, whichever tells your story better. ExecEngine reads them for what you’ve already done, so your Positioning Statement and your Next Moves start from your record, not a blank page."
- Buttons: Previous, and **Next: Where You’re Going**, disabled until she has typed a role.

**Screen 3: Where do you want to go?** The trail draws from the start to the X, and the X pulses.

- Heading: "Where do you want to go?"
- Line: "Where do you want to grow next? Describe the role, impact, or change you’re working toward. Not sure yet? ExecEngine can help you explore your options."
- **Where you want to go, in your words:** a field with a mic, placeholder "In your words, or tap any below".
  - **Enter** turns what she typed into a pill of its own, chosen, at the front of the pills, and clears the field. The same words twice make one pill.
  - Whatever is in the field when she presses Continue counts too.
- **Pills**, any number, each toggled on and off (pressed or not). In the order she taps them, they become her direction.
  - First five: Reach the C-suite within three years · Take on a bigger leadership role · Be seen as an executive · Get ready for my next big role · Make a move within my company
  - **Show more** adds: Become a thought leader · Carry more weight where I am. It then reads **Show fewer**, and it reports whether it is expanded.
- **I can’t decide: go deeper**, a card: "ExecEngine asks four questions and suggests a direction from your answers." It opens a conversation (4.5).
- Buttons: Previous, and **Continue**, disabled until she has a role and at least one direction.

Her picks and her words join into one direction, in order: "Take on a bigger leadership role and be seen as an executive".

### 4.5 I can’t decide: go deeper

A conversation with ExecEngine: a sheet from the foot on the phone, a card on tablet and desktop. It is titled "ExecEngine: find your direction" and has a close button.

- **Modal:** the page behind is inert, Escape or a tap outside closes it, Tab stays inside, and focus starts in the answer box. Closing returns focus to the card that opened it.
- **Opening lines:** "Not knowing yet is more common than you’d think at this point in a career. Let’s work it out together." then "Four questions, and ExecEngine will suggest a direction from what you tell me. Answer in your own words, or skip any of them."
- **Four open questions**, one at a time, each with an example under it ("For example: …"):

| # | Question | Example |
| --- | --- | --- |
| 1 | What’s your biggest career obstacle right now? | I’m not being considered for an SVP role despite my experience |
| 2 | What does success look like in 12 months? | Named to one board, keynote at one major conference |
| 3 | What are your core growth goals? | Become a more respected event speaker, create content that generates meaningful engagement |
| 4 | How would you describe your leadership impact? (optional) | I lead a team of 35 across 3 regions. Known for developing talent and driving cross-functional alignment — working on being more visible at the executive level. |

- **Answering:** she types or dictates in the box at the foot ("Answer in your words") and sends. Her answer appears as her message.
- **Skip** is a text link under the question. Skipping sends "Skip", and ExecEngine lets it go lightly ("No problem. We can come back to it.", and others in turn).
- **Replies:** after each answer, ExecEngine replies to what she said: what it hears and why it matters, as a general pattern among leaders at her level, never a fact about her it can't know. Then it asks the next question.
- **Typing:** before each reply, a typing indicator shows for about two thirds of a second. While it shows, she cannot send and the mic is off.
- **After the fourth:** ExecEngine gives its read on her answers. That is a name for where she is (in bold), why it matters, and what her moves will lean on. Then: "From what you’ve said, ExecEngine would point you here: “*direction*”." and "Want to use it as your direction? You can change it on the page."
- **Use this** closes the conversation, fills her direction in, and goes straight on to build her statement, as Continue does.
- **Show me the options** gets "Then pick the one that’s closest. You can edit it on the page after." and lists all seven directions as replies. Picking one closes the conversation and builds her statement from it.
- **The suggestion** comes from her 12-month answer first, then from words in all her answers. Each suggestion is one of the seven directions on the page. With nothing to go on, it is "Take on a bigger leadership role".
- Her answers are kept. Growth goals, leadership impact and obstacle fill Presence's Who you are, and her first weekly check-in brings them back to check (see the Weekly check-in spec).
- The newest line scrolls into view, but never so far that the question she is answering leaves the top.

### 4.6 Building it, and her statement

**Continue** (or Use this) opens a short moment: a modal over the page, blurred behind it, titled "Building your Positioning Statement" with "From where you are to where you’re going". A map draws a dotted trail from where she is, a marker walks it, and an X lands where she is going. It closes itself after about 2.8 seconds. Escape or a tap outside skips it. With reduced motion it never opens.

Then the page shows **her statement**, and it takes focus so it is read whole. The dark header is gone, and the map with it.

- A dark card, "Your Positioning Statement", with **Edit** at its top right.
- The statement in quotes, written in her voice, appearing word by word. For example: "I’m a director of operations. Now I’m ready for more scope and a bigger leadership role." It is built from:
  - her role
  - her record, if she uploaded files
  - her leadership impact, if she gave it
  - where she is going: the first direction she picked, in her voice, then the rest
  - her 12-month goal, obstacle and growth goals, if she went deeper
- Under it: **Your role today** (her role) and **Your aspired role** ("Not added" until she adds one in Edit).
- If she uploaded files: "Your resume and LinkedIn", listing them.
- **What it does:**
  - Steers your Next Moves: what you work on each day, and what ExecEngine brings you.
  - Changes when you do. Edit it any time, and ExecEngine adjusts your course to match.
- Buttons: **Rework** (text link, left) and **Ready to Go** (right).

**Edit** opens three fields in the card, each with a mic:

- **Your Positioning Statement, in your words.** Several lines, starting as written. It takes focus.
- **Your role today.**
- **Your aspired role** ("The role you’re working toward").

**Save it** keeps all three and shows the statement again. It is disabled while the statement is empty. **Cancel** drops the changes. Her own edit is kept as written; ExecEngine does not rewrite it.

**Rework** goes back to "Where do you want to go?" with everything as she left it. Continuing again writes her statement afresh, so an earlier edit does not hide what she changed.

**Ready to Go** saves everything (see 7) and opens Home.

**Coming back from Presence:** the flow opens straight on the Positioning Statement screens, with no step bar. Her aspired role starts as Presence shows it. If ExecEngine suggested that role, it stays a suggestion unless she changes it. Ready to Go keeps her signal numbers and the day she started, and returns to Presence.

---

## 5. States

| Screen | State | What shows |
| --- | --- | --- |
| Account | Empty | Both fields empty; Continue enabled (checks run on Continue). |
| Account | Via Google or Apple | The provider card with Change in place of the email field. |
| Account | Email error | Message under the email field. |
| Account | Code not recognised | The notice under the code. |
| Check your email | Waiting | Continue disabled; resend counting down. |
| Check your email | Can resend | "Send it again" as a link. |
| Check your email | Resent | Boxes cleared; "Sent again." announced. |
| Where you are now | No role | Next disabled. |
| Where you are now | Files added | List with Remove; Add another; Done. |
| Where you are now | Files read | Checked list; Remove still there. |
| Where do you want to go? | Nothing chosen | Continue disabled. |
| Where do you want to go? | Show more open | Seven pills; "Show fewer". |
| Go deeper | ExecEngine typing | Typing dots; send and mic off. |
| Go deeper | Asking | Question with example; Skip; answer box. |
| Go deeper | Suggesting | Use this / Show me the options. |
| Go deeper | Picking | All seven directions as replies. |
| Building | Moment | Modal map for about 2.8 seconds. |
| Statement | Shown | Card, roles, files, what it does; Rework, Ready to Go. |
| Statement | Editing | Three fields with mics; Save it, Cancel. |
| Statement | Aspired role empty | "Not added", muted. |

---

## 6. Accessibility

- Each screen has one level-one heading, and it takes focus when the screen changes (never on first load).
- The step bar is a labelled navigation list with the current part marked.
- Required fields say so. Errors sit under their field and are tied to it.
- Pills and answer cards are buttons that report pressed or not. The pills sit in a group labelled "Or tap as many as fit".
- The map in the header and the moment's animation are hidden from screen readers; the headings carry their meaning.
- The go-deeper conversation is a log, so new lines are announced.
- The statement card takes focus when it appears. In Edit, the first field takes focus.
- Reduced motion: the screens don't fly in, the trail doesn't draw, the building moment is skipped, the statement appears whole, and ExecEngine's replies come without typing dots.

---

## 7. Data

**Ready to Go saves:**

| What | Used by |
| --- | --- |
| Her statement, as shown (her edit if she made one) | Presence |
| Her direction | Presence, Home |
| Her role today | Presence, Profile |
| Her aspired role, if she set one | Presence |
| Growth goals, leadership impact and obstacle from go deeper | Presence’s Who you are; her first weekly check-in |
| Her files | Presence, Library |
| The day she started | Presence |

The first time, it also starts her signals afresh and starts her on Day 1, with Home's first-visit introduction.

**Earlier:**

- The account is made when she confirms her email (typed address) or continues with Google or Apple.
- Her invite code is stored with the account.
- Her files are kept once she presses Done.

---

## 8. Open questions

- **Work addresses.** The product asks for a personal email, so the account stays hers wherever her career goes. But a Google or Apple account can be a work one, and nothing can tell them apart. Do we warn, refuse, or allow?
- **Apple’s Hide My Email.** A relay address can't be matched to the email on her invitation. How do we link the two?
- **Leaving part way.** If she leaves after making her account but before Ready to Go, what does she see next time? Back on the step she left, or on Home with no statement?
- **Her title in the statement.** A title she types in capitals ("Director of Operations") comes back lower-cased ("a director of operations"). Should her own words stay exactly as she wrote them?
- **Invite code rules.** What makes a code valid, and does a code expire or run out?
- **Boards in go deeper.** The 12-month question's example is "Named to one board, keynote at one major conference", and ExecEngine has a reply for answers about boards. Boards were taken out of the product on 18 November, because members aren't part of them. Should the example and the reply change?
- **What the files are read for.** The prototype takes one line from the resume ("fourteen years in operations, the last five leading teams"). What production reads from a resume or LinkedIn screenshots, and what it puts in the statement, is not decided.

---

## Prototype versus production

- **No checks.** The prototype lets anything through so a demo never stalls: any email, any invite code, and any six digits on Check your email. Production runs the checks in 4.2 and 4.3.
- **No email is sent.** Production sends the code to her address.
- **Google and Apple** open a drawn stand-in for their account windows. Production uses their real sign-in, following their brand rules.
- **Files are not read.** Choose files adds the next of four sample names. Production opens the device's file picker and reads what she uploads.
- **The statement and the replies are put together from her answers** by rules in the prototype. In production ExecEngine writes them, keeping to the same limits: her voice, only what she told it, and general patterns, never facts about her it can't know.
- **The suggested direction** comes from keyword rules in the prototype. Production may use ExecEngine's own judgement, but must still suggest one of the seven directions on the page.
- **The mic** types a written sample. See [Shared behaviour](/specs/mvp-shared).
- **The jump-to-a-screen menu** at the top of the window is the reviewer's. Production has no such menu.
