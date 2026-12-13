# Shared behaviour and navigation — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home)). It covers everything the signed-in pages share: the page frame at each size, the desktop rail, the phone and tablet menu, Profile's way in, links between sections, the green success bar, what is kept between visits, and the mic. The other MVP specs point here instead of repeating it.

Replaces the old [Navigation spec](/specs/navigation), whose "Ask or go" pill is gone: there is no chat in V1.

Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. What it is

One signed-in product with five sections and Profile:

| Section | Name on screen | Line under it (rail and drawer) | Address |
| --- | --- | --- | --- |
| Home | Home | What’s on tap today | `/execengine-mvp/home` |
| Insights | Insights & Opportunities | Matched to your goals | `?tab=insights` |
| Workshop | Workshop | Write pitches and posts | `?tab=workshop` |
| Presence | Presence & Signal Data | Where you stand | `?tab=presence` |
| Library | Content Library | Everything you’ve made | `?tab=library` |
| Profile | (her initials) | — | `?tab=profile` |

The order above is the order in the rail and the drawer. Profile is not listed in either: her initials at the top right open it, at every size.

Home is where she lands: after onboarding, after logging in, and from the logo.

---

## 2. Ways in and out

- **Into the signed-in product:** onboarding's Looks Good, or a successful login. Both land on Home.
- **Between sections:** the rail (desktop), the drawer (tablet and phone), the logo (Home), the initials (Profile), and links inside the sections, described below.
- **Out:** Sign out, in Profile (see the Profile spec). It ends on a signed-out screen whose **Sign back in** goes to [Login](/execengine-mvp/login).

### Links between sections

Every section has its own address, so any link, notice or email can open a section directly. The address also carries what a section was opened for:

