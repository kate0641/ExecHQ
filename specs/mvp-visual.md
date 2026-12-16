# ExecEngine MVP: visual spec

ExecEngine MVP, written 14 December 2026 from the built prototype.

This doc sits beside the locked MVP interaction specs and does not replace them. The specs say how each page behaves; this doc says how it looks, and lists every place the approved design has moved on since the specs were locked.

- **Read the interaction spec first** for behaviour, copy, states and data.
- **Then read section 1 of this doc.** Where an item there differs from the spec, follow this doc. Anything not listed, follow the spec.
- **Sections 2 to 4** give the design system: the tokens, the components, and how each page uses them.

The specs were locked at commit e54f657e. This doc describes main after the design-system clean-up (PR #37, merged 14 Dec 2026) and the fixes that followed it.

**Updated for PRs #41 and #42** (16 Dec 2026): Week in Review, Presence, the navy page headers at every size and Insights' pictures (#41); then the rules for shadows, hover and selected, the compact action card for Awaiting Feedback, Log and Workshop, Workshop's opportunity panel, and type, size and spacing tokens folded together (#42). Section 1, the foundations, and the component and page rows they touch are updated. The PRs' diffs of this file show every line.

## 1. Where the build differs from the interaction spec

The build has moved on from the locked specs in 98 places, most from the design-system clean-up and the design passes after it. Each is listed below by page. Where a row and the spec disagree, follow the row.

### Across every page

These show up in several specs. Each applies wherever the spec describes the thing, and the page sections below don't repeat them.

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Dates | Day first with a weekday: “sent Sun 20 Dec”, “Thu 3 – Tue 8 Dec”, “Due Fri 15 Jan”, “Today · Tue 22 Dec” | US order. Short dates have no weekday: “sent Dec 20”, “Dec 3 – 8”. Full dates keep it: “Fri, Jan 15, 2027”, “Today · Sat, Dec 5, 2026”. This covers every example date in Home, Log, Week in Review (titles and the download file name), Insights, Workshop and Profile. |
| Cancel | Listed after the main button (“Save, Cancel”, “Join, Cancel”), as a button | An underlined text link to the left of the main button, wherever a form saves: Profile, Admin profile, Presence, Library, the admin invite code. In confirm dialogs, “Stay signed in” and “Stay a member” are text links under the main button. |
| Why it fits | A sentence “in the green box” (Home’s insight, opportunity cards, Insights cards) | Plain text under a small “Why it fits” label: blue on a light card, yellow on navy. No box, no tint and no thick left edge. On cards it is set off by space only. Home’s Insight of the day adds a hairline: above it on the phone and tablet, and down its left side on desktop, where it is its own column. |
| Empty and zero states | Presence: “An empty box is dashed”. Week in Review: “A tile at zero is drawn quieter” | No dashed edges and no quieter tiles. An empty box is the same panel as a filled one, and a zero tile looks like any other. Week in Review has no separate zero-tile state. |
| “Draft my guest pitch” | The pitch button for a show | “Draft my pitch” (Home, Insights, Workshop) |
| Save | Top right of the picture: a calendar for dated items, a bookmark for undated ones | Always a 24px bookmark with no circle, at the right end of the label row under the picture. In More details it stays on the picture, also a bookmark. Where it saves to (Upcoming or the Library) and the green bar’s wording are unchanged. |
| The kind label | A badge with the kind and an icon (Read: book, Pitch: send, Post: LinkedIn, Attend: calendar). Home: “one tag on the picture”, and Top Move “with a star” | A coloured dot and the kind’s word, on a label row under the picture, then the match: “• Pitch · Strong match”. Every opportunity reads “Pitch”, LinkedIn reply posts included. Top Move reads “Top Move · Strong match” with no star. The kind’s colour runs as a 4px strip across the top of the card’s words (under the picture on a large card, across the card’s top on a compact one), never a line down the left edge. |
| Chips that only show | Presence Core Strengths and Library tags “as chips” | Plain words joined by “ · ”. |
| Close buttons | Shared: the drawer’s close is “a flat cross, not the raised close button used on sheets” | Every close button is a flat ×, sheets included. |
| More details on tablet and desktop | Not described | A pop-up in the middle with rounded corners, only as tall as its content; past the screen's height it scrolls inside. The phone keeps the full-screen takeover (15 Dec; the tablet had the phone's full-height takeover, leaving a long empty stretch). |
| Headings on the phone | Not described | One size step smaller than on the tablet and desktop: section titles, column headings and her statement 22 (28), the page greeting 28 (36), her roles 16–18 (22). Body text, labels and buttons are the same at every size. The designer's call after the breakpoint sweep (16 Dec); every other component looks the same at every size. |
| Insights feed columns | Not described | One column on the phone, two across on the tablet, three across on the desktop; each card keeps its own height (15 Dec). |
| Phone page headers | Not described | Insights, Workshop, Presence and Content Library open with a navy band and a yellow title on the phone and the tablet (see “Page headers at every size” below). Profile, reached from her initials, has no band. |

### Shared behaviour and navigation

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Rail open/close button (§3, §4.1) | At the left of the desktop top bar, before the logo | In the desktop top bar, just right of the logo, its icon's bottom on the logo's baseline (16 Dec) (15 Dec; it had moved to the foot of the rail). Her initials stay at the right. Its names (“Close the menu” / “Open the menu”) and aria-expanded are unchanged. |
| Desktop top bar sizes | Not described | The logo at its extra-large size (36px); the initials circle 40px, the same on phone and tablet (16 Dec), yellow initials on navy. |
| Page headers at every size | Not described | Every page in the main menu except Home opens with the navy header band: the page title in `--color-accent-on-inverse` and its lead in `--color-text-inverse`. On the tablet the band runs to the screen's edges, as on the phone. Content Library now has it too. On desktop too (16 Dec): the band runs from the side menu's edge to the right, Presence included. |

### Onboarding

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Desktop layout (§3) | One screen, not split into two panels | Where you are now, Where you want to go and the statement use GuidePage’s split layout: two equal halves, a navy head on the left at full height, the questions or “What it does” and the buttons on the right. Both columns are top-aligned, and the steps bar spans only the navy half. The Introduction uses GuidePage’s wide layout. Account is a one-column form at the short content measure (`--content-measure-short`, 42ch), with Continue spanning it. |
| Desktop Introduction (§4.4) | The way on is “a smaller button at the right” | Two columns: the words and the list on the left, the map on the right. Next sits under the list, at the left, 48px below it. |
| Tablet Introduction | Not described | The whole screen is navy, with the words held to a reading width. |
| The map (§4.4) | A small map on each screen; the starting dot pulses on screen 2; the X pulses on screen 3 | The animation is the same at every size. Desktop: the map shows on all three screens (Introduction, Where you are now, Where do you want to go) and fills in step by step. Phone and tablet: the map shows on the Introduction only, to keep the questions high, so there it plays the whole way through: the line walks every stop, each turns yellow, and the star grows in and glows. The path walked turns solid, and each stop circle she reaches turns yellow (`--color-map-dot`) with a thin navy ring so the white line stops short of it. The end is an open circle until she has a role and a direction; then the star grows in and radiates, a soft yellow glow breathing behind it. The line starts just under the pin's point, not touching it. |
| Map artwork and motion (§4.4) | A starting dot and an X; “The map is still.” | A dropped pin at the start; the goal is a star in a 32px disc at the column’s right edge; the trail is deeper and wavier, and stretches sideways on wider screens. On every screen the trail draws, then the goal grows and the star spins once. |
| Upload (§4.4, §5, §7) | A list with Remove, Add another, a Done button, and checks reading “Uploaded” | The library’s Fill from file box. One file goes straight to “Your files” and is kept at once, with the line “ExecEngine reads your resume… for your Positioning Statement. Kept in your Content Library.” Each file has an ×; Edit opens “Update your files” with an × per file, a + box to add one, and Cancel / Save. An × in the filled state starts an update without that file. Saving with no files left goes back to the offer. No Done, no checks, no “Uploaded”. |
| “I can’t decide: go deeper” (§4.4) | A card with “ExecEngine asks four questions and suggests a direction from your answers.” | A small secondary button with the label only; the line is gone. It shares a row with Show more / Show fewer: Show more at the left, the button at the right. |
| Direction chips (§4.4) | Picked chips go bold | Equal-width chips with the text aligned left; a picked chip turns navy. Still aria-pressed, the hidden legend and tap order are unchanged. |
| Go deeper (§4.5) | Skip is a text link under the question | Still a text link, now aligned right. Questions are plain chat messages, and quick replies are white 36px chips. |
| The building moment (§4.6) | Subtitle “From where you are to where you’re going”; a map whose trail draws, a marker walks it, an X lands | The title only, over a star in a disc that grows in and turns. No subtitle, map, marker or X. Timing (2.8s), skipping and reduced motion are unchanged. |
| Her statement (§4.6) | A dark card; the statement in quotes, appearing word by word; the two roles; and, if she uploaded files, “Your resume and LinkedIn” listing them | The library’s StatementCard on navy: “Your Positioning Statement” and Edit at the top. No quote marks and no word-by-word reveal; one sentence a line. Earlier lines are white body text; from the line starting “Now…” (otherwise the last sentence) it is the yellow serif. Under it her two roles, “Today” with a pin and “Where you’re headed” with a flag, each icon in a 32px gradient Disc with the label and role to its right. Phone: the roles stacked under a blue hairline (`--color-statement-divider`), the arrow pointing down, centred under the discs. Tablet: the same hairline, the roles side by side joined by a long arrow. Desktop: the card fills the left half, no hairline, the roles side by side with a long arrow. No files list. “What it does” is plain text, not a blue band. |
| Statement wording | ExecEngine adds “My record speaks for itself.” when she uploaded files | That sentence is no longer added. |
| Edit (§4.6, §5) | Edit opens three fields in the card | A pop-up titled “Your Positioning Statement”, with an × named “Cancel”, the same three fields with mics, and Cancel (a link, left) / Save it (right). The statement field takes focus, as the spec says. |
| Welcome and intro | Not described | The Welcome headline is yellow. The intro list’s icons sit in 24px discs, with lines breaking at about 33 characters. |

