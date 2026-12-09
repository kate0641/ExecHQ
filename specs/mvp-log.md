# Log what happened — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home)). To try it, pick Day 3, 7 or 20 and press **Log what happened** under Awaiting Feedback.

Log what happened is a short chat with ExecEngine about something she did: a pitch she sent, a LinkedIn post she published, or an event she went to. It asks two questions that fit what it was, then whether there is anything else to note. Every question can be skipped. What she says is kept with the item, in her Library.

It works like the [Weekly check-in](/specs/mvp-check-in): the same drawer, typing dots, answers to tap, Skip, box and mic. This spec states only what is different. Home and the Library are in [Home](/specs/mvp-home) and [Library](/specs/mvp-library). Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:** **Log what happened** on an item waiting for feedback:

- Home, Awaiting Feedback
- Library, Awaiting Feedback

The button is named for the item: "Log what happened: *title*".

**Out:**

- **Done**, at the end: saves the log and closes. The item then shows "✓ Logged in your Library" on Home and moves from Awaiting Feedback to Logged in the Library.
- **The ×** ("Close"), **Escape** or **a tap outside**: closes at any point and saves nothing. The item stays waiting.

It opens over the page it came from and never changes the address.

---

## 2. Layout

Laid out as the check-in: a sheet on the phone, and a centred card at the foot on tablet and desktop.

At the top of the conversation, before ExecEngine speaks, it shows the item it is about:

- **its title** in bold (for example "Guest pitch to The Marketing Leaders podcast")
- **its line** under it (for example "Pitch · sent Mon 7 Dec")

The drawer is named "ExecEngine: log what happened".

---

## 3. The conversation

ExecEngine opens with a line for the kind of item, then asks its questions one at a time.

### 3.1 A pitch

**Opening:** "Let’s log how your pitch went. It helps me see what lands, so your next one is stronger."

**1. "Was the pitch successful?"** She taps one answer. She can't type here.

| Answer | ExecEngine says |
| --- | --- |
| Yes, it landed | That’s a real win. I’ll add it to your Signal Picture. |
| Not yet, still waiting | I’ll remind you to follow up in a week if you haven’t heard. |
| No, not this time | It happens to everyone. Each no tells us something about the fit. |

**2. "Was there any feedback? Tell me what they said, or tap below."** She taps **No feedback**, or types what they said.

- No feedback: "Understood."
- Her own words: "That’s useful. I’ll use it to shape your next pitch."

**3. Anything else** (3.4).

### 3.2 A LinkedIn post

**Opening:** "Log how your post did. It keeps track of what works & guides how future posts can improve."

**1. "How many replies or comments did it get?"** She taps **None yet**, **1 to 5**, **6 to 20** or **More than 20**, or types a number.

- An answer with "none" in it: "Early posts often go quiet. Consistency is what builds it."
- Anything else: "Good. I’ll track it against your next ones."

**2. "How was it received?"** She taps **Really well**, **Mixed** or **Quietly**, or types her own words.

- Words like well, better, great, good, strong, love or positive: "Then that’s a theme to come back to."
- Words like quiet, flat, mixed, poor, bad or nothing: "Thanks. I’ll look at what to try differently next time."
- Anything else: "Thanks, that’s noted with it."

**3. Anything else** (3.4).

### 3.3 An event

**Opening:** "Let’s log the event while it’s fresh. What you took from it shapes your next moves."

**1. "What was one thing you took away?"** She types it. There is nothing to tap.

- ExecEngine says: "That’s worth keeping. I’ll look for moves that build on it."

**2. "And something that inspired you?"** She types it.

- ExecEngine says: "Love that. It might be the seed of your next post."

**3. Anything else** (3.4).

### 3.4 Anything else, for all three

"Anything else to note about it? Type it below, or skip."

If she writes something, ExecEngine says "Noted."

### 3.5 Skip

Every question has **Skip** under it.

- Her side shows "Skip".
- ExecEngine says "That’s fine."
- Nothing is kept for that question.

### 3.6 The end

ExecEngine says "Got it. I’ve logged all of this with it in your Library." One answer is offered: **Done**.

Done saves the log, even if she skipped every question. An item logged with nothing said shows in the Library as "Logged, with every question skipped."

---

## 4. States

| State | What shows |
| --- | --- |
| ExecEngine typing | Typing dots; nothing to tap; Send and the mic held. |
| Tap only (Was the pitch successful?) | Three answers; Skip; Send and the mic held. |
| Tap or type | Its answers; Skip; the box takes her words. |
| Type only (the event's questions, anything else) | Skip; the box takes her words. |
| Ended | "Got it…"; Done. |
| Closed before the end | Nothing saved; still waiting. |
| Logged | On Home: "✓ Logged in your Library", a link to the Library's Logged tab. In the Library: under Logged, led by her first answer. |

---

## 5. Accessibility

As the check-in:

- a modal dialog with the page behind inert, Tab kept inside and Escape closing it
- focus in the box on opening
- the conversation as a log that announces new lines
- the answers to tap as a labelled group ("Answers")
- the mic labelled "Speak your answer" and "Stop listening"

Different from the check-in: the conversation always scrolls to its newest line.

Focus should return to the button that opened it when it closes. The prototype doesn't do this yet.

---

## 6. Data

**Saved on Done**, with the item:

- its title and kind
- each question she answered, with what she said (the label she tapped, or her words), in order

Skipped questions are left out. Logging the same item again replaces the earlier log. (Once logged, the button is gone, so this only happens if the item comes back as waiting.)

**Read when it opens:** the item, meaning its kind, title and line.

---

## 7. Open questions

- **"I’ll add it to your Signal Picture."** When a pitch landed, ExecEngine says it will count it, but nothing is added. Should a pitch that landed add to the matching signal, as Add the win does on Home? Or should the line change?
- **"I’ll remind you to follow up in a week."** No reminder exists. Should "Not yet, still waiting" set one, and where would it appear (a Next Moves card, an email)? Or should the line change?
- **What ExecEngine does with a log.** Its replies promise to shape her next pitch, track posts and look for moves. In production, what does a log change?
- **Logging again.** Once logged, the item can't be logged again or edited. Should she be able to add to it later, for example when a "still waiting" pitch hears back?
- **Replies in production.** As with the check-in: written replies chosen by matching her words, or written by the AI?
- **"&" in the post opening.** "…what works & guides how…" is the only ampersand in a sentence in ExecEngine's copy. Should it be "and"?
- **Tablet.** As with the check-in, tablet opens the desktop card, not the phone's sheet.

---

## Prototype versus production

- **The items waiting for feedback** are samples for each day, plus any pitch she marked submitted in Upcoming.
- **ExecEngine's replies** are written in and chosen by matching words in what she said.
- **Nothing happens after a log** except that it is kept: no signal is added and no reminder is set.
- **Everything is kept in this browser only.** Picking a day on the day bar clears it. Production keeps it on her account.