| Parameter | Used by | Meaning |
| --- | --- | --- |
| `tab` | all | Which section shows. Missing or unknown means Home. |
| `opp` | Workshop | The opportunity she pressed Pitch on; the Workshop starts set up for it. |
| `target` | Workshop | Where the piece is going (LinkedIn post, Stages, Shows, Press). |
| `draft` | Workshop | A draft she kept, opened as her draft to pick up again (Home's Finish your pitch). |
| `from` | Workshop | The section that sent her, so the Workshop can offer the way back. Never `workshop` itself. |
| `show` | Library, Insights | Which tab or filter to open on (`saved`, `drafts`, `read`, `attend`, …). |
| `open` | Library | Which piece to open on arrival. |

Back and forward in the browser move between sections, because each change of section is a new address. Changing section does not scroll the window to the top on desktop; the new section's heading takes focus instead (see 6).

---

## 3. Layout by size

The prototype draws three sizes. **Desktop** is the web width. **Tablet** and **phone** share one layout: the phone's menu and screens. Tablet is the same design at 820px wide. This is decided: tablet does not get a layout of its own.

**Below 1024px wide, the desktop shows the tablet layout.** A browser window narrower than that gets the phone's menu and screens, wider. In the prototype, Web picked in a window under 1024px shows the tablet; the viewport toggle keeps Web picked, and its Web option says "Under 1024px wide, so it shows the tablet layout". Widen the window and the desktop comes back.

ExecEngine runs in the phone's browser, not as an app. On the phone the page gets only the space between Safari's address bar and its toolbar (670px tall on the prototype's 393×852 frame). Nothing may rely on more than that. Sheets and menus open inside that space.

### Desktop

- **Top bar**, full width: at the left, the rail's open/close button, then the ExecEngine logo. At the right, her initials in a circle.
- **Rail**, down the left, under the top bar: the five sections as a vertical list, each with an icon, its name and the line under it.
- **The section**, to the right of the rail, filling the rest.

### Tablet and phone

- **Bar**, across the top of every signed-in page: the menu button at the left, the logo in the middle (on Home too), her initials at the right.
- **The section**, under the bar, scrolling.
- No rail, no tab bar, no floating button.

---

## 4. Elements and behaviour

### 4.1 Rail (desktop)

- It is a tab list. Each section is a tab, and the section's content is the tab panel.
- **Choosing a section:** click or tap. With the keyboard, only the current section's tab is in the Tab order; ArrowDown and ArrowUp move to the next and previous section and choose it, wrapping at the ends; Home and End go to the first and last.
- **The current section** is marked as selected.
- **Open and closed:** the button at the left of the top bar closes the rail to its icons, giving the section the width, and opens it again. Its name says what it will do: "Close the menu" when open, "Open the menu" when closed. It reports whether the rail is expanded.
- The rail starts **open** on every visit. Its state is not kept.

### 4.2 Bar (tablet and phone)

- **Menu button** (left): opens the drawer. Named "Open the menu". It reports whether the drawer is expanded.
- **Logo** (middle): goes to Home. Named "ExecEngine home".
- **Initials** (right): go to Profile. Named "Profile and settings". On Profile it is marked as the current page.
- **Tucks away on scroll** to give the page room:
  - Scrolling down by more than 24px in one run hides the bar; scrolling up by more than 24px brings it back.
  - It always shows in the top 64px of the page, and it never hides on a page shorter than 240px of scroll.
  - After it switches, it ignores scrolling for 400ms, and it ignores any scroll caused by the page resizing, so it never flickers.
  - Opening a new section shows it again. Moving focus into it shows it again.
  - It does not hide while the drawer is open.

### 4.3 Drawer (tablet and phone)

- Slides in from the left over a scrim: the logo, a close button, then the five sections with their icons. The current section is marked.
- **Modal while open:** the page behind it is inert, Tab and Shift+Tab stay inside it, and focus moves to the current section's link (or the first link).
- **Closing:** the close button ("Close the menu"), Escape, or a tap on the scrim. It slides out over 280ms, then focus returns to the menu button. With reduced motion it closes at once.
- **Picking a section** goes there and closes the drawer at once, without the slide.
- The close button is a flat cross, not the raised close button used on sheets.

### 4.4 Her initials

- Her first and last initials, from her account, in a circle.
- At every size, they open Profile. They are a link, not a menu.

### 4.5 The green success bar

A green bar that drops in at the top of the screen when something she did has been kept. It says so in one line, links to where it went, and has a cross to dismiss it.

| When | Message | Link | Goes to |
| --- | --- | --- | --- |
| She saves something to her library (an insight, an article, an opportunity, or adds her own file or link) | Added to your library | Open your library | Library, Saved |
| She puts an opportunity on Upcoming | Added to Upcoming | See Upcoming | Home |
| The Workshop saves a draft | Saved to your drafts | Open your drafts | Library, Drafts |
| She adds a win to her Signal Picture | Win added to your Signal Picture | See your Signal Picture | Presence |

Rules:

- It shows only when something is **added**, not when it is taken away.
- It sits over the page at the top of the visible screen, however far she has scrolled. It is never part of the page's flow and never moves the content.
- It goes on its own after **5 seconds**, sliding away for the last quarter second. While the pointer is over it or focus is inside it, the count stops, and it starts again when they leave (WCAG 2.2.1).
- The cross ("Dismiss") closes it at once. Following its link closes it too.
- It never takes focus. Its message is announced politely to screen readers.
- A second notice replaces the first and starts its own 5 seconds, even if it is the same kind.
- It is not kept: leaving the page or reloading drops it.

It is not the win note. A win to add, which asks her to act, is a note at the top of Home (see the Home spec). The green bar only confirms something already done.

### 4.6 The mic

Wherever she writes an answer or a point in her own words, a mic button sits in or beside the field: onboarding's Positioning Statement questions and their chat, the weekly check-in, Log what happened, the Workshop's point and revise note, and the Positioning Statement editor in Presence.

- Pressing it starts dictation, and the button shows it is listening. Pressing it again stops.
- Its name says what pressing it will do: "Speak your answer" at rest, "Stop listening" while on. It reports pressed or not.
- What she says is typed into the field as it is heard, word by word.
  - An empty field gets what she said.
  - A field that already has text keeps it, and what she says is added after it.
- Anything she types while it listens is kept, never overwritten.
- Leaving the field's screen stops it.
- With reduced motion, the words are not animated in.

---

## 5. States

| State | What shows |
| --- | --- |
| Signed in, any section | Bar or rail as above. |
| Drawer open | Drawer over a scrim; page inert; bar stays shown. |
| Rail closed (desktop) | Icons only, each still named for screen readers; the section is wider. |
| Bar tucked (tablet, phone) | Bar hidden above the page; it returns on scroll up, focus or a new section. |
| Notice showing | Green bar over the top of the screen for 5 seconds. |
| Listening | Mic pressed, the field filling in. |
| Unknown `tab` | Home. |

---

## 6. Accessibility

- **Landmarks:** the top bar is the page's header; the section is the main content.
- **Headings:** one level-one heading per page. On tablet and phone it is the section's own heading. On desktop the logo is level one and each section's heading is level two. (In the prototype, desktop Home and Workshop reuse the phone's screens and also carry a level-one heading. Build them at level two.)
- **Focus when changing section on desktop:** after the rail or a link inside a section opens another section, focus moves to that section's heading, or to the part the link named (for example, the Workshop's heading when sent to write). The page scrolls it into the middle of view. Focus moves only after the new section has rendered.
- **Focus in the drawer:** see 4.3.
- **Names:** every icon-only control is named: "Open the menu", "Close the menu", "ExecEngine home", "Profile and settings", "Dismiss", "Speak your answer" / "Stop listening".
- **Current page:** the rail marks the selected tab; the drawer and the initials mark the current page.
- **Motion:** with reduced motion, the drawer, the success bar and dictation all happen without animation.

---

## 7. Data kept between visits

The tablet, phone and desktop read and write the same record, so what she does at one size shows at the others.

| What | Kept for | Shared with |
| --- | --- | --- |
| Her account: name, last name, email, role today | Always | Every page; initials |
| Upcoming: opportunities she put there, whether each is submitted and when, whether a draft is started | Always | Home, Insights, Library |
| Saved: what she saved to her library | Always | Home, Insights, Library |
| Drafts the Workshop wrote, newest first, with the opportunity each was for | Always | Workshop, Library |
| Logs: what she said about how each piece went | Always | Home, Library |
| Her signal numbers and the wins she added or set aside, and wins she has answered | Always | Home, Presence |
| Her aspired role and her role today | Always | Presence, Profile, onboarding |
| Her Positioning Statement and answers from onboarding | Always | Presence |
| Her resume and screenshots | Always | Presence, Profile |
| Files and links she added herself | Always | Library |
| The success bar | This moment only | — |
| Whether the rail is open | This visit only | — |

---

## 8. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **ExecEngine never says "I"**, on any page or in any conversation.
- **Desktop at narrow widths.** Below 1024px wide, the desktop shows the tablet layout.

**Still open:**

- **Deep links from email.** Messages are in the web app only, with no push. The only emails carry a code she asked for, with no link, or the link to her data. So the one link to decide is where the data email goes. The [in-app messages sheet](https://claude.ai/artifact/1StmY8VsBPpyHuVUiQgAAJ) lists every message and email.

---

## Prototype versus production

- **Kept in this browser only.** The prototype keeps everything in the browser's local storage, under keys that begin `exechq-execengine-mvp` and `exechq.loop`. Production keeps it on her account, so it follows her across devices.
- **The Day bar** (Day 1, 3, 7, 20) at the top of the window is the reviewer's, not hers. Picking a day resets the record to how that day starts. Production has no such control; the day is the real date.
- **The mic hears a sample.** The prototype types a written sample answer word by word. Production uses real speech-to-text, with the same rules for adding to and never overwriting what she typed.
- **The device frames** (bezel, status bar, Safari's bars) are drawn by the prototype to show the space the page gets. Production is a normal web page.
- **The dock, the viewport toggle, the colour switch and the jump-to-a-screen menus** are the prototype's own and are not part of the product.