### Home

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Top of the page, phone and tablet (§3) | Not described | The win note, the greeting, the insight and View more insights form one navy block, edge to edge. The greeting is centred, in the smaller subheading type and the yellow headline colour; the win note sits inside the block. On desktop the block comes apart: the greeting is the page title on the stone page, and only the insight is a navy card. |
| Insight of the day: kind (§4.3) | A tile showing what kind of piece it is (read, listen or watch) | A lightbulb in a gradient disc above the label (beside it on desktop), the same for every kind. The kind isn’t shown. |
| Insight of the day: quote (§4.3) | Cut to two lines (four on the phone) | The whole passage, never cut. |
| Insight of the day: layout (§4.3) | Why it fits in the green box; Read it at the bottom right | Phone and tablet: centred and stacked; Read it is a small yellow button centred under the source line, and Why it fits comes after it at the foot. Desktop: label, quote and Read it (bottom left) on the left; Why it fits in its own right-hand column behind a vertical hairline. |
| Deadline card (§4.4) | “n weeks left to pitch” | “3 weeks left”, as a notice in the label row after the tag: “Deadline coming up · 3 weeks left”. |
| Large opportunity card (§4.4, §4.5) | Tag on the picture | Picture band, a 4px divider in the kind’s colour, then the label row (see “The kind label” above). ExecEngine’s own move cards show their tag word with no dot. More details shows the same label row (the card's own, shared), in the same place above the title: the kind's dot, “Pitch” (or “Top Move”, no star) and the match. No tag on its picture, which is the card's own picture with the kind's 4px strip under it (15 Dec). |
| Byline (§4.5) | Not described | Under the name, an icon and a line: the author for a LinkedIn post, how often it runs for a podcast, “date · place” for an event, the publication for an article. An event’s date moves into the byline, so no separate “when” line shows. The deadline line (clock) still follows when there is one. |
| Pictures (§4.5) | A photo, or the kind’s icon on a tint | With no picture, a content card shows navy with the kind’s icon in its accent colour, drawn finer (stroke 1) than interface icons: Read a document in Blue 300, Pitch a calendar in lime, Post a pencil in Green 500, Attend a calendar in orange (`--color-kind-*-on-inverse`), over the kind’s strip (15 Dec; they were light tints, and Post shared Read’s document icon). Also a podcast’s square cover art on a blurred band of the same art, and a site’s logo, whole and made white (the reversed version most brand guidelines allow) on a navy band, never stretched or cropped (15 Dec). A logo that can’t be made white cleanly (on a solid box, or with detail inside) shows the publication’s name instead, set plainly in white in the body face (Inter semibold, `--text-xl` on cards, `--text-2xl` in More details), so it reads as a label and not a redrawn logo; the prototype shows that. Where the picture comes from, in order: the page’s sharing image (a photo); else the site’s logo made white, a copy kept by ExecEngine; else the publication’s name in white on navy; else the kind’s stand-in. |
| Pitch button once drafted (§4.5) | Not described | Once she has a draft for that opportunity (or Upcoming marks it drafted), the card’s button and the More details button read “Continue my draft”. |
| More details (§4.5) | A link with a chevron | A plain link, no chevron. |
| Upcoming rows (§4.7) | The deadline’s date as a calendar leaf (month and day) | A compact action card: a label row with the kind’s dot, “Pitch” and the time left (“• Pitch · 3 weeks left”); the title; one clock line with the deadline (“Call for proposals closes Mon, Feb 1, 2027”); Remove as a link at the foot’s left and Mark submitted as a small light-blue secondary button at the right. A 4px strip in the kind’s colour runs across the card’s top (15 Dec; it was a line down the left edge). No calendar leaf. |
| Upcoming length (§4.7) | Not described | On phone and tablet only the 3 soonest show. “View all” (named “View all n upcoming deadlines”, with aria-expanded) opens the rest in place; “Show fewer” closes them. Desktop shows all. |
| Awaiting Feedback, desktop (§3, §4.8) | An icon and “Pitch · sent …”; the count beside the heading | No icon. The compact action card, as on the phone: the kind’s strip, the label row with the kind’s dot, its word and when it was sent (“• Pitch · Sent Dec 20”), then the title and **Log it**. The count sits in a gradient disc after the heading. |
| Awaiting Feedback: the log button (§4.8) | **Log what happened**, on a row not logged yet and on one just submitted (beside Not sent yet) | **Log it**, the same short word as a follow-up card's button (16 Dec). Screen readers still hear “Log what happened: *title*”, and it still opens Log what happened. |
| Awaiting Feedback, phone (§4.8) | Not described | The compact action card at every size, as Upcoming’s (16 Dec): the kind’s strip, the label row with when it was sent, the title and **Log it**. Once logged, a check and “Logged in your Library” take the button’s place. |
| Win note (§4.6) | Not described | Brand green, as the success bar, with the text, the × and the focus ring in white. On the phone it sits inside the navy top block. |
| First-visit welcome (§4.1) | Not described | Desktop: two columns, the heading, line, closing and Get started on the left; the lead-in and four parts on the right, past a hairline. Tablet: one column at a reading width. Phone: Get started pinned to the foot while the text scrolls. The part icons sit in gradient discs. Copy unchanged. |

### Weekly check-in and Log what happened

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Check-in intro (check-in spec, opening line) | “Then come four quick ones: … and how she feels about ExecEngine” | The first check-in asks three; it skips how she feels about ExecEngine, as §3.3 and §6 of the same spec already say. |
| Skip (Log §3.5, check-in §3.5) | A text link under the answers | Still a text link, now aligned right under the answers. |
| Questions and the item box | Not described | Questions are plain chat messages, not a styled block. The Log’s “about” box is neutral, not light blue. |

### Week in Review

The two rows under “Across every page” apply: the zero tile (no quieter look and no separate state) and the dates (“Dec 3 – 8”, “Dec 4: 2 moves…”, “posted it on Dec 4.”; the download is “ExecEngine - Your first week in review (Dec 3 – 8).txt”). The page itself was redesigned after the clean-up:

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Order (§3) | Head, the headline number, What you put out there, the two charts, Your progress, One idea | Head; Your progress and One idea (side by side on tablet and desktop); What you put out there; then the two charts. The content is unchanged. |
| Head (§3.1) | Heading, dates, then Download, Copy and Share | On tablet and desktop the three buttons sit at the right, their foot level with the dates. |
| Headline number (§3.2) | A large number with its label and a line under it, on its own | A card at the top of Your week, day by day: the number in the large (64px) gradient disc, with “moves this week” and its line beside it. |
| What you put out there (§3.3) | Six tiles, each with an icon, a number and a label | Six figures, no tiles and no icons: each number in a medium (40px) gradient disc. Desktop: one row of six, each name beside its disc, hairlines between. Tablet: one row of six, each name under its disc. Phone: three across, names under the discs. |
| Your progress and One idea (§3.6, §3.7) | A note with a star; a note with a lightbulb | Two white cards with a light-blue head (Panel band), each with an icon before its title: trend-up for Your progress, lightbulb for One idea. Write it in the Workshop sits at the right of the card's foot. |
| Readouts (§3.4, §3.5) | Above each chart | The chosen day's line, its date in bold: over its chart on tablet and desktop, under the card on the phone. |
| How your post landed (§3.5) | The post's title, the lead, the chart, then the reactions line | The post as a card (Awaiting Feedback's card) with its reactions and “See it in your Library”; every point on the line labelled with its number. |

