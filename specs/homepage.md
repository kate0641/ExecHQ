# Homepage — interaction spec

**Superseded on 8 December 2026.** This spec describes a page that is now archived and is kept as history. Build from the ExecEngine MVP's spec instead: [Home](/specs/mvp-home).

Approved concept: **Concept 4b — With the weekly check-in**, as of 2026-10-26. It is Concept 4 — Combined (approved 2026-10-06) with one addition: a weekly check-in card in Stay on track (section 4.5). The Briefing card (section 5) was changed on 2026-10-12 to show all three reads with their publishers: the lead in the serif, the other two as small bullets. It is written so a developer can build it without the prototype open. Where the prototype fakes something, production behavior is stated under "Prototype versus production". What changed from Concept 4 is summed up for developers in the handoff note "Homepage: the weekly check-in".

Concepts 1, 2 and 3 were the three ideas Concept 4 was built from. They are not specified here. Concept 4 itself is on the `scratch` branch.

---

## 1. What it is

Home is the first screen a signed-in person sees. It answers four questions, in this order of weight:

1. **Where am I, and what is next?** A map of three rings (short-term, medium-term, long-term), one segment per action on their plan, with the next step in a card under the rings.
2. **What is waiting on my word?** "Stay on track": drafts they have not used yet, follow-ups that are due, actions they can say they have done, and, once a week, how ready they feel for the move they're working toward.
3. **What should I read today?** One card for today's Briefing.
4. **Is anything moving?** "Your Signal Picture": where they started beside where they are now, entered by hand.

What it deliberately does not do:

- **Score or grade.** Nothing on Home is a percentage, a streak, a rank or a target. A ring is "2 of 3 done", never "67%".
- **Send someone straight to a tool.** An action they have not started only opens to be read about and started. The next step's button is the way into the Playbook, and it is the person's choice to press it.
- **Pull anything from outside.** There are no connections in V1. Every number in the Signal Picture is typed by the person.
- **Say their work caused a result.** The one note of movement says what changed and stops.

### Where it appears

Home uses the `app` chrome (header with the wordmark, and the navigation with Home selected). There is no footer line. It is where signing in lands (see the Login spec), and the "Home" destination in the navigation (see the Navigation spec).

---

## 2. The page, top to bottom

On phone and tablet the page is one column, in this order. Web rearranges it (2.2).

1. **Greeting and date.** "Good morning, {first name}", then the long date ("Monday 5 October") beneath, smaller.
2. **What you're working on now** (section heading; was Your Progress Tracker until 2026-11-17; signed off by Eric in the 2026-11-18 UX review), with **Stage {n} of {total} · {stage}** under it in small capitals, for example "Stage 1 of 4 · Your leadership story" (2026-11-17; the stage was Say what you lead until 2026-11-25). The stage is the one the Plan page shows as current, worked out the same way, and the total counts every stage of her plan, as the Plan page and onboarding's Your plan do.
   - The **key**: three small shapes with their names: solid "Done", outlined "In progress", dashed "Not started".
   - **The three rings**, side by side.
   - **The card** under the rings (section 3).
   - A text link, **See your Plan**, under the card, to the Plan page.
3. **Stay on track** (section 4). Left out entirely on the first return.
4. **Today's Briefing** (section 5).
5. **Your Signal Picture** (section 6).

The page has a visually hidden heading, "Home", as its level 1. Every section heading above is a level 2.

### 2.1 The name of the section

The section is called **What you're working on now**, as of 2026-11-17: the same words as the plan page that ends onboarding (Onboarding spec 3.9), so Home picks up where onboarding left off. It was **Your Progress Tracker** from 2026-10-06, chosen by the client from several alternatives; the change needs the client's sign-off. The lines that named it now say: "Nothing in progress yet. Open a ring to read about what is in it and start one." · "Nothing in this part yet." · "Added to what you're working on now: {action}. Open it to start it or skip it." · "Skipped: {action}. It is off what you're working on now." · a ring's spoken name "Short-term: nothing here yet." All come from one place in the copy. In this spec, "the map" is shorthand for the same section.