### Insights and Opportunities

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Time a pick came in (§3.3, §5) | “4:50 PM”, in a time element | Not shown, on any screen size. |
| Card order and the match (§3.3, §3.5) | Badge, time, Save, title, Why it fits, facts, action; the match in the Why label (“Why it fits · Strong match”) | The picture band and its 4px divider in the kind’s colour, then the label row with the match (“Pitch · Strong match”) and Save, the title, the facts, Why it fits (its label alone), and the foot with More details and the button. |
| Link out under the title (§1, §3.5) | “See the event on site”, “Listen on…”, “See it on…”, in a new tab | Not on the card. The way out is Visit site inside More details. |
| Deadline (§3.5, §4) | “Due Fri 15 Jan · 3 weeks left”; a day count under two weeks; “Due today”; bold on desktop | The listing’s own text, as a clock line: “Talk proposals due Fri, Jan 15, 2027”. No countdown and no bold; the under-two-weeks and Due today states are gone. Home’s Upcoming still counts down. |
| Facts on the phone (§3.5) | One line: the deadline, or when it is | Up to two lines: the byline first (an event’s “date · place”, a show’s cadence, the publication), then the deadline, or the date when there is none. |
| Desktop cards (§2, §3.3–§3.5, §7) | A picture at the top; full facts (Read adds “Useful for”; a stage adds When, Where, Key contact; a show adds The show, Who listens…); the pitch button alone, no More details | The same cards as the phone: large ActionCards, each with its picture band (its real picture, otherwise the kind's colour and icon; never a stock picture), the phone’s facts, and More details opening the full-screen sheet. Still three across. |
| Filter tabs | Not described | The chosen tab’s underline takes the kind’s colour; All stays navy. |
| Card buttons | Not described | The large card’s 44px button. More details is a plain link with a 44px tap area; Save is a bare navy bookmark with a 44px target. |

### Workshop

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| A pitch from desktop Insights (§1) | Sent with &target=…&from=…; opens set on that kind, at step 1, without the listing | Desktop uses the phone’s cards, so it sends &opp=…&from=insights and opens at step 3 with the listing, as §8 already decided. |
| “Rewrite from these” (§3.5, §7) | The button’s label | “Rewrite” |
| The draft’s kind (§3.6) | A badge, under the bar | The kind’s dot and word (Press has an ochre dot). In the phone sheet it sits in the bar beside “Your draft”; the desktop pane keeps it in the body. The Your draft card has a line in the kind’s colour. Revise the draft is the small button. |

### Presence and Signal Data

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Her statement (§3) | In large serif | One line per sentence. Lines before the one starting “Now…” (otherwise before the last sentence) are white body text; from that line on, the yellow serif. |
| The road (§3) | “Today” on the left, an arrow, “Where you’re headed” on the right | Phone: the two roles stacked under a hairline, the arrow pointing down. Desktop: the statement in the left two-thirds; the roles stacked in the right column behind a divider, joined by a full-height down arrow. The pin and the flag each sit in a gradient disc (32px), with the label and role at its right, left-aligned; the arrow is centred under the discs. The suggested-role caption sits plainly under the headed role, with no spark. Tablet: the roles side by side under the hairline, joined by a long arrow. |
| A win to add (§4.3) | A strip under the Signal Picture’s title: “Nice one!”, “To add to your signals”, Add it, a Not now button, and an × | A green note above the Signal Picture card, outside it: a star, “Nice one!”, the body, and Add it as a text link. No “To add to your signals” label and no Not now button; the only dismissal is the ×, named “Not now: don’t add it to signal”. |
| What went up (§4.2) | A “Good work.” strip under the title, in the card | The same green note, above the card, titled “Good work.”, with an × named “Dismiss: …”. |
| Goals, Success in 12 months, Biggest obstacles (§5.2) | A bulleted list | A numbered list, each number in a count disc (24px). |
| Field hints when editing a box (§5.2) | “One per line” | “Press Return to start the next one”. Core Strengths: “Separate each with a comma”, filled in comma-separated, and split on commas and new lines when saved. |
| Her resume files (§5.1) | Filled: her files and an Update button. Updating: Add another, Save, Cancel | Filled: “Edit” as a text link on the heading strip (named “Edit your resume and screenshots”); each file has an × that starts an update without it. Updating: Add another is an empty box with a plus after the files; Cancel (a link) before Save. |
| “From your resume” (§5.2) | A tag | A text link with a document icon, at the foot of the card; the screen-reader wording is unchanged. |
| Core Strengths (§5.2) | Not described | Separated by small round dots (4px), which never hang at the end of a line. |
| Who you are boxes | Not described | Each box is a panel with a navy title strip (Panel strip), and Edit as a ghost button on the strip. An empty box is the same panel, with a light-blue + button in place of Edit. |
| Empty Signal Picture | Not described | Start me at zero is a text button at the left; Add your numbers is a light-blue secondary button with a plus, at the right. |
| Phone header and past weeks | Not described | The heading sits in a navy band with the statement card under it. Your past weeks is a Panel strip (navy head) with its week pager on the light-blue band; each row's icon sits in a gradient disc. |
| Signal Picture's icons | Not described | On tablet and desktop each signal's icon sits in a gradient disc (32px), the row centred on it, with more room between the rows. The phone keeps the bare icons. |

### Content Library

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| One thing in full (§4.1) | A large icon, then its title | No large icon, on the phone or in the desktop pane’s head. |
| Header on the phone and tablet | Not described | The navy page header, as every page in the main menu. On the tablet, Make something new and Add your own sit at its right. |
| Add your own (§5) | Lead “Keep anything you want to come back to: a deck, a talk you gave, an article, a bio.”, and under the fields, with a spark, “ExecEngine reads what you add…” | The lead carries both: “Keep anything you want to come back to: a deck, a talk you gave, an article, a bio. ExecEngine reads what you add, and uses it to shape your moves and drafts.” Nothing under the fields. |

### Profile

Profile is rebuilt from the library’s settings rows: one page for phone and desktop, where each edit opens in a pop-up. Its behaviour, copy, focus and accessibility still follow the spec. These are the layout changes.

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Rows (§2) | A label, its value under it, and its action at the right | Settings rows in one white card per group, with the group’s name as a small label above it. On a wide card the value sits at the right (at most half the width) and the description under the label; under 26rem the label, value and description stack. A row that opens something has a chevron, not a button. |
| Desktop width (§2) | The account form’s fields run across the width | The page is one column, at most 48rem wide. Every form is one column, inside a centred pop-up. |
| Editing (§4.1, §4.2, §6) | Edit, Add/Change and Join an organization open their fields in place of the rows | Each opens a centred pop-up with its own title and an ×: “Edit your account”, “Add a backup email” / “Change your backup email”, “Join an organization”. Escape or a tap outside closes it. The rows stay behind it. |
| Edit your account (§4.1) | Edit at the top right of Your account | The last row of Your account, “Edit your account”, with a chevron. |
| Backup email (§4.1) | A row with an Add / Change button | One chevron row: “Backup email”, the why-line as its description, and her address or “Not added” as its value. The whole row opens the pop-up. |
| The pointer to Presence (§3) | A card with the Presence icon, the bold line, the body and a Go to Presence button | A group labelled “Who you are” holding one chevron row: “Who you are lives on Presence” with the body under it. The whole row goes to Presence. |
| Not a member (§4.2) | One row, Membership “None”, with a Join an organization button under it | One chevron row: “Join an organization”, “You are not part of an organization. This account is yours alone.”, and “None” as its value. |
| Leave (§4.2) | The last row, with a Leave button | A chevron row, “Leave the organization”, “Your account and everything in it stay yours.” It opens the same confirm dialog. |
| Download your data (§4.3) | A Request button | A row whose value at the right reads “Request”, then “Requesting…” while it is held. No icon. |
| Sign out (§4.3) | A row with a Sign out button | A chevron row, “Sign out”, “On this browser.” It opens the same confirm dialog. |
| Delete account (§4.3) | A row with the label in the danger colour, “Removes your Positioning Statement and everything you’ve made.”, and a Delete button | A small red button, “Delete account”, on its own under the Your data card, with no description. It is still named “Delete your account” and opens the same delete dialog. |

### Login and the Admin pages

On desktop both logins, member and admin, follow their specs: one dark page, edge to edge, with the wordmark and its line centred over the white sheet.

| Area | The spec says | The build (follow this) |
| --- | --- | --- |
| Member login on tablet (Login §3, §5) | The same as the phone: the dark panel on top (18rem tall), the white sheet rising from the foot; after the first screen the panel shrinks to a band with the wordmark | The same single screen as desktop: the dark page edge to edge, the wordmark and its line centred over a white sheet at most 36rem wide with all corners rounded. The later screens (the code screen and the rest) keep it, with no shrunk band. The phone is unchanged. |
| “or” between the buttons (Login §4.1, Admin login) | A thin line either side | Centred muted text with a thin line on each side running to the column’s edges. |
| How their career feels (Admin dashboard) | Not described | Each answer is keyed by a dot in its bar’s gradient, not a bordered pill. |

The admin profile and the invite code follow “Cancel” under Across every page. Nothing else on the admin pages changed.

## 2. Foundations

The values every page is built from. Each one is a token in `styles/tokens.css`, and that file is the only place a colour, size, radius, border or shadow is written. Pages and components use the role names (`--color-surface-raised`, `--space-before-actions`), never the raw palette, so a value changes in one place. Values here are as on main at commit f6a2006e.

The prototype opens in greyscale so structure is judged before colour; the colour switch on the dock turns the brand palette on. Build from the colour values below: the greyscale is a review aid, not part of the product.

### Colour

**The palette.** Five scales and white. The named colours are navy (blue 800), light blue (blue 200), dark green (green 800), lime (green 300), bright yellow (yellow 400), gold (yellow 700), orange (orange 400) and stone (stone 100). Stone 900 is the ink.

| Scale | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Blue `--brand-blue-*` | #eff3ff | #d4e0ff | #a6beef | #789fe0 | #497fc3 | #22609c | #014472 | #002945 | #03151f |
| Green `--brand-green-*` | #f1fdd8 | #e3faa6 | #d3f36a | #a7db58 | #6ebb5d | #389560 | #087158 | #014b42 | #02302b |
| Yellow `--brand-yellow-*` | #fdf8da | #fdf0aa | #fce46e | #f7d500 | #d3ad04 | #ac8704 | #856300 | #644803 | #432f07 |
| Orange `--brand-orange-*` | #fff0e8 | #ffdac8 | #ffb38f | #fd8143 | #eb5520 | #d72212 | #b30614 | #8a0e15 | #5f0c10 |
| Stone `--brand-stone-*` | #f7f6f1 | #e7e4de | #c7c4bd | #8e8a83 | #68645e | #55504b | #3e3a36 | #24211e | #0e0c0a |

Stone also has 75 (#fbfaf7, the page) and 250 (#d7d4ce, borders). White is #ffffff. Shadows and the photo veil are tinted with blue 900 (`--shadow-rgb`: 3 21 31). The Google and Apple buttons use their own brand colours, kept apart as `--brand-google-*` and `--brand-apple-black`.

**Surfaces.**

| Role | Token | Value |
| --- | --- | --- |
| The page | `--color-surface` | Stone 75 |
| Cards, fields, menus, lists, pop-ups | `--color-surface-raised` | White |
| Hover, on white | `--color-surface-hover` | Stone 150 (a half step, for hover only; 15 Dec) |
| Small accents only: badges, toggles, icon circles, avatars, a chart's picked column | `--color-accent-subtle` | Blue 100 |
| Pressed | `--color-surface-active` | Blue 200 |
| Selected: where you are, or the item open | `--color-surface-selected` | Blue 100. Never a thick left edge with it. |
| The light-blue band at the head of a white card: the Panel band head, the check-in read-back strip, Presence's past-weeks pager, the admin's Still filling in band | `--color-surface-band` | Blue 200 |
| A small note that something moved (the spark note), with a white 2px halo | `--color-surface-note`, `--color-halo` | Green 200, white |
| Dark surfaces: the top of Home, the login page | `--color-surface-inverse` (hover `-inverse-hover`, deepest `-inverse-deep`) | Navy (blue 800), hover blue 900 (one shade darker, 16 Dec), deepest blue 900 |
| Quiet fills, such as a grey chip | `--color-surface-quiet` (hover `-quiet-hover`) | Stone 200, hover stone 250 |
| Disabled: off, never tappable | `--color-surface-disabled` | Stone 200 |
| Her own things (Core Strengths and the rest) | `--color-surface-her-band`, text `--color-text-on-her-band`, edge `--color-border-her-band` | Green 200, text green 800, edge green 400 |
| The scrim behind a pop-up | `--color-overlay` | Blue 900 at 48% |

**Retired: light-blue cards and panels.** Never use light blue (Blue 100 or Blue 200) as the background of a card, panel or callout on the stone page; it vibrates against the stone. Cards are white (`--color-surface-raised`) with the stone edge, or navy. Light blue stays for buttons, hover and selected states, the small accents above, and one band: the head of a Panel band card (`--color-surface-band`), always on a white card.

**Text.**

| Role | Token | Value |
| --- | --- | --- |
| Main text | `--color-text-primary` | Stone 900 |
| Secondary text | `--color-text-secondary` | Stone 600 |
| Muted text, such as a message under a group | `--color-text-muted` | Stone 500 |
| Disabled text (exempt from contrast) | `--color-text-disabled` | Stone 400 |
| Labels, eyebrows, captions and notices on a light surface: the one blue for text | `--color-text-label` | Blue 600 |
| Links and anything she can tap that is text | `--color-text-link` | Navy. On hover the underline thickens to 2px; the colour stays. |
| Text on dark | `--color-text-inverse`, muted `--color-text-inverse-muted` | Blue 100, muted blue 300 |
| A headline on dark | `--color-headline-on-inverse` | Bright yellow (yellow 400) |
| An eyebrow on dark | `--color-eyebrow-on-inverse` | Blue 200 |

**Borders.** `--color-border` stone 250 for every card, field and divider (`--color-border-subtle` is the same). `--color-border-strong` stone 400 where a line must show against white. On dark, `--color-border-inverse` blue 700. The Positioning Statement's hairlines are `--color-statement-divider`, blue 600: softer than white on the navy.

**Actions.**

| Role | Token | Rest, hover, pressed | Text on it |
| --- | --- | --- | --- |
| Primary button | `--color-action` (`-hover`, `-active`) | Yellow 400, 500, 600 | Stone 900 (`--color-text-on-action`), never white or navy: 13.5, 9.1 and 5.8 to 1 |
| Secondary button | `--color-action-secondary` | Blue 200, 300, 400 | Navy |
| Danger button | `--color-danger` | Orange 700, 800, 900 | White |
| A navy icon control on a light surface, such as the Save bookmark | `--color-action-strong` | Navy, unchanged on hover; saved fills it. On a dark picture (cover, logo, photo) it turns blue 100 (`--color-text-inverse`), and on a photo or art it takes `--shadow-icon-on-photo` | No fill |
| The current page in the phone menu | `--color-surface-raised`, `--color-border`, `--shadow-sm` | The same as the desktop rail: white with the stone edge and a small shadow, the name semibold. No fill, no bar (15 Dec) | — |
| The current tab in the desktop rail | `--color-surface-raised`, `--color-border`, `--shadow-sm` | White with the stone edge and a small shadow; the name semibold | — |
| Her initials when on Profile | `--color-surface-inverse` | A navy ring | — |
| A selected pill or chip | `--color-selected` | Navy | Blue 100 |
| Gold accent on light, and on dark | `--color-accent`, `--color-accent-on-inverse` | Yellow 700 on light, yellow 400 on dark. Text highlight `--color-accent-soft` yellow 100. |  |

**Messages and feedback.**

| Role | Token | Value |
| --- | --- | --- |
| The green bar at the top when something is saved (SuccessToast), and the win note on Home | `--color-toast-success-surface`, text `--color-toast-success-text` | Green 700 with white (6:1) |
| A success note at the top of a page (PageNote) | `--color-note-success-*` | Green 100, with a green 700 edge and icon |
| An error | `--color-feedback-danger-surface`, `-text`, `-border` | Orange 100, text orange 700, edge orange 500 |

**The label row's blue part** says when or where a card stands: time left (“3 weeks left”), the match (“Good match”), or a status (“Draft”, “Awaiting feedback”, “Saved”) (16 Dec).

**The kinds of opportunity.** One colour each, shown as a 4px strip across the top of the card's words (under the picture on a large card, across the card's top on medium and compact) and a dot before its label (15 Dec). The dot is outlined 1px in the kind's edge colour, on cards as on the Workshop badge: Read Blue 500 outlined Blue 600 (Read was Blue 600, too close to navy), Pitch lime outlined Green 500 (two steps, as lime is faint on white), Post and Attend one step darker (16 Dec). The label always names the kind, so colour is never the only cue.

| Kind | Token | Colour, edge |
| --- | --- | --- |
| Read | `--color-kind-read` | Blue 500, edge blue 600 |
| Pitch | `--color-kind-pitch` | Lime (green 300), edge green 500 |
| Post | `--color-kind-post` | Green 600, edge green 700 |
| Attend | `--color-kind-attend` | Orange 400, edge orange 500 |
| Press: she starts it in the Workshop; the feed never suggests one | `--color-kind-press` | Ochre (yellow 600), edge yellow 700 (16 Dec: was stone, which read as disabled). Far darker than the action yellow (yellow 500), so it never reads as a button |

**How she feels.** The weekly check-in's Good, Indifferent and Bad are the only sentiment colours in the product, used for the check-in and the Admin dashboard's "How their career feels". Each is a gradient: its colour at the top, fading lighter to the foot.

| Answer | Token | Top to foot |
| --- | --- | --- |
| Good | `--gradient-feeling-good` | Green 700, green 600, green 400 |
| Indifferent | `--gradient-feeling-indifferent` | Yellow 400 to yellow 200 |
| Bad | `--gradient-feeling-bad` | Orange 500 to orange 200 |

**Pictures and decoration.**

| Role | Token | Value |
| --- | --- | --- |
| A feed card's picture before it has one, tinted by kind, with an icon in the matching ink | `--color-image-event`, `-podcast`, `-article`, `-read` (inks `-ink`) | Blue 200, blue 300, yellow 200, green 200. Inks navy, navy, yellow 800, green 800. |
| The veil over a photo, so words on it hold | `--color-image-veil` | Blue 900 at 60% |
| The horizon line | `--gradient-horizon`, 4px tall | Blue 200, orange 300 at 55%, yellow 200, left to right. Kept in the system for later; not used in the app for now (sheets and drawers no longer carry it). |
| The dawn disc behind a navigation icon | `--gradient-tool-chip` | From the foot: yellow 200, orange 300, blue 200 |
| The disc behind an icon that marks a kind of item, such as Awaiting Feedback (32px with a 20px icon) | `--gradient-icon-secondary` | From the foot: yellow 300, green 200, blue 300 |

**Contrast.** Every pair in use meets WCAG 2.2 AA: 4.5:1 for text, 3:1 for controls and focus. Three pairs fail and must not be used: yellow 700 on navy (2.7:1), so on dark use yellow 400; yellow 400 or orange 400 on white, so on light use yellow 700 or orange 600; and yellow 700 on blue 200 for small text (4.2:1).

### Type

**Three faces, one job each.** All three are Google Fonts, loaded in `styles/fonts.ts`.

| Face | Token | Job | Fallback |
| --- | --- | --- | --- |
| Rethink Sans (variable, 400 to 800) | `--font-display` | Page titles and section headings | Helvetica Neue, Arial, sans-serif |
| Inter | `--font-body` | Body copy and every piece of interface text: labels, buttons, card titles, eyebrows | Helvetica Neue, Arial, sans-serif |
| Libre Baskerville | `--font-serif` | Rare editorial moments: a pull quote, the login's line, the north star, a figure such as a stage number. Never body copy. | Georgia, Times New Roman, serif |

The Continue with Google button alone is set in Google Sans Medium, as Google's branding asks. Weights in use are 400, 600 and 700 (Google Sans 500).

**Type roles.** Text is set by role, never by a loose size. Each role is a group of tokens (`--type-<role>-font`, `-size`, `-weight`, `-leading`, `-tracking`).

| Role | Used for | Face | Size | Phone size (where a page steps down) | Weight | Line height | Tracking |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Display | The largest moment on a screen | Rethink Sans | 48px | 36px | 600 | 1.15 | 0 |
| Title | Page titles: every h1 | Rethink Sans | 36px | 28px | 600 | 1.15 | 0 |
| Heading | Section headings: every h2 | Rethink Sans | 28px | 22px | 600 | 1.3 | 0 |
| Smaller headings | h3, h4, h5, h6 | Rethink Sans | 22, 18, 16, 14px |  | 600 | 1.15 | 0 |
| Subheading | A strong line inside a section; a list row's main line | Inter | 16px |  | 600 | 1.3 | 0 |
| Card title | Every card's title, small or large: ActionCards on Home and Insights, the win note (16 Dec: was 16 on small cards, 18 on large) | Inter | 18px |  | 600 | 1.3 | 0 |
| Body | Reading text | Inter | 16px |  | 400 | 1.7 | 0 |
| Body small | Descriptions, secondary lines, messages under a group | Inter | 14px |  | 400 | 1.7 | 0 |
| Label | Field labels and button text | Inter | 14px |  | 600 | 1.3 | 0 |
| Caption | Fine print and meta lines | Inter | 13px |  | 400 | 1.3 | 0 |
| Eyebrow | The small line above a title, in capitals; a settings group's name (Group title merged in, 16 Dec) | Inter | 12px |  | 600 | 1.3 | 0.08em |
| Editorial | Pull quotes and serif lines; smaller steps 18 and 14px (the 14px step at 600) | Libre Baskerville | 28px | 22px | 400 | 1.3 | 0 |
| Figure | A number set as a figure; 36px for the stage number on the plan track | Libre Baskerville | 22px |  | 700 | 1.15 | 0.04em |

**Eyebrow colour (16 Dec).** On light, an eyebrow is always the label blue (`--color-text-label`, Blue 600), as Why it fits; no body text is that blue, so an eyebrow never matches its words. This covers Insights' date headers, Workshop's step labels and the Signal Picture's Start and Now. The kind label on a card stays dark beside its coloured dot. On navy it takes the colour the words under it don't: yellow (`--color-eyebrow-on-inverse`) over white words, white (`--color-eyebrow-over-accent`) over yellow words (Insight of the day over its quote, Your Positioning Statement over hers, the Signal Picture's date over its title).

**The size scale** behind the roles: 11, 12, 13, 14, 16, 18, 22, 28, 36 and 48px; 15 and 32 were dropped (16 Dec): the menu names went to 14 and nothing used 32 (`--text-2xs` to `--text-4xl`). Line heights 1.15, 1.3, 1.55 and 1.7 (`--leading-tight` to `--leading-relaxed`).

**Links** are navy with a 1px underline set 0.2em below the text. On hover the underline thickens to 2px; the colour does not change. A link dressed as a button keeps the button's look.

**Reading width.** Body text runs at most 68 characters wide (`--content-measure`); a lead sentence beside a wider column runs at most 42 (`--content-measure-short`), about eight words to a line.

### Spacing

**The scale:** 2, 4, 8, 12, 16, 20, 24, 32, 48, 64 and 96px (`--space-3xs` to `--space-4xl`; 20px is `--space-md-lg`). Every gap is one of these.

**Space above buttons.** How far a set of buttons sits below the last thing above it depends on where it is:

| Where | Token | Gap |
| --- | --- | --- |
| Short forms and compact cards | `--space-before-actions-compact` | 16px |
| Pop-ups and cards | `--space-before-actions` | 24px |
| A page's own buttons, such as onboarding's Continue | `--space-before-page-actions` | 48px |

A page's main start or continue button is pinned to the foot of the page, never left hanging under the last line of text.

**Named gaps.** Pages use these names, so the same relationship always gets the same space.

| Between | Token | Gap |
| --- | --- | --- |
| The screen's edge and its content, left and right | `--space-screen-side` | 16px |
| The top of a screen and the first thing on it | `--space-screen-top` | 24px |
| Sections | `--space-between-sections` | 32px |
| Cards in a list | `--space-between-cards` | 12px |
| Inside a card | `--space-card-padding` | 16px |
| Inside a feature card, which holds more | `--space-feature-padding` | 20px |
| An eyebrow and the title under it | `--space-eyebrow-title` | 4px |
| A title and the copy under it | `--space-title-copy` | 8px |
| Paragraphs | `--space-paragraph` | 12px |
| Copy and the card under it | `--space-copy-card` | 16px |
| A group's title and its card | `--space-group-title` | 12px |
| Chips, file boxes, tiles and small links in a group | `--space-list-tight` | 8px |
| Lines of words, bulleted or numbered | `--space-list-item` | 16px, more than paragraphs (12) on purpose: list items are separate thoughts she scans (16 Dec) |
| Items with a divider between them | `--space-divided-item` | 20px |
| Groups in a drawer, and the space inside one | `--space-drawer-groups`, `--space-group-title` | 24px, 12px |

**Pills and numbered steps.** A pill is 36px tall with 8px above and below and 16px each side; pills sit 8px apart across and down. A numbered circle is 28px with a 16px numeral and 16px to its text; numbered items are 16px apart. The large action card's picture band is 144px tall.

### Shape: corners, borders and shadows

**Corners.** 3, 6, 10, 16 and 20px, plus fully round (`--radius-xs` to `--radius-xl`, `--radius-pill`).

| What | Token | Corner |
| --- | --- | --- |
| Buttons and pills | `--radius-button` | Fully round |
| Cards, lists and the login's white sheet | `--radius-card` | 20px |
| Fields and menus | `--radius-field`, `--menu-radius` | 10px |
| The focus ring | `--radius-xs` | 3px |

**Borders.** 1, 2 and 3px (`--border-width-thin`, `-medium`, `-thick`). Cards and fields have a 1px stone 250 border (`--border-thin`). A link's underline goes from 1px to 2px on hover.

**Shadows.** All tinted with blue 900, so they read as part of the palette.

| Token | Value | Used for |
| --- | --- | --- |
| `--shadow-xs` | 0 1px 2px at 6% | The lightest lift: a chosen option in a toggle group, the chat box |
| `--shadow-sm` | 0 1px 3px at 8%, with 0 1px 2px at 4% | Small raised pieces: a switch's knob, a selected tab, the current tab in the desktop rail |
| `--shadow-md` | 0 4px 12px at 10%, with 0 1px 3px at 6% | The draft editor, a chart's tip. Never a card resting on the page (16 Dec) |
| `--shadow-lg` | 0 12px 32px at 14%, with 0 2px 8px at 6% | Anything that comes forward: every pop-up and sheet over a dimmed screen, the phone's menu, the advisor's check-in, the green success bar, the sign-in email notification (16 Dec) |
| `--shadow-rail-edge` | 6px 0 16px, pulled in 12px, at 20% | The desktop side menu's right edge: fixed navigation the page scrolls past (16 Dec) |
| `--shadow-panel` | 8px 0 40px at 18% | A panel sliding in from the side |
| `--shadow-icon-on-photo` | Two soft dark halos | A light icon set straight on a photo |

**Hover (16 Dec): one shade darker than what it sits on.** White goes stone (`--color-surface-hover`); the pale blue band goes Blue 300; a coloured button goes to its darker shade; navy goes Blue 900 and green Green 800. Selected content is pale blue (`--color-surface-selected`); the current page in the nav is white with an outline and the small shadow. Text links don't fill: their underline thickens. An icon-only button draws its hover as a 32px circle centred in its tap area.

**When to use a shadow (16 Dec): by what's behind it.**
- **None** for cards resting on the page: they use their outline.
- **Small** (`--shadow-xs`, `--shadow-sm`) to lift one thing on the page: a hover, the current item, a chosen option.
- **Edge** (`--shadow-rail-edge`) for fixed navigation the page scrolls past: the desktop side menu. The phone and tablet top bar scrolls away with the page, so it has none.
- **Medium** (`--shadow-md`) for the few raised pieces listed above: the draft editor, a chart's tip.
- **Large** (`--shadow-lg`) for anything that comes forward: every pop-up, sheet and the phone's menu over a dimmed screen (the dim and the shadow go together), and what floats over the page with nothing behind it: the success bar, the sign-in email notification.

### Focus, motion and layering

**Focus.** Every control that takes focus shows a 2px navy ring, 2px outside it, with 3px corners (`--focus-ring`, `--focus-ring-offset`). On a dark surface the ring is white (`--color-focus-inverse`), to keep 3:1. A focused field's border turns navy (`--color-field-focus`). The ring shows for keyboard focus only, and is never removed without a replacement.

**Motion.** Three speeds and two curves.

| Token | Value | Used for |
| --- | --- | --- |
| `--duration-fast` | 120ms | Colour changes on hover and press |
| `--duration-base` | 200ms | Most movement |
| `--duration-slow` | 320ms | Entrances, such as Home's content arriving and the success bar flying in |
| `--easing-standard` | cubic-bezier(0.2, 0, 0, 1) | Things arriving or changing |
| `--easing-exit` | cubic-bezier(0.4, 0, 1, 1) | Things leaving |

When she has asked for reduced motion, movement and pulses stop and changes happen at once.

**Layering.** Sticky bars sit at 10 (`--z-sticky`), menus at 30 (`--z-menu`) and the scrim behind a pop-up at 50 (`--z-scrim`). The 40 and 60 layers belong to the prototype's own dock and hub, not the product.

### Sizes and layout

**Things she taps.** A button is 44px tall with 20px each side (`--button-height`, `--button-padding-inline`). Nothing tappable is smaller than 44 by 44px (`--button-target`): a compact button keeps an invisible 44px band around it. A round icon button is 44px; inside a field it is 32px. Menus are 15 to 20rem wide.

**Small marks.** A kind’s dot is 8px, outlined 1px in the kind’s edge colour, with no halo. The logo is 20.8px tall in a header and 36px where it stands alone. A list row's leading picture or icon is 36px.

**Widths.**

| Size | Width | The page's space |
| --- | --- | --- |
| Phone | 393px | 670px tall: what Chrome on iPhone leaves between its status bar (44px), address bar (56px) and toolbar (82px), bars showing, as a page first loads |
| Tablet | 820px | 1124px tall, under the 56px address bar |
| Desktop | Fills the window | A full-width section such as Home is at most 72rem wide; a single column such as Profile at most 48rem |

ExecEngine is a website on the phone's browser, not an app, so every phone screen, sheet and menu must work in that 670px. In the prototype the size is chosen on the dock and styles follow it through `data-viewport` on the frame; production will use the window's width.

## 3. Components

The 67 library components the two MVPs are built from: every one that ExecEngine MVP or Admin Dashboard MVP shows, directly or inside another component. Build each one once and reuse it; a page should not draw its own version of something listed here.

Each component is shown live, with every variant and state, in the [component catalogue](/showroom/components). Every name in the tables below opens the catalogue on that component. What the catalogue renders is the real component, not a copy, so it always matches the pages.

The tables follow the group each component belongs to (primitives, form controls, cards, layout, navigation, feedback). Variants are the ones the catalogue shows, which also cover hover, focus, pressed, disabled, loading, error, empty and long text wherever they apply.

### Primitives

| Component | What it is | Where in the MVP | Variants shown |
| --- | --- | --- | --- |
| [Button](/showroom/components#button) | The action control. Primary (yellow) carries the one most important action on a surface; secondary (light blue) and ghost step back; danger (red) only confirms something that can't be undone. 44px tall, fully round, label type. Cancel is never a button: it is a link in StepActions. | Every page | Primary, secondary, ghost and danger, each at rest, hover, focus, pressed and disabled; primary loading; small; full width |
| [Icon](/showroom/components#icon) | The icon set: about 40 icons on a 20px grid, stroked in the text colour around them. Always decorative, always beside a visible or hidden label. | Every page | Every icon |
| [Badge](/showroom/components#badge) | A small label: a status, a tag, or a date tag. The word is always there, so it never depends on colour. Cards, the Library and an opened opportunity use the action card's label row instead (16 Dec). | Admin dashboard (the cohort figure) | Neutral, with an icon, a date, Draft, In review, Approved, Archived |
| [CloseButton](/showroom/components#closebutton) | The one close button for every sheet, takeover and pop-up: a flat × in a 44px round tap area, no circle or shadow. Its name is read aloud and shown as its tooltip. | Every sheet and pop-up | Rest, hover, focus, pressed, disabled |
| [TextLink](/showroom/components#textlink) | A link, underlined by default so it shows without colour. Quiet drops the underline in dense lists. | Presence | Default, hover, focus, quiet, standalone |
| [Disc](/showroom/components#disc) | The gradient circle behind an icon. Primary (the dawn gradient, 40px) marks a section of the app; secondary (the day sky, 32px) marks a kind of item; large (64px) for a moment with the screen to itself; extra small (24px) in a line of text; and a count after a heading. Given a size, a count becomes a figure: the number in the figure type (18px; in the large disc, the large figure size). | Home, onboarding, Presence, Content Library, Week in Review | Primary, primary small, secondary, secondary large, secondary extra small, count, two-digit count, figure |
| [Logo](/showroom/components#logo) | The ExecEngine logo. Dark (gold and navy) on stone and blue 100; light (bright yellow and light blue) on any dark colour. | Through Wordmark | Dark on stone, light on dark, dark extra large |
| [Wordmark](/showroom/components#wordmark) | The logo as the product places it, optionally with a product line after it ("Enterprise"). Every appearance of the logo goes through it. | Headers, the welcome, both logins | Medium in a header, medium with a suffix, extra large on a welcome |
| [AdvisorMark](/showroom/components#advisormark) | ExecEngine's mark in a conversation: a centre with six points around it. Decorative. | The check-in, the Log, onboarding's north star, the Admin weekly letter | 20px in a message, 48px large |

### Form controls

| Component | What it is | Where in the MVP | Variants shown |
| --- | --- | --- | --- |
| [Input](/showroom/components#input) | The text field, one line or several. A label is required; a hint and an error sit under it, tied to the field, and an error never relies on colour. A field can carry a button inside its foot (MicButton). | Every form | Default, hover, focus, with a hint, filled, required, error, disabled, placeholder, several lines, pill, pill filled |
| [CodeField](/showroom/components#codefield) | A one-time code drawn as six boxes but typed into one real field, so paste, the phone's code suggestion and screen readers work. | Both logins, onboarding's email check, changing an email on Profile | Empty, focus, half filled, wrong code |
| [Checkbox](/showroom/components#checkbox) | One yes-or-no choice, its label beside it. A native checkbox, drawn larger. | Both logins (Keep me logged in) | Unticked, ticked, hover, focus, pressed, disabled, a long label |
| [ChipGroup](/showroom/components#chipgroup) | Chips to pick one, or up to a set number. At the limit the others turn off and the legend says why. | Onboarding's north star, the Workshop | Single, chosen, equal width, words at the left, a line under each, several at the limit |
| [Select](/showroom/components#select) | A drop-down on the browser's own select, dressed as a text field. | The Workshop's builder (theme, tone, format, audience) | Default, empty, hover, focus, chosen, a long choice cut at the chevron, disabled |
| [NumberField](/showroom/components#numberfield) | A number she types, with what it counts beside it: the label on the left, a short field on the right. | Presence, adding her signal numbers | Empty, filled, hover, focus, a long label |
| [ToggleGroup](/showroom/components#togglegroup) | A row of options where one is chosen, built on native radio buttons, so arrow keys and screen readers work. | Content Library, Add your own (a file or a link) | Default, second option chosen, an option disabled, label hidden, small |
| [MicButton](/showroom/components#micbutton) | Speak instead of typing: a toggle inside a field's foot, named for what pressing it will do. | Every chat, onboarding's answers | Default, listening, disabled |
| [ChatComposer](/showroom/components#chatcomposer) | The chat's message field, pinned to the foot: type or speak, then send. Send stays off until there's something to send, and while ExecEngine is writing. | The check-in, the Log, onboarding's north star, the Admin weekly letter | Empty, with voice, typed, listening, disabled, sending held |
| [QuickReplies](/showroom/components#quickreplies) | Answers to tap, above the composer; choosing one sends it. A way past the question is quieter than the answers; in a pick-several question the chips toggle. | The same chats | Prompts, with a skip, pick several, empty |
| [ProviderButtons](/showroom/components#providerbuttons) | Continue with Google and Continue with Apple, full width, each exactly to its maker's guidelines (Google's dark theme in Google Sans; Apple's black). | Both logins, onboarding's account step | Rest, hover, focus, pressed |
| [DropdownMenu](/showroom/components#dropdownmenu) | A menu button and its floating panel, to the standard menu-button keyboard pattern. It flips to stay on the screen. | Admin dashboard and weekly letter (Download) | Closed, open, hover, focus, pressed, nothing to choose, a long label |
| [CohortForm](/showroom/components#cohortform) | Starting a cohort: its name, expected size and start date. Nothing about the people in it. | Admin dashboard, profile and weekly letter | Blank, filled, sent incomplete, no start date, a long name |
| [DateRangePicker](/showroom/components#daterangepicker) | The Admin dashboard's dates: a field with arrows either side, opening ranges and two months of calendar, weeks from Monday. | Admin dashboard | This week, open, choosing the last day, a range, one day, since launch, hover, focus, pressed, weekly, weekly open, before the first figures |

### Cards

| Component | What it is | Where in the MVP | Variants shown |
| --- | --- | --- | --- |
| [ActionCard](/showroom/components#actioncard) | One card for everything she can act on, at three sizes. Large: a picture band over a 4px divider in the kind's colour (her own tasks, such as Follow up, Week in review, Deadline coming up, Momentum, the weekly check-in and Signals, all take one light blue band, Blue 300 with a navy icon; 16 Dec), Save at the picture's top right, the bookmark alone in yellow (`--color-accent-on-inverse`) at 28px (31px in More details, which has the room), with the soft dark halo on a photo or cover; saved fills it (15 Dec) (Home's Next Moves, the Insights feed); with no picture, the band is navy with the kind's icon in its on-navy colour (16 Dec). Medium: a 4px strip in the kind's colour across the card's top (in the catalogue; no MVP page uses it now). Compact: the same top strip, one detail (lists such as Upcoming). The kind's colour is always a strip across the top of the words, never a line down the left (15 Dec). Every size shares the body: the kind's dot and word, title, details, Why it fits, the foot. 16px inside, 8px between parts, 16px before Why it fits, 24px before the foot. | Home, Insights & Opportunities | Large (a pitch, ExecEngine's own move, a deadline), medium (open, saved, a read with no match, long text), compact |
| [InsightOfDay](/showroom/components#insightofday) | The insight of the day on navy: the lightbulb in a dawn disc, the quote as the yellow headline (never cut), its source in white, one yellow button (Read it, Listen or Watch), and Why it fits under a hairline. Stacked and centred on phone and tablet, inset in Home's navy top; wide on desktop. | Home | Default, wide, inset, a podcast, a talk, long text, without Why it fits, the button's hover, focus, pressed |
| [GameplanWelcome](/showroom/components#gameplanwelcome) | What ExecEngine is, in Eric's words: the headline, what it helps with, the four parts of her gameplan, the closing serif line, one button. Opens in a pop-up on Day 1. | Home, Day 1 | Default, wide, long text, the button's hover, focus, pressed |
| [SignalPicture](/showroom/components#signalpicture) | Where she stands: a two-tone card, its title in a navy head, then her six signals with an icon each, where she started beside where she is now. A win to add or what just went up sits on a strip under the head; then the way to change her numbers and one next move. | Presence & Signal Data | Default, a win to add, just grew, empty (every signal at zero), adding her numbers, some missing, long text |
| [BaselineList](/showroom/components#baselinelist) | Inside SignalPicture: one row per signal, the start beside now. A value that hasn't moved shows the same number twice. Never a score or a target. On tablet and desktop each icon sits in a gradient disc (32px), the row centred on it; on the phone the icons are bare. | Presence | Moved, with icons, not moved, text values, a link, long text |
| [Spark](/showroom/components#spark) | Inside SignalPicture: a small note when something she can see has moved. Warm, never claiming her work caused it, no streaks; the newest only, dismissed for good in one press. | Presence | One note, two, her first of a kind, dismissed with ×, added for you, long text, empty |
| [StatementCard](/showroom/components#statementcard) | Her Positioning Statement on a navy card: her sentence, then her role today, an arrow, and the role she's aiming for. Each role sits at the right of its pin or flag in a gradient disc (32px), left-aligned; the hairlines are `--color-statement-divider`. | Presence, onboarding | Default, suggested role, empty, long text, Edit hover and focus |
| [FillFromFile](/showroom/components#fillfromfile) | A callout over Who you are about her resume and LinkedIn screenshots: offers to fill in her core strengths and leadership impact, or says it did, listing the files. | Presence, onboarding | Filled from her files, empty, one screenshot, updating, a file swapped, every file out, loading, long text, Choose hover and focus |
| [PastWeeks](/showroom/components#pastweeks) | Her past weeks under the Signal Picture, one week at a time between two arrows: its week in review and a check-in not yet had. A Panel strip (navy head); the week's name and arrows sit on the light-blue band; each row's icon in a gradient disc. | Presence | Default, two weeks (newest, earlier), review only, check-in only, five weeks, long text, button states |
| [ChatMessage](/showroom/components#chatmessage) | One message in a conversation. ExecEngine's words sit on the page at full width (the mark and name are hidden in every MVP chat, 16 Dec); hers sit at the right in dark bubbles and can carry “Change this answer”. Typing shows three dots, hidden from screen readers. | The check-in, the Log, onboarding's north star | From ExecEngine (starting a run, later in a run), from her, typing |
| [ColumnChart](/showroom/components#columnchart) | One series as columns, blue gradient bars 32px wide; it can lead with the series' total as a card (the number in a large figure disc); no legend, the heading names it. Each column is a button that sets the readout above; its numbers are also a hidden table. | Week in Review (moves by day) | Biggest day chosen, another chosen, hover, focus, empty, long text |
| [LineChart](/showroom/components#linechart) | One series as a line, light gridlines at top, middle and zero. Each point is a wide button that sets the readout and moves the crosshair; also a hidden table. | Week in Review (how her post landed) | Latest chosen, another chosen, focus, empty, long text |
| [SettingsGroup](/showroom/components#settingsgroup) | A labelled white card of settings rows. The label is a real heading. | Profile, Admin profile | Default, rows without icons, label hidden, a long label |
| [SettingsRow](/showroom/components#settingsrow) | One row: opens something (with a chevron), does something at once, or shows a value. Value at the right, description under the label; they stack under 26rem. | Profile, Admin profile | Opens (rest, hover, focus, pressed, current), no icon, no value, action, action loading, read only, read aloud differently, a long value cut short |
| [DeletionDetail](/showroom/components#deletiondetail) | Deleting the account: exactly what goes, read from her account, with a way to take a copy first and no guilt language. | Profile | One draft, none, several, downloading a copy |
| [AccountPicker](/showroom/components#accountpicker) | Stands in for Google's or Apple's own account picker. | Both logins, onboarding | Google, Apple, hover, focus, pressed, a long address |
| [SignInEmail](/showroom/components#signinemail) | The sign-in email drawn as a message: a neutral subject and the one-time code, no button. | Both logins | Default, a long address |
| [CohortFigure](/showroom/components#cohortfigure) | One cohort figure: the number, what it's out of, and which way it moved when at least 10 people are behind the change. Filling in while the program is young; hidden under 10 active, naming the rule. | Admin dashboard | Shown, large, with its definition, with a bar or a ring, moving up or down, filling in, hidden, thousands, long text |
| [Meter](/showroom/components#meter) | A share drawn as a ring (the figure a card leads with) or a bar (the rest), beside the figure it repeats. Decoration for screen readers. | Admin dashboard | Bar (default, filling in, full, empty), ring |
| [ReadinessBars](/showroom/components#readinessbars) | Answers grouped per answer, each named in a pill with its dot, a stone bar for the start beside one for now in the answer's colour. Also draws How their career feels with the feeling gradients. | Admin dashboard | The pilot, the demo, no change, How their career feels |
| [WeeklyTrend](/showroom/components#weeklytrend) | People active each week since the start, as fading bars; this week, still going, is darker. A week under 10 is a gap. Arrow keys pick a week; also a table. | Admin dashboard | Every week, whole weeks only, taller, filling its height, a week picked, a gap, three weeks in, hidden, half a year |
| [InviteCode](/showroom/components#invitecode) | The cohort's one shared code: copy it, make a new one, close the cohort. How many joined is a count, never a list; both changes ask once. | Admin dashboard, weekly letter | Open, no one yet, copied, asking for a new code, new code made, asking to close, closed, compact |

### Layout

| Component | What it is | Where in the MVP | Variants shown |
| --- | --- | --- | --- |
| [Sheet](/showroom/components#sheet) | The pop-up. On the phone it rises from the foot of the screen, inside the browser's page area; on desktop it is centred. It does the modal work itself: focus moves in and stays, Escape closes it, the page behind goes inert, focus returns to what opened it. It can start focus on a chosen field. | Every edit and detail | Open, tall, modal, full screen |
| [ConfirmDialog](/showroom/components#confirmdialog) | One short question before something that can't be taken back: the action first, the way back under it. Cancel, Escape and a tap outside change nothing. | Profile (sign out, leave, delete), Content Library, Admin profile | Default, danger, long text |
| [DetailPanel](/showroom/components#detailpanel) | The frame a detail sits in: a heading and, in a sheet, a close button. A sheet on phone and tablet; fills the pane on desktop. | Logins, onboarding, Profile | In a sheet, in the desktop pane, a long heading |
| [StepActions](/showroom/components#stepactions) | The foot of a step or form: the main action at the right, and the way back or out (Previous, Cancel) as a text link at the left. Alone, the main action is full width on the phone. | Every form and step | Main action alone, Cancel and Save, Previous and Next, main action disabled |
| [PinnedFoot](/showroom/components#pinnedfoot) | The main action pinned to the foot of a scrolling area, content scrolling under a soft fade. Carries the bottom inset itself. | Onboarding's guided pages on the phone, the Day 1 welcome | On the page, on navy |
| [GuidePage](/showroom/components#guidepage) | One page of guided onboarding: the page, and its main action at the foot. With an answer drawer, the question stays on the page. | Onboarding | Cover, a page, a foot of its own |
| [OnboardingSteps](/showroom/components#onboardingsteps) | Onboarding's three parts across the dark header (Account, Positioning Statement, Your Future), each with a thick bar under it; done and current are filled, the current name bold. | Onboarding | Each of the three parts current |
| [Welcome](/showroom/components#welcome) | The login welcome (component Welcome; it was WelcomeSplit): one dark page, the wordmark and one serif line, the form on a white sheet centred. Single is the default; the split layout is archive only (16 Dec). | Both logins | Default, error, single screen (the logins), with a suffix (Enterprise), compact, with a footer, empty |
| [StepHeader](/showroom/components#stepheader) | The top of a step: eyebrow, heading and a line. The heading can take focus, so focus is never left on a control that has just been replaced. | Both logins, inside Welcome | Default, with an eyebrow, with a line |
| [CardCarousel](/showroom/components#cardcarousel) | A row of cards she swipes or steps through, the next one peeking. Previous, Next and a count are there for anyone who can't swipe; left out with one card. | Home on the phone | Three cards, one card, Previous off at the first, long text |
| [SidePanel](/showroom/components#sidepanel) | A narrow panel beside the main column, holding short lists under headings with counts. | Home on desktop (Upcoming, Awaiting Feedback) | Default, empty, long text |
| [Panel](/showroom/components#panel) | A titled surface; the plain container others build on. Its heading level is set by the page. Strip: a slim navy head over a white body, the title on the Subheading role in yellow. Band: the strip exactly, with a light-blue head (`--color-surface-band`) and the title in ink; a note from ExecEngine. Either can carry an icon before its title. Head padding 8px / 20px; body 20px (`--space-feature-padding`) all round. Strip can stack its head (16 Dec): an eyebrow line, the title (optionally large, 22), a lead line, then the action as a 14 link. | Presence, Week in Review | Default, inverse, strip with Edit, band, with an icon, no header, empty |
| [BuilderStep](/showroom/components#builderstep) | One step of the Workshop's builder: one open at a time with its question and button; done ones fold to a line with Change; the rest wait, greyed. Going on unanswered says what's missing. | Workshop | Open, error, done, Change hover and focus, ahead, long text |
| [DraftRing](/showroom/components#draftring) | Where her draft will appear before it's written: a ring that fills as she answers each step, a spark in the middle, a check when every step is answered. | Workshop on desktop | Two of four, none, all four |

### Navigation

| Component | What it is | Where in the MVP | Variants shown |
| --- | --- | --- | --- |
| [MenuBar](/showroom/components#menubar) | The slim bar at the top of every signed-in page on phone and tablet: the menu button, the logo in the middle, her initials for Profile. It steps aside as she scrolls down and comes back as she scrolls up or anything on it takes focus. | Every signed-in page, phone and tablet | Default, menu hover and focus, on Profile |
| [MenuDrawer](/showroom/components#menudrawer) | The drawer the menu button opens, from the left over a scrim: the logo, a close button and the pages, the current one marked. Modal. | Phone and tablet | Open on Insights, link hover and focus, long text |
| [LibraryTabs](/showroom/components#librarytabs) | Tabs. The chosen tab is underlined and set in the stronger weight, so the line is never the only cue; arrow keys move and choose. On desktop the folders can stand as a column with counts. | Insights (the kinds, each line in its kind's colour), Content Library, the desktop's sections | Default, a folder chosen, just started, kinds, a column, spread across, without counts, with icons, hover, focus, pressed |
| [ConciergePanel](/showroom/components#conciergepanel) | The advisor's frame: his name, the conversation and the composer. A sheet on the phone; a centred card on tablet and desktop. | The check-in, the Log, onboarding's north star | Mid-conversation, on the phone, empty, loading, a long conversation, close states |
| [VersionHistory](/showroom/components#versionhistory) | Every version of a draft, newest first: what made it and when. She can view any and bring one back, which saves as a new version. | Content Library | Latest, an earlier one, only the first, long text |

### Feedback

| Component | What it is | Where in the MVP | Variants shown |
| --- | --- | --- | --- |
| [SuccessToast](/showroom/components#successtoast) | The green bar that drops in at the top when something she did is kept: a white check, one line, a link to where it went, and an ×. Goes after about five seconds, waiting while the pointer or focus is on it; never takes focus; announced politely. | After saving, adding to the library or to Upcoming | Added to your library, added to Upcoming, saved to your drafts, no link, long text, link hover and focus |
| [PageNote](/showroom/components#pagenote) | A small note at the top of a page, in the page, not over it: an icon, a bold line, maybe a line under it, one link and an × (a 32 circle in a 44 tap area, 16 Dec). Light green for something done; brand green with white for a win to add. Stays until closed; never takes focus. | Home (a win to add), Presence | Draft saved, a win to add, long text, link hover and focus |
| [MailNotification](/showroom/components#mailnotification) | The sign-in email arriving as the phone's notification: sender, a neutral subject and a preview. Tapping it opens the email. | Both logins | Default, hover, focus, pressed, a long preview cut short |

### Kept for phase 2

Not in the MVP, kept on purpose. A cleanup must not remove these.

| Piece | What it is | Why it's kept |
| --- | --- | --- |
| [EntryLink](/showroom/components#entrylink) and the wash (`--color-wash-start`, `--color-wash-mid`, `--color-wash-end`) | A link card with a soft blue-to-lime wash (Blue 200, Blue 100, Green 100): an icon, an eyebrow, a title, a line under it ("Today's briefing", "A draft to pick up", "Your plan") | The designer wants the wash for a later phase (16 Dec). No MVP page uses it. |

## 4. Page by page

Each page from top to bottom: its areas, the components in each, and the tokens that set them, on the phone and on desktop. Tablet uses the phone layout unless a page says otherwise; the Admin pages are desktop only. Pages follow the order of the interaction specs, and each names the spec it sits beside. Token names are the ones in Foundations; sizes in brackets are what they come to.

### Shared chrome and navigation

Beside the shared spec. What frames every signed-in page.

**Phone**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Menu bar | The menu button, the logo, her initials; it tucks away as she scrolls down and comes back as she scrolls up | MenuBar | `--color-device-screen`, 1px `--color-border-subtle` under it; 56px tall; menu button 48px round, hover `--color-surface-hover`; initials 32px round on `--color-surface-inverse`, 12px semibold display face, ringed when Profile is open |
| Menu | A panel from the left over a dark scrim: the logo and ×, then the six pages | MenuDrawer | Scrim `--color-overlay`; panel up to 20rem (82% of the screen), `--color-surface-raised`, `--shadow-lg`; the same as the desktop menu (15 Dec): each link its section's primary gradient Disc (40px), the name (`--text-sm`, `--color-text-secondary`) and a line on what's inside (Caption 13, `--type-caption-size`, as the desktop menu; 16 Dec); `--radius-md`, a transparent 1px border; the current page a white card with `--color-border`, `--shadow-sm`, its name semibold in `--color-text-primary`. No fill, no bar |
| Success bar | Flies in at the top after a save, with a tick and × | SuccessToast | `--color-toast-success-surface`, text `--color-toast-success-text`, `--radius-card`, `--shadow-lg`; 12px from the top, at most 28rem; text 14px |

**Desktop**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Page | A rail and a main panel, at most 92rem wide, centred | Page markup | Rail 17rem, then the panel; 48px between them; outer padding 32px top, 24px sides |
| Top bar | The large logo at the left, her initials at the right, across both columns | Logo | 1px `--color-border` under it; initials 40px, 14px |
| Rail | The six pages as tabs, each with an icon in a disc and a line under its name; stays in view; the toggle in the top bar beside the logo closes it to icons only (16 Dec) | LibraryTabs (vertical), Disc | 1px `--color-border` and `--shadow-rail-edge` at its right; tabs `--radius-md`, names 14px, lines Caption 13 in `--color-text-secondary`; the chosen tab `--color-surface-raised`, `--shadow-sm`. Closed, the names become tooltips on `--color-surface-inverse`. |
| Success bar | As on the phone, fixed 16px from the top of the window | SuccessToast | As phone |

### Onboarding

Beside the Onboarding spec. No header. From Account on, every screen is the step bar above a guided page.

**The frame, every screen from Account on**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Step bar | Account, Positioning Statement, Your Future, each with a bar under it; done and current are filled, the current name bold | OnboardingSteps | `--color-surface-inverse`; names 12px display face, semibold, capitals, `--color-text-inverse-muted` (to come) or `--color-text-inverse` (done, current); bar 4px tall, fully round, track `--color-border-inverse`, fill `--color-accent-on-inverse` |
| Guided page | A dark head (kicker, title, line) running to the edges, then the page's questions | GuidePage | Page padding 24px, 24px between parts, at most `--content-measure` wide; head `--color-surface-inverse`, padding 24px; kicker `--type-eyebrow-*` in `--color-eyebrow-on-inverse`; title 28px bold in `--color-headline-on-inverse`; line 16px |

**The screens, on the phone**

| Screen | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Welcome | A full dark cover: the logo, title, line, the serif quote, Get started (which pulses) and a Log in line | GuidePage (cover), Wordmark, StepActions | `--color-surface-inverse`; logo 36px; title 36px; line 18px; quote `--type-editorial-font` at 14px in `--color-text-inverse-muted`; Log in line 14px |
| Account | Google and Apple, a note, "or", email, invite code (a wrong code shows as the field's own error, as the email does); Continue pinned to the foot | ProviderButtons, AccountPicker, Input, PinnedFoot, StepActions | 24px between parts; the pinned foot fades from `--color-surface` |
| Check your email | A pop-up over Account: ×, kicker, title, line, why, six code boxes, send again, Continue | Sheet (modal), CloseButton, CodeField | `--color-surface`, `--radius-xl`, `--shadow-lg`, padding 32px top, 24px sides; title 28px bold |
| Introduction | The whole page on navy: kicker, title, the trail map, line, four lines on what it gives (each with an icon in a disc), Next at the right | Disc, StepActions | `--color-surface-inverse`; 24px above Next |
| Where you are now, Where do you want to go | The dark head (its map hidden on phone and tablet), then the questions. Now: her role with voice, and the resume callout. Go: a field, chips, Show more beside "I can't decide". Previous and Next under them. | Input, MicButton, FillFromFile, ChipGroup, Button, StepActions (small) | 24px between questions; `--space-list-tight` (8px) between chips |
| Go deeper | A chat that rises from near the top, then fills the screen once she's talking | ConciergePanel, ChatMessage, QuickReplies, ChatComposer |  |
| Building it | A navy pop-up with a star and a line, over a darkened screen | Sheet (modal), Disc | `--color-surface-inverse`; padding 32px / 16px; title 18px semibold; scrim `--color-overlay` |
| Her statement | Her Positioning Statement card, then What it does, then Rework and Ready to Go (which goes to Home). Rework opens a pop-up with a field and voice. | StatementCard, Sheet (modal), Input, MicButton, StepActions | Card `--color-surface-inverse`, `--radius-card`, padding 24px / 16px; statement `--type-editorial-*` (22px); What it does label `--type-eyebrow-*` in `--color-callout-label`, body `--type-body-sm-*` |

**Desktop**

| Screen | What changes | Tokens |
| --- | --- | --- |
| Welcome | A centred column, at most 44rem | Title `--type-display-size` (48px); line 22px; quote 18px; Get started up to 24rem wide and 48px tall |
| Every screen after | Full width, with side margins of at least 48px that keep the content within 60rem; the step bar's names 14px, its bars 8px | Head padding 64px top and bottom; title 48px |
| Account | The form and Continue in one column at the short content measure (`--content-measure-short`, 42ch); Continue full width and no longer pinned |  |
| Introduction | Centred: words at the left, the map at the right | 64px between the columns; 48px (`--space-before-page-actions`) above Next |
| Now, Go, her statement | Two halves: the navy head (or her statement card) fills the left half, full height; the questions and buttons at the right, at most 28rem; the step bar spans half | Left half padding 64px; on the statement, where she's headed 36px |
| Pop-ups | Centred cards, at most 68ch; Go deeper at most 600 by 680px | `--radius-xl` |

**On tablet** the dark head is a rounded card rather than running to the edges (except on the Introduction), and page padding grows to 48px sides, 64px top. Continue is pinned only on Account.

### Home

Beside the Home spec. 32px (`--space-between-sections`) between sections. On day one a navy welcome pop-up opens first (Sheet, modal; 37rem wide on tablet, 56rem on desktop).

**Phone**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Navy lead | Running to the screen's edges: the win note (when there is one), the greeting, centred, Insight of the day, and View more insights | PageNote (win), InsightOfDay | `--color-insight-surface`, text `--color-insight-text`; greeting `--type-subheading-*` in `--color-insight-headline`, its line `--type-body-sm-*`; the insight's quote `--type-editorial-*` in `--color-insight-headline`; Why it fits under a `--color-insight-divider` rule in `--color-callout-text-on-inverse` |
| Your Next Moves | A carousel of large cards, one and a bit showing, with arrows and "2 of 5" | CardCarousel, ActionCard (large) | Title `--type-heading-*`; slides 88% wide, 12px apart; cards `--color-surface-raised`, `--border-thin`, `--radius-card`, padding 16px, title 18px; an opportunity's picture band 144px |
| Upcoming | Compact cards, or a bordered empty line | ActionCard (compact) | 12px between cards; empty line 1px `--color-border`, `--radius-card`, padding 16px, 14px |
| Awaiting Feedback | Compact action cards at every size, desktop's side panel included, as Upcoming's (16 Dec): the kind's strip, the label row with when it was sent ("Pitch · Sent Dec 20"), the title, and **Log it** | ActionCard (compact) | As ActionCard compact; `--space-between-cards` apart. The button's name says what for: "Log what happened: *title*" |

**Desktop**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Page | The main panel, at most `--page-max-width` (72rem) | Page markup |  |
| Greeting and insight | No navy block: the greeting at the left, then the insight as one wide card, the quote at the left (2 parts) and Why it fits at the right (1 part) behind a rule; View more insights under it | PageNote (win), InsightOfDay (wide) | Greeting `--type-title-*` (36px); card padding 32px; quote 28px; link 16px under, in `--color-text-primary` |
| Two columns | Your Next Moves two across at the left (2 parts), the cards only as tall as their content, not stretched to the side panel (16 Dec); Upcoming and Awaiting Feedback in a side panel at the right (1 part, at least 18rem) | ActionCard (large), SidePanel | 32px between columns; 12px between cards; panel `--color-surface-raised`, 1px `--color-border`, `--radius-card`, padding `--space-card-padding`, heading display face 22px with a count |

**On tablet** the carousel shows two cards at once (44% wide each). The navy lead stops 8px short of each side, because it bleeds by the phone's 16px into the tablet's 24px margins. That is a build fault, not a design: build it edge to edge.

### Weekly check-in and Log what happened

Beside the Weekly check-in and Log specs. The two are the same chat; Log adds a card at the top saying what she is logging, and has no numbers form.

**Phone**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Scrim | Darkens the page behind | Page markup | `--color-overlay` |
| Sheet | Rises to 7% from the top of the screen, a grab strip and × at its top | ConciergePanel, CloseButton | `--color-surface`, top corners `--radius-xl`, `--shadow-lg` |
| What she's logging (Log only) | The same compact card she tapped Log it on: the kind's strip, the label row with when it was sent, the title (16 Dec) | ActionCard (compact), no action | As ActionCard compact |
| Conversation | The advisor's messages and hers; what she said before as a quote in Inter (16 Dec); her north star on a navy card | ChatMessage | Padding 16px / `--space-screen-side`; 28px between messages; her bubbles `--color-surface-inverse`, `--radius-xl`; the quote with a 2px `--color-border-strong` rule; north star card `--color-surface-inverse`, `--radius-card`, label `--color-accent-on-inverse` |
| Answers | Tap-to-answer choices; the numbers in two columns; Skip at the right | QuickReplies, Input, Button | 16px above, 8px between choices; 12px between number fields |
| Composer | Her message field with voice and send | ChatComposer | `--color-surface-raised`, `--border-thin`, `--radius-xl`; foot padding 8px / 16px / 24px |

**Desktop:** the same chat as a centred card, at most 600 by 680px, 24px from the foot of the window, `--radius-xl`, `--shadow-lg`, 24px padding each side.

**On tablet** the chat is the phone's sheet, with 24px at the sides. The spec has the sheet fill the whole screen once the chat starts. The build means to (its style for that is written) but never switches it on, so the sheet stays at 7% from the top. That is a build fault: follow the spec.

### Week in Review

Beside the Week in Review spec. A full-screen sheet on the phone; a centred pop-up on tablet and desktop.

**Phone**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Bar | Full screen; × at the right | Sheet (full), CloseButton | Padding 12px / `--space-screen-side` |
| Head | The title, the week's dates, then Download, Copy and Share | Button (secondary, small) | Title `--type-title-*`; dates 16px `--color-text-secondary`; 12px above the buttons, 4px between them; 48px from the head to the cards |
| Your progress, One idea | Two band cards, stacked; One idea ends with Write it in the Workshop at the right | Panel (band, with an icon), Button (primary, small) | White card, head `--color-surface-band`, title in ink; padding `--space-feature-padding` (20px); `--space-between-cards` between them |
| What you put out there | The section heading, then six figures three across, each name under its disc | Disc (secondary, medium, figure) | Heading `--text-xl` display face semibold; disc 40px, figure 18px Rethink semibold (16 Dec; was Libre bold); names `--type-body-sm-*` semibold, two lines, centred; 48px above the heading, 32px from it to the figures, 24px down and 16px across between them |
| Your week, day by day | Heading and lead, the total card, the chosen day's line, then the columns | ColumnChart, Disc (secondary, large, figure) | Total card padding 20px, the 64px disc 16px from its words, “moves this week” `--type-subheading-*`; bars 32px wide, 7rem tall, `--color-trend-week-*` gradient, the chosen day `--color-trend-now-*`; readout 14px, its date bold |
| How your post landed | Heading, the post's card, the chosen day's line, then the line | LineChart | The post on the Awaiting Feedback card, padding 20px; line 1.5px in `--color-trend-week-top` over a fill fading to the foot; dots 8px `--color-chart-line`; gridlines dotted `--color-chart-grid`; every point labelled, caption size |

A hairline (`--list-divider`) above each chart, 24px over its heading.

**Tablet and desktop:** a centred pop-up, at most 60rem wide, `--radius-xl`, padding 24px in its bar and 32px in its body.

| Area | What changes from the phone | Tokens |
| --- | --- | --- |
| Head | The buttons at the right, their foot level with the dates | 24px between the words and the buttons; 48px from the head to the cards |
| Your progress, One idea | Side by side, equal height | Two equal columns, 16px apart; 48px from the cards to What you put out there, which has no hairline |
| What you put out there | One row of six. Desktop: each name beside its disc, a hairline between figures. Tablet: each name under its disc, a hairline between figures. | Desktop 12px from disc to name, 16px each side of a hairline; tablet 8px |
| The two charts | Each a row: heading, words and the card at the left (2 parts), the readout over the chart at the right (3 parts), the chart filling the height of its words | 48px between the parts; each row 48px above and below, a hairline above it; the last row ends the pop-up |

### Insights & Opportunities

Beside the Insights spec. Phone and desktop draw the same card row, so a card changes in both places at once.

**Phone**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Header band | The page title and a one-line lead on navy, running to the screen's edges | Page markup | `--color-surface-inverse`; title `--type-title-*` at the phone size (28px) in `--color-accent-on-inverse`; lead `--type-body-*` in `--color-text-inverse`; side padding `--space-screen-side`, 12px title to lead |
| Filters | All, Read, Pitch, Post, Attend, each with a count; the chosen tab's line in its kind's colour | LibraryTabs | 1px `--color-border` under the row; 8px below the band |
| Day groups | A date heading that sticks while its cards scroll, then that day's cards | Page markup | Date `--type-eyebrow-*`, capitals, `--color-text-label` (label blue, 16 Dec), on `--color-surface`; 24px from date to cards, 48px between days, `--space-between-cards` (12px) between cards |
| Cards | Read, Post and Attend as large ActionCards; Pitch as the same card with its pitch actions | ActionCard (large) | `--color-surface-raised`, `--radius-card` (20px), `--border-thin`; the picture band on top (her picture, else the kind's `--color-image-*` and icon) over a 4px divider in the kind's colour; padding `--space-md`; title Card title 18 (`.action-card__title`, 16 Dec); 16px above Why it fits |
| End of the feed | One short line | Page markup | 14px, `--color-text-secondary` |
| An opened opportunity | Full screen: a close bar, the picture, title, Visit site, description, Why it fits, the facts, and the actions in a foot that stays put | Sheet (full), CloseButton, ActionCard label row, Button | Padding `--space-screen-side`; picture corners `--radius-lg`; title display face 22px; description 16px `--color-text-secondary`; foot on `--color-surface` with a 1px `--color-border` above |

**Desktop**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Heading | The page title and lead, in the navy band (16 Dec) | Page markup | Display face 28px; lead at most 44rem wide |
| Filters | As on the phone | LibraryTabs |  |
| Day groups | Each day's cards in three columns, full width | Page markup | 12px between cards; 24px from date to cards; 48px between days |
| An opened opportunity | The same content, as a centred pop-up | Sheet | `--radius-xl`; at most 68ch wide; 24px padding in its bar, 32px each side of its body |

**On tablet** the opened opportunity is capped at 68ch like every sheet, so it does not fill the 820px screen.

### Workshop

Beside the Workshop spec. The builder is the same on every size; what changes is where the draft appears.

**Phone**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Back link | Only when another page sent her here | Page markup | 14px |
| Header band | "Workshop" and its line on navy, as on Insights | Page markup | As Insights |
| From an opportunity | When she came from one, the builder is one Panel (strip): the opportunity in its navy head (the kind's label row, its name, the deadline, Start fresh) and the steps in its white body (16 Dec) | Panel (strip, stacked head, large title) | Head padding 20; label row in light text; title 22 (`titleSize="large"`) in `--color-headline-on-inverse`; deadline 14 `--color-text-inverse-muted`; Start fresh a 14 light link. No line above the first step: the head's edge does that job |
| Builder | One white card holding the four steps, a hairline between them. Step 1: what kind (ChipGroup, stacked) and the format (ChipGroup, two across). Step 2: two fields. Step 3: a field with voice. Step 4: two drop-downs, and a field when Other is chosen. | Card, BuilderStep, ChipGroup, Input, MicButton, Select, Button | `--color-surface-raised`, `--radius-card`, padding `--space-card-padding`; `--space-divided-item` (20px) either side of each hairline; open step title 18px, others 16px; step label `--type-eyebrow-*`; folded summary `--type-body-sm-*`; what's missing `--type-caption-*`; the step's button at the right, `--space-before-actions` (24px) above it; every step title Card title 18, open, done or ahead (16 Dec); each step numbered in the count disc (24) before its title, in place of the STEP 1 eyebrow, which stays for screen readers (16 Dec) |
| The written draft | Full screen: a bar with the eyebrow, the kind and ×; the title, short notes, the draft on a white card, a way to revise it, and Copy and Share at the right of the foot | Sheet (full), the action card's label row (16 Dec; was Badge), CloseButton, ChipGroup, Input, MicButton, Button | Title 22px; notes `--type-caption-*`; draft card `--color-surface-raised`, `--radius-card`, padding `--space-card-padding`, `--type-body-*`, `--space-paragraph` (12px) between paragraphs |
| Draft waiting | After she closes the draft: a card to reopen it | ActionCard (compact), as Upcoming (16 Dec) | As ActionCard compact: the kind's strip across the top, the label row, Card title 18, who it's for as a detail, Open (secondary). No line down the left |

**Desktop**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Back link, band, builder | As on the phone; Step 1's kinds go three across | As phone | As phone |
| Two columns | The builder beside a draft pane. Before a draft: builder 1.4 parts, pane 1 part (at least 18rem). Once written: builder 0.8 (at least 16rem), pane 1.5. | Page markup | 32px between the columns; no width cap |
| Draft pane | Stays in view as the page scrolls. Before the draft, a ring that fills as she answers; then the same draft parts as the phone, in place of the full-screen sheet | DraftRing, then as phone | `--radius-card`, 1px `--color-border`, padding 24px; the ring in a box 18rem tall; the ring sits on a day-sky gradient circle 8 larger all round (136, a one-off size), 32 above the line under it (16 Dec) |

**On tablet** the draft opens full screen, as on the phone.

### Presence & Signal Data

Beside the Presence spec. Every edit opens a centred pop-up (Sheet, modal): `--color-surface`, `--radius-xl`, padding 32px top and 24px sides, title 28px bold.

**Phone**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Title band | The page title on navy, edge to edge | Page markup | `--color-surface-inverse`; title `--type-title-*` in `--color-accent-on-inverse`; side padding `--space-screen-side` |
| Positioning Statement | Eyebrow and Edit, her statement, a hairline, then Today above Where you're headed, each at the right of its pin or flag in a disc, the arrow between them | StatementCard, Disc (secondary) | `--color-surface-inverse`, `--radius-card`; eyebrow white `--color-eyebrow-over-accent` (16 Dec); both roles Rethink semibold in white `--color-callout-text-on-inverse`: Today 16px, Where you're headed 18px; hairline 1px `--color-statement-divider`; padding 24px all round; 16px from each disc to its words |
| Where you stand | A section heading | Page markup | `--type-heading-*`; 16px between the pieces below |
| Win note | Only when there is one: a win to add, or well done | PageNote (win) | `--color-note-win-surface` with white text, `--radius-card` |
| Your Signal Picture | A navy title strip with the date, her six signals (start beside now), then Update or Add your numbers, and one next move. Updating turns the rows into number fields. | SignalPicture, NumberField, StepActions | `--color-surface-raised`, strip `--color-surface-inverse`, title `--color-accent-on-inverse`, date `--type-eyebrow-*`; padding `--space-feature-padding` (20px); `--radius-card`; 1px `--color-border` |
| Past weeks | One week at a time between arrows | PastWeeks, Panel (strip), Disc (secondary) | Navy strip head; the week's name and arrows in `--color-text-primary`, its dates `--color-text-secondary`, on a `--color-surface-band` row across the card; padding 20px; `--radius-card` |
| Who you are | A section heading | Page markup | `--type-heading-*` |
| Filled in for you | What was filled in from her resume and screenshots | FillFromFile | `--color-surface-raised`, navy strip with its title `--type-subheading-*` in `--color-headline-on-inverse`; padding `--space-feature-padding` (20px); `--radius-card` |
| Five boxes | Goals, Success, Core Strengths, Leadership Impact, Obstacles. An empty box says why it matters, gives an example and offers Add. | Panel (strip), Disc (count) | Navy strip, title `--type-subheading-*` in `--color-headline-on-inverse`; body padding `--space-feature-padding` (20px), 8px between lines; numbered items in 24px count discs; Core Strengths between 4px dots; the source link at the card's foot; `--radius-card` |

**Desktop**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Heading | The page title in the navy band, running from the side menu's edge to the right (16 Dec), the Positioning Statement under it | Page markup | `--color-surface-inverse`; title display face 28px in `--color-headline-on-inverse` |
| Positioning Statement | Full width, in two parts: the statement at the left (2 parts), Today over Where you're headed at the right (1 part) behind a divider, with an arrow down between them, centred under the discs | StatementCard | Both roles Rethink semibold 22px in white `--color-callout-text-on-inverse` (16 Dec); eyebrow `--color-eyebrow-over-accent`; Where you're headed at most `--content-measure-short` (42ch) wide; divider 1px `--color-statement-divider`; the arrow at least 64px (`--space-3xl`) tall; padding 32px; corners `--radius-card` (20px, 16 Dec) |
| Your Signal Picture | As the phone, each icon in a 32px gradient disc | SignalPicture, BaselineList, Disc (secondary) | 24px between the card's parts; rows 16px above and below |
| Two columns | Where you stand (win note, Signal Picture, past weeks) at the left, 1.75 parts; Who you are (filled in, the five boxes) at the right, 1 part | As phone | 24px down and 32px across between the columns |

Buttons are small on desktop and full size on the phone.

**On tablet** the spec has one column, as on the phone, and so does the page's own code comment; but its one-column style applies to the phone only, so tablet shows the desktop's two columns under the title band. That is a build fault: follow the spec. On tablet the Positioning Statement takes the desktop's 32px padding with 24px between its parts, both roles at `--text-xl`, and the hairline under the statement.

### Content Library

Beside the Content Library spec.

**Phone**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Header | The navy page header: the title, a line saying how much is in it, then Make something new (primary) and Add your own (secondary) side by side | Page markup, Button | `--color-surface-inverse`, running to the screen's edges; title `--type-title-*` in `--color-accent-on-inverse`; line in `--color-text-inverse`; `--space-before-actions` (24px) above the buttons |
| Search | A field with a magnifying glass | Page markup, Icon | Field styles as Input |
| Filters | All, then one tab per kind of thing | LibraryTabs |  |
| Rows | Each a white card on the Home card's frame (16 Dec): 20px corners, 16 by 20 padding, no icon or chevron. The action card's label row: the kind's dot and word, then where it stands in label blue (“• Pitch · Awaiting feedback”, “• Press · Draft”, “• Read · Saved”); her own files show their word with no dot. Then the title (Card title, 18), the when as a Caption line right under it (“Sent Dec 20”, “Kept Dec 21”), as Home's Awaiting Feedback rows, then two lines of copy. Awaiting feedback is said once, in the label row, with no tag. A Log button where it applies. The opened item and the desktop pane open on the same label row. | Page markup, ActionCard's label row, Button | `--type-card-title-*`, `--type-caption-*`, `--space-eyebrow-title`, `--space-title-copy` |
| An opened item | Full screen: bar, title, the item, and a foot with Remove from Library as a link. A draft also shows Mark as submitted and its versions; her own file or link can be renamed. Removing asks first. | Sheet (full), VersionHistory, Button, ConfirmDialog | Title 22px; the draft on the same white card as the Workshop's; 24px above the versions; 16px between the foot's actions |
| Add your own | A sheet rising from the foot: file or link, the file or link itself, then name, tags and note, then Cancel and Add to library | Sheet, ToggleGroup, Button, Input, StepActions | `--color-surface`, top corners `--radius-xl`, `--shadow-lg`; heading 22px; 16px between fields |

**On tablet** the navy header holds the buttons at its right, level with the foot of the line.

**Desktop**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Head | Title and line at the left, the two buttons at the right, in the navy band (16 Dec) | Page markup, Button |  |
| Two columns | The list, at most 27.5rem wide, beside a reading pane that takes the rest | Page markup | 24px between the columns |
| List rows | Compact rows; the one open is marked | Page markup | `--radius-card` (20px), 16 by 20 padding (16 Dec); the open row keeps its outline, takes `--color-surface-selected` (Blue 100) and `--shadow-sm`: content's selected state (nav's is white). No thick left edge (15 Dec). Hover `--color-surface-hover` (Stone 150) |
| Reading pane | A white card that stays in view as the list scrolls, showing the same item, versions and foot as the phone's sheet | Card, VersionHistory, Button | Padding 24px; title 22px; text at most 42rem wide |
| Add your own | As on the phone, as a centred pop-up | Sheet | `--radius-xl`, at most 68ch wide |

### Profile

Beside the Profile spec, with the layout changes in section 1. One page for every size, built from settings rows; desktop only changes the heading levels and caps the width.

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Header | The title and a short line | Page markup | Phone: title `--type-title-*`, line `--type-body-*` in `--color-text-secondary`. Desktop: display face 28px, line 14px. |
| Who you are | One row that goes to Presence | SettingsGroup, SettingsRow | See "Every group" below |
| Your account | Name, email, backup email, title, then Edit your account; a "Saved." line under the group after a save | SettingsGroup, SettingsRow | Message 14px in `--color-text-muted`, 8px above it |
| Your organization | Membership, access code, what it sees, what stays private, Leave; or one Join row | SettingsGroup, SettingsRow |  |
| Your data | Download your data, Sign out | SettingsGroup, SettingsRow |  |
| Delete account | A small red button on its own, at the left | Button (danger, small) |  |

**Every group:** the group's name as a small capitals label (`--type-eyebrow-*` in `--color-text-label`) 8px (`--space-xs`) above one white card of rows: `--color-surface-raised`, 1px `--color-border`, `--radius-card`, a hairline in `--color-border-subtle` between rows. Each row: padding `--space-card-padding` and `--space-md`; label `--type-subheading-*`; description Body small 14 (`--type-body-sm-*`, 16 Dec) in `--color-text-muted`; value `--type-body-sm-*`; hover `--color-surface-hover`. Under 26rem of card width a row stacks its label, value and description. 24px between groups.

**Pop-ups:** Edit your account, the backup email and Join open centred (Sheet, modal), each form one column with 16px between fields. Sign out and Leave ask in a ConfirmDialog. Delete opens a sheet holding DeletionDetail.

**Desktop:** the same column, at most 48rem wide, in the desktop's main panel.

### Login

Beside the Login spec, with the tablet change in section 1.

**Phone**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Dark panel | The logo and the serif line | Welcome, Wordmark | `--color-surface-inverse`; logo 36px, 52px from the top; 16px to the line; line `--type-editorial-*` (22px), italic, at most 22ch |
| Sheet | Eyebrow, title, line; then the email field, Keep me logged in, Log in; "or"; Google and Apple; New here? Start here | StepHeader, Input (pill), Checkbox, Button, ProviderButtons | `--color-surface`, top corners `--radius-xl`, padding 24px / 32px, 24px between parts; title `--type-title-*` (28px); line `--type-body-*`; 16px between form parts; "or" 14px with `--color-border` lines |
| Foot | A lock and the privacy line | Icon | 12px, `--color-text-muted`; lock in `--color-accent`; padding 16px |

After the first screen the phone's panel shrinks to a band with only the logo (76px from the top, no line) and the sheet fills the rest.

**Tablet and desktop**

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| The page | One dark page, everything centred down it | Welcome | `--color-surface-inverse`; padding 48px top and bottom, 32px sides |
| Logo and line | Centred over the sheet | Wordmark | 12px between them; line 18px |
| Sheet | As on the phone | As phone | At most 36rem wide, `--radius-xl` all round, padding 32px; the column inside at most 28rem |

Nothing shrinks after the first screen. The sign-in email's notification sits 16px from the edges: centred on tablet, 24rem wide at the right on desktop. Pop-ups are centred, at most 68ch.

### Admin login

Beside the Admin login spec. Desktop only. Laid out as the member login on desktop.

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| The page | One dark page, everything centred | Welcome | `--color-surface-inverse`; padding 48px / 32px |
| Logo and line | The logo with "Enterprise" after it (regular weight, at 72% opacity), and the serif line | Wordmark | Line 18px |
| Sheet | As the member login, with "Not set up yet?" in place of the sign-up line; the code screen uses the same code boxes | StepHeader, Input (pill), Checkbox, Button, ProviderButtons, CodeField | At most 36rem, `--radius-xl`, padding 32px |
| Foot | The privacy line, first screen only | Icon | As Login |

The admin's pop-ups are narrower, at most 28rem, padding 32px, with the admin's larger type (body 18px, labels 16px).

### Admin dashboard

Beside the Admin dashboard spec. Desktop only. The page is at most 1440px wide, with 24px top, 24px sides and 64px bottom. Type is stepped up on the admin pages: body text is 18px, and captions, eyebrows and small text 14 to 16px.

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Header band | The as-of date, the cohort's name, a line about it, and a note when figures are late; navy, edge to edge | Page markup | `--color-surface-inverse`; name `--type-display-*` (48px) in `--color-headline-on-inverse`, stepping to `--type-title-*` when the name is long; date white `--color-eyebrow-over-accent`, over the yellow name (16 Dec); line `--color-text-inverse-muted`; padding 32px |
| Still filling in | Only while the program is young: a full-width band | Page markup | `--color-surface-band` |
| Dates and export | At the right | DateRangePicker, DropdownMenu |  |
| Opening figures | Four across, a hairline between them, a bar above each number | CohortFigure, Meter | `--color-surface-raised`, `--radius-card`, padding 32px; number `--type-figure-*` at 36px; bar `--color-chart-grid` and `--color-stats-bar` |
| How their career feels | A full-width card of the Good, Indifferent and Bad answers | ReadinessBars | The feeling gradients |
| The cards | Two columns, 24px apart. Putting it into practice: full width, a ring beside three rows. Staying with it: full width, figures then the weekly bars. Showing up in the world and Getting started: side by side. | CohortFigure, Meter, WeeklyTrend | Each card `--color-surface-raised`, `--radius-card`, padding 32px; heading `--type-heading-*`; answer `--type-body-*`, at most 40ch |
| Still to join | No card: a line at heading size beside the invite code, a hairline between | InviteCode (compact) |  |
| Footer | The privacy line | Page markup | `--type-caption-*` |

**Before a cohort exists** the page is the setup instead: one column at most 40rem wide, the cohort form then the invite code (CohortForm, InviteCode).

### Admin profile

Beside the Admin profile spec. Desktop only, with the same stepped-up type.

| Area | What's in it | Components | Tokens |
| --- | --- | --- | --- |
| Header | Back, the admin's name, a line under it; no band | Page markup | Name `--type-title-*` |
| Two columns | A list of sections at the left (18 to 24rem wide) that stays in view, and the chosen section at the right (at most 46rem) | SettingsGroup, SettingsRow | 32px between the columns; the chosen row `--color-surface-selected`, with no bar |
| The chosen section | Its heading, then Your details or Your cohort as rows, or What you can see on a white card. Edit opens a form on a card in place. | SettingsGroup, SettingsRow, Input, StepActions | Heading `--type-heading-*`; card `--color-surface-raised`, `--radius-card`; form heading `--type-subheading-*`; rows padded 16px and 32px, cards 32px |
| Sign out | At the bottom right; asks first | Button (secondary), ConfirmDialog |  |