### 2.2 Layout by viewport

| | Phone | Tablet | Web |
| --- | --- | --- | --- |
| Production breakpoint | Below 768px | 768px to 1199px | 1200px and up |
| Prototype frame | 393px wide | 820px wide | Fills the window |
| Column | One, at most 40rem | One, at most 46rem, centered | Two columns below a full-width top, at most 76rem, centered |
| Ring size | Up to 5.5rem (88px) | Up to 8.5rem (136px) | Up to 9.5rem (152px) |
| Order | Greeting, map, Stay on track, Briefing, Signal Picture | Same as phone | Greeting, then the Briefing across the full width, then the map (about 70%) beside the Signal Picture (about 30%), then Stay on track across the full width |

On web:

- The **Briefing** sits directly under the greeting and runs the whole width of the page.
- The **map** takes the left column, about 70% of the width, and the **Signal Picture** the right, about 30%, starting level with the map. The gap between them is 2.5rem.
- **Stay on track** runs across the full width under both, in its own row. Its cards are not held to a column.
- On the first return Stay on track is not there, and nothing moves up to fill a gap that is not left.

On tablet the Briefing deliberately stays where it is on phone, below the map and Stay on track, so the two touch layouts read the same.

In the prototype, responsiveness follows the simulated device frame (`data-viewport`), never the browser window. In production use the real breakpoints above.

---

## 3. The map

### 3.1 The rings

There are always three rings, in this order: **Short-term, Medium-term, Long-term**. Each is a button. Under each ring: its name, then a count line.

Each ring is drawn as one segment per action on the map:

- **One segment** is a full circle. **Two or more** are arcs of equal length, with a gap between them.
- Segments run clockwise from the top in this order: done, in progress, not started. The ring reads as where the person is.
- The three states differ in **shape**, not only in tone, so they do not rely on color:
  - **Done:** solid.
  - **In progress:** outlined, with a pale centre.
  - **Not started:** dashed.
- A ring with nothing on it yet is drawn as one dashed circle, and its count line reads "Nothing yet".
- A ring with every action done carries a small check badge at its top right, and its count line reads "All done".

The count line is "{done} of {total} done" otherwise ("0 of 3 done").

An action is on the map, and in which state, by these rules:

| State | When |
| --- | --- |
| Done | The action's work is confirmed in the Loop (the person has logged what came of it), or, for an action that has no draft, the person has said it is done |
| In progress | The person has pressed Start on it, or there is already work on it (a draft, or a task they have begun). Having accepted it into the plan is not enough |
| Not started | ExecEngine has suggested it or the person accepted it, and they have not touched it |
| Off the map | The person turned it down or retired it, or said they are not doing it |

A finished action stays on its ring until the person asks for a new one. New actions come with the plan's next stage.

### 3.2 Choosing a ring

- Exactly one ring is selected at all times. It is shown pressed (a darker panel behind it), and the card below belongs to it.
- Pressing a ring selects it and replaces the card. Pressing the selected ring again changes nothing. There is no way to leave all three unselected.
- The **starting selection** is the ring of the person's next step. If there is none, the ring of the step they have just finished. If there is none, the first ring that still has something to do, then the first ring that has anything at all, then Short-term.
- A choice is remembered only for the moment it was made in. When the page moves to a different moment (for example the person logs an outcome), the selection goes back to the starting one, so what changed is what they see.
- When the selection changes, a polite announcement reads "Showing the next step in {horizon}."

### 3.3 The card

The card sits directly under the rings, joined to them by a small notch that points up at the selected ring and slides to the next one when the selection changes (the slide is skipped when the person has asked for reduced motion). The card is the ring's **tray**: the ring buttons say they control it.

What the card shows is decided by the first of these that is true:

| # | When | The card |
| --- | --- | --- |
| 1 | The person has just logged an outcome for an action in this ring | A plain note: **"Done: {action}"**. "Nice work! New moves come once this stage is finished." (shortened 2026-10-28) A full-width secondary button, **See your Plan** |
| 2 | This ring holds their next step (the one action they are on that has not yet reached the Loop) | The **next-step card** with its eyebrow **"Next in {horizon}"** |
| 3 | The ring has an action in progress, else one not started | The same next-step card for that action. Eyebrow **"Next in {horizon}"** for one in progress, **"Suggested in {horizon}"** for one not started |
| 4 | Every action in the ring is done | A note: **"Every {horizon} action is done."**, then "New moves come with your plan's next stage." and a **See your Plan** button |
| 5 | The ring has no actions | A note headed **"Nothing in this part yet"** |

**The next-step card** has, top to bottom: the eyebrow; the action's title as a heading (or Home's own wording for it, where it has one: "Build momentum in your next 1:1. Share your leadership story" for Share your leadership story in your next 1:1, from Eric's Home review, 2026-11-25); two labeled rows, **Why this** and **Why now** (either that has no text is left out; **Why you** was cut on 2026-11-25 from Eric's Ask or go review); a full-width primary button **Start in the Playbook**; and, for an action that is in progress and has no draft, a full-width secondary button **I've done this**.

- **Start in the Playbook** opens the action's flow in the Playbook. For an action that was not started, pressing it also marks it **in progress**, so on return its segment is outlined.
- **I've done this** marks the action done on the person's word. The card moves to the "Done" note (row 1), and focus moves to the check-in question in Stay on track, which now asks how it went (4.3). The ring's segment becomes solid.
- The card never offers to skip or set aside an action. Turning an action down is not a Home job.

### 3.4 See your Plan

A text link under the card, **See your Plan**, takes the person to the Plan page, where the whole plan, its stages and every action are shown. It is always there, whatever the card shows.

---

## 4. Stay on track

Everything waiting on the person's word, as a row of cards they step through.

### 4.1 What is in it, and in what order

| # | Card | Shown when |
| --- | --- | --- |
| 1 | **Have you done this yet?** An action with no draft that they said they would do | The action is not dropped, and has either no outcome yet or one logged today |
| 2 | **What they just answered** | They have just logged an outcome |
| 3 | **How did it go?** A follow-up that is due | A used item's check-back date is today or earlier |
| 4 | **{Draft} is ready. Have you used it?** | A draft is ready and not yet used |
| 5 | **Your weekly check-in** (4.5) | It is 7 days or more since their last check-in answer, or they have not answered one yet |
| 6 | A quiet row: **"I'll ask how it went {when}."** or **"Used. No check-back set."** | An item has been used and its check-back is not yet due |

Cards 1 to 5 are questions she answers. Row 6 is information only, so it is smaller and has no buttons. The weekly check-in comes after the cards about her work, so it never pushes them aside.

Each question card says what it is for ("For your short-term action", with the action's title).

### 4.2 Stepping through

- The cards sit in a row the person swipes or steps through. The next card **peeks in** at the edge, so it is clear there is more.
- **Previous card** and **Next card** buttons, with a position ("2 of 3"), are there for anyone who cannot swipe. They are also the keyboard route along the row.
- With **one card** there is nothing to step through: the controls are left out and the card takes the full width.
- When a new card arrives in front, such as the one just answered, the row goes back to it, so the person sees what changed.

### 4.3 Answering a card

**Ready: "{Draft} is ready. Have you used it?"**
- "Let me know when you have, and I'll ask how it went."
- **Yes, I've {used / sent / published} it** marks it used. The verb matches the kind of draft. A check-back is set (two days for a situation brief, five for a pitch, seven for a story or a published piece). Focus returns to the "Stay on track" heading.
- **Not yet** keeps it ready. "No problem. I'll check in again in a couple of days."

**Due: "How did it go?"** (changed from "What came of it?" on 2026-10-28; Stay on track speaks as "I")
Five answers: **It went well**, **It was mixed**, **Not the way I hoped**, **Nothing yet**, **It's no longer relevant**. Pressing one logs it.
- After a real answer the card reads back **"Logged. {what that means}"**. Focus moves to the card's heading.
- **Nothing yet** reads back **"No problem. I'll ask about {name} again {when}."** The check-back moves out.
- **Add a note** is offered after an answer: "Anything to add? Optional. Only you see it." The person saves it with **Save note**, or presses **Skip**. A saved note reads back as **"Logged. You told me: "{note}""**.
- Logging an outcome is what makes a ring segment done, and what brings the "Done: {action}" note (3.3, row 1).

**Have you done this yet?** (no draft)
- "Let me know when it's done, and how it went."
- **Yes, it's done** records the day, and the card becomes **"You finished this {when}. How did it go?"** with the same five answers.
- **I'm not doing it** takes the action off the map.

### 4.4 When there is nothing

- The person has never used anything yet: "When you use something you've made, it shows here, so you can tell me how it went."
- Everything used has its outcome logged: "Nothing waiting on you. Everything you've used has its outcome logged."
- **First return:** the whole Stay on track section is left out, because nothing can be waiting yet.
- When the weekly check-in is the only card, it is shown on its own and neither empty line appears.

### 4.5 The weekly check-in

Added 2026-10-23 and settled 2026-10-26. One question, once a week, that tells the person how they're moving and gives their organization's admin a total for the Admin Dashboard (see the Admin Dashboard spec, 2.2).

**The card**, top to bottom:

- The card's band: **Your weekly check-in**, with an **×** at its right (its name, and tooltip, is "Not now").
- The question: **How ready do you feel to {their direction}?**, for example "How ready do you feel to own a bigger area of the business?". The direction is the one they chose in onboarding, in the form in 4.6. Without one, the question reads "How ready do you feel for your next move?".
- Under it, small and quiet: "Your answer helps shape what comes next in your plan."
- A **slider** with three stops: **Not yet**, **Getting there**, **Ready**, with each word under its place on the track. The chosen word is bold and the track fills to the thumb. It starts on their last answer. With no answer yet, it starts in the middle.
- At the foot: on the left, what pressing Save will record ("Same as last week", or "Changed to {word}"; left out on the very first check-in); on the right, at the card's right edge, **Save**.

**What happens:**

- **Save** records the answer for this week. The card reads back **Counted**, "{word} this week.", then against where they started: "Up from {start} when you started.", "The same as when you started. It moves in steps.", or "Down from {start} when you started. A harder week happens; your plan is still there." Under it, a small bar for each week's answer (Start, Wk 2, Wk 3 … Now), this week's darkest. Then, under a hairline, **what the answer changes in their plan** (4.7). Focus moves to the read-back.
- **× (Not now)** reads "No problem. I'll ask again next week." and focus moves to that line. Skipping is never counted, shown to anyone, or asked about again that week.
- **When it comes back:** 7 days after their last answer. It never appears twice in a day, and not on the first return.
- **The first answer is the starting point.** Onboarding asks nothing.

### 4.6 The direction in the question

Onboarding has no free text: the person picks a direction and narrows it to one of two versions (see the Onboarding spec, 3.5), so there are 16 directions. Each has a fixed form that reads after "How ready do you feel to". It is written by hand, not generated (decided 2026-10-26). Most are the narrower version itself with its first letter lowered. "My" becomes "your" and "I" becomes "you":

| Option | Narrower version | In the question: "How ready do you feel to …?" |
| --- | --- | --- |
| Reach the C-suite within three years | Become CEO or run a business unit | become CEO or run a business unit |
| | Become a functional chief, like CMO, CFO or CTO | become a functional chief, like CMO, CFO or CTO |
| Take on a bigger leadership role | Run a larger team, or more teams | run a larger team, or more teams |
| | Own a bigger area of the business | own a bigger area of the business |
| Be seen as an executive | Be seen as an executive by my own leadership | be seen as an executive by your own leadership |
| | Be seen as an executive beyond my company | be seen as an executive beyond your company |
| Nail an upcoming presentation | Win backing for a proposal | win backing for a proposal |
| | Present results and the plan ahead with confidence | present results and the plan ahead with confidence |
| Make a move within my company | Move into another function, like marketing to sales | move into another function |
| | Move to another part of the business | move to another part of the business |
| Lead a bigger organization | Run a larger business or division | run a larger business or division |
| | Lead across more functions or regions | lead across more functions or regions |
| Carry more weight where I am | Have more say in company decisions | have more say in company decisions |
| | Be trusted with bigger, more visible work | be trusted with bigger, more visible work |
| I'm not sure yet | Understand why I've hit a ceiling | understand why you've hit a ceiling |
| | Explore other parts of the business | explore other parts of the business |

- **Several picks:** the question uses the one they chose as mattering most, which is their direction.
- **When the direction changes** (in onboarding's "Change", or later on the Plan), the question changes with it from the next check-in.
- **The prototype's Maya** has "lead a team", written by hand from an older sample. It is not one of the 18. A real account always has one of them.

### 4.7 What the answer changes in the plan

The line under the question, "Your answer helps shape what comes next in your plan.", is kept true every week: each answer changes the next step offered, with levers the Plan already has (see the Plan spec and the plan briefs), and the read-back says what changed (decided 2026-10-26).

| Answer | What changes | The read-back says |
| --- | --- | --- |
| **Not yet** | Their next step is the lighter version of itself, as when a step is turned down for "too much effort", and the coming week is one move at a time, as after a stage check-in where they felt stuck | "Next on your plan: a lighter first step, one at a time." |
| **Getting there** | The plan stays as it is | "Your plan stays as it is. Keep going." |
| **Ready** | It offers to bring forward their plan's next stretch step (the brief's "bring forward" rule), and adds it only if they say so | "**Want something bigger this week?** {the step}", with **Not now** and **Add it**. **Add it** reads "Added. "{step}" is next on your plan." **Not now** reads "No problem. Your plan stays as it is." |

Limits:

- **One change a week**, from the check-in. Steps they have already started are never changed.
- **Stage timing is untouched.** Pace already follows what they actually finish.
- **"Not yet" twice in a row:** Spark offers to talk it through, with nothing changed until they answer.
- **"Not yet" three times in a row:** Spark can offer a different plan (for example Find your next direction), only by asking, as the plan briefs allow. It never moves them without asking.
- **Ready with no stretch step left** on the plan reads as Getting there.

**What it feeds:** the answers count 1 to 3. The organization's admin sees only the cohort's totals: the average at the start and now, and how many moved up, once 10 or more have answered twice. They never see a person's answer. Answers belong to the person, like the rest of their account.

---

## 5. Today's Briefing

One card, and the whole card is the link to the Briefing page.

It shows, top to bottom:

1. The label **Today's Briefing** and, at the right, the date and number of reads ("Mon 5 Oct · 3 reads") with a chevron.
2. The **lead read's headline**, set in the serif (the one editorial face in the product), at most two lines, with its **publisher** under it in small text.
3. Under a thin rule, the **other two reads** as small bullets in the body face, one line each, each with its publisher under it.

- **Long headlines end in an ellipsis**: the lead after two lines, the other two after one, so the card keeps its height whatever the day's headlines are. Screen readers still hear each headline in full.
- The lead is the Briefing's first read. The other two are a preview of what else today holds.
- The card says **nothing about why** a read is there or how it relates to the plan. Each read's reason is on the Briefing page.
- Every read names its **publisher**, so she always knows where it comes from.
- The headlines and publishers are the Briefing's own three reads, in the Briefing's order, so the card and the page always agree.
- The card is **dark** so that it reads as something to read, not something to do, and stays visibly apart from the plan's recommendations. It never appears inside the ring card.
- The whole card is **one link**. The headlines are not separate links to their reads.
- **On web**, where the card runs the full width, the lead takes the left (about 55%) and the other two the right, beside a thin vertical rule instead of under one. On phone and tablet they stack.

---

## 6. Your Signal Picture

A short, private record of how the person's visibility has changed, entirely typed in by them. It is a record, never a score.

### 6.1 With a starting point

Top to bottom:

1. The heading **Your Signal Picture** and, at the right, a small chip **"Since {date}"**: the day the plan began.
2. **One note of movement,** if something has moved in the last week (6.3).
3. **The counts.** One row per thing, with column captions **Start** and **Now**, and an arrow between them. Rows, in order:
   - **LinkedIn followers,** only if the person typed a number (6.2).
   - **Podcast appearances.**
   - **Press mentions.**
   - **Speaking engagements.**
   - **Writing you publish.**
   A number that has not moved shows the same value twice, never a dash. The "Now" figure is larger and set in the serif. Screen readers hear "Start: 0" and "Now: 2".
4. A text link, **See your full Signal Picture**, to the Signals page.
5. **A next move** (a small label), then one bold line, a sentence on why, and a secondary button **Start in the Playbook**, which opens the step.

Updating where the person is now is not done here. **Update where you are now** is on the Signals page. Home only reads the record.

### 6.2 The first time: asking for a starting point

On the first return nobody has entered anything, so the section holds a form in place of the rows (and shows no "Since" chip). It says:

"Your Signal Picture is a private record of how your visibility changes. Tell us where you are now, so you can see your progress at the end of each stage. A rough guess, even zero, is fine."

The fields:
- **LinkedIn followers:** a number field, optional. "Look at your profile and type the number." Commas are allowed and ignored.
- A stepper for each of **Podcast appearances** ("Shows you have been a guest on"), **Press mentions** ("Quoted or featured"), **Talks you have given** ("Panels, keynotes, events") and **Somewhere you publish** ("A newsletter, blog or articles, and how many pieces"). Each starts at 0, and 0 is a fine answer.

The buttons:
- **Save my starting point** saves the numbers as the Start column and shows the picture. The page announces "Saved where you are starting from."
- **Skip for now** replaces the form with one line, "Add where you are starting from whenever you like, and this shows how far you have come.", and a secondary button **Add my starting point**, which brings the form back. Skipping saves nothing.

Nothing is validated as an error: every combination of numbers is allowed.

The LinkedIn row appears only if a number was typed. Nothing is looked up from LinkedIn.

### 6.3 The note of movement

- It shows one note: the most recent thing the person added in the last 7 days, in a short, warm line that names the thing and gives the count, the one thing they don't already know (decided 2026-10-28):

  | Kind | The line | Their first of that kind |
  | --- | --- | --- |
  | Podcast | "{Podcast}! That's podcast number {n}." | "{Podcast}! Your first podcast." |
  | Press | "You made {Publication}. That's press mention number {n}." | "You made {Publication}. Your first press mention!" |
  | Speaking | "On stage at {Event}. That's talk number {n}." | "On stage at {Event}. Your first talk!" |
  | Writing | ""{Title}" is out there. That's piece number {n}!" | ""{Title}" is out there. Your first piece!" |
  | Something else | "Nice. {What they added} is on your Signal Picture." | — |

  The count is a digit and includes what they had at the start.
- A mark and a small source label (Podcast, Press, Speaking, Writing) sit beside it, after a cheer that takes turns in the order things were added, so two notes in a row never match: "Great job!", "Nice one!", "Well done!" ("Nice one! · Podcast").
- It never says the person's work caused a result, and there are no streaks.
- A **Dismiss** button, named for the note it dismisses, removes it for good. Nothing else changes when it goes.
- **Only ever the newest, never a stack** (decided 2026-10-28). Adding something new replaces the note. Once it is dismissed, nothing shows until the person adds something new, and older notes never come back. A note stops showing 7 days after the thing was added, dismissed or not.
- With nothing to note, there is no note and no gap.

---

## 7. The five moments

Home changes with where the person is. In the prototype the dock lists five moments, and every signed-in page follows them.

| Moment | What Home shows |
| --- | --- |
| **First return** | The greeting, the map with the card under its ring, the Briefing, and the starting-point form in the Signal Picture. Stay on track is not there |
| **Follow-up due** | The next step under the rings, and a "How did it go?" card leads Stay on track |
| **Drafted, not used** | A "{Draft} is ready. Have you used it?" card leads Stay on track |
| **Nothing pending** | The next step under the rings, and Stay on track shows its empty line |
| **Just answered** | The "Done: {action}" note under the ring, and the answered card, with its read-back, leads Stay on track |

Changing the moment sets the ring selection back to its starting one (3.2).

---

## 8. Accessibility

- Home has one level 1 (hidden), and level 2 headings for the map, Stay on track, the Briefing and the Signal Picture, in that order on every viewport.
- Each ring is a **toggle button**. Its name is the ring's text equivalent, read in place of the drawing: "Short-term: 1 done, 1 in progress, 1 not started." (A state with none is left out of the sentence, and "Short-term: nothing here yet." for an empty ring.) It is shown pressed when selected and says which panel it controls.
- The three states are told apart by shape and by text, never by tone alone. The key shows the shapes.
- Focus moves on purpose: to the question after "I've done this", to the heading of a card after an answer, to the Stay on track heading after "used". Every card heading can take focus.
- Selecting a ring and saving the starting point are announced politely.
- The card carousel works by keyboard (Previous and Next) as well as by swipe.
- The Briefing card is one link, with a name that reads its heading, date, and each read's headline in full with its publisher, even where the headline is cut short on screen.
- Every control has a visible focus ring. Text contrast is at least 4.5:1, non-text at least 3:1, in greyscale and in colour.
- The weekly check-in's slider is the browser's own range control: a finger drags it, a tap on the track moves it, and the arrow keys step it. A screen reader hears the word ("Getting there"), never a number. Its name is the question. The line beside Save is announced as it changes. The × has the name "Not now". The read-back's bars have a text equivalent ("Your answers each week: Not yet, Getting there, Getting there, Ready.").
- The only motion is the notch sliding between rings, and it is skipped when the person has asked for reduced motion.

---

## 9. Prototype versus production

| In the prototype | In production |
| --- | --- |
| Maya is the only person, with five fixed moments picked from the dock | Home is built from the person's own account and plan |
| "Good morning" is always the greeting | The greeting follows the time of day |
| The Playbook flows the buttons open are placeholders until Sprint 4 | They open the real flows |
| The Briefing page is a placeholder, and the card always shows the same three reads | The card shows the day’s three real reads and their publishers |
| The one "A next move" under the Signal Picture is a single stand-in, whatever the person entered | It is chosen from what they have entered and where they are on their plan |
| The ring card's reasons (why this, why now) are written for Maya | They are written for the person from their direction and plan |
| Nothing is saved but in the browser | Account data, check-in answers, the starting point and dismissed notes are kept on the account |
| The weekly check-in is due in every moment but the first return, with three invented past answers (Not yet, Getting there, Getting there); an answer lasts until the page reloads | It is due 7 days after the last answer, and every answer is kept on the account and counted in the organization's totals |
| The read-back says what changes in the plan, but the plan does not change; Ready offers Maya's first medium-term step, and Add it only says it was added | The next step really changes as in 4.7, and the Plan page shows it with a "why it's here" line ("You said you're not ready yet, so this is a lighter first step.") |
| Maya's direction in the question is written by hand | It is the form in 4.6 for the direction they chose |

---

## 10. Decisions to confirm

Written from the approved prototype. These are choices the prototype makes that nobody has yet confirmed:

1. **One note of movement,** not two. The prototype's rules allow two, and Home shows one.
2. **"I'm not doing it"** takes an action off the map. Turning down an action from the Plan page is described by the Plan spec when it is written.
3. **Check-back days** by kind of draft (2, 5, 7 days) are proposed, not agreed.
4. **The greeting** says "Good morning" at any hour in the prototype.
5. **Telling the person their answer counts in their organization's totals.** The card no longer says so (removed 2026-10-26). The privacy policy, which Eric is updating, has to cover it.

Settled for the weekly check-in (2026-10-23 to 26): in Stay on track, after the cards about their work; one question with their own direction in it, in the hand-written form for each of the 16 directions (4.6); three answers on a slider; Save at the right edge with what it records beside it; "Not now" as an ×; every 7 days; the first answer is the starting point; each answer changes the next step and the read-back says how (4.7); the Admin Dashboard sees totals only, once 10 have answered twice.
