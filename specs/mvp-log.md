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

Laid out as the check-in: a sheet on the phone and tablet, and a centred card at the foot on the desktop.

At the top of the conversation, before ExecEngine speaks, it shows the item it is about:

- **its title** in bold (for example "Guest pitch to The Marketing Leaders podcast")
- **its line** under it (for example "Pitch · sent Mon 7 Dec")

The drawer is named "ExecEngine: log what happened".

---

## 3. The conversation

ExecEngine opens with a line for the kind of item, then asks its questions one at a time.

### 3.1 A pitch

**Opening:** "Let’s log how your pitch went. It shows what lands, so your next one is stronger."

**1. "Was the pitch successful?"** She taps one answer. She can't type here.

| Answer | ExecEngine says |
| --- | --- |
| Yes, it landed | That’s a real win. It’s waiting on Home to add to your Signal Picture. |
| Not yet, still waiting | If you haven’t heard in a week, a reminder to follow up will be in your Next Moves. |
| No, not this time | It happens to everyone. Each no tells us something about the fit. |

**2. "Was there any feedback? Type what they said, or tap below."** She taps **No feedback**, or types what they said.

- No feedback: "Understood."
- Her own words: "That’s useful. It’ll shape your next pitch."

**3. Anything else** (3.4).

### 3.2 A LinkedIn post

**Opening:** "Log how your post did. It keeps track of what works and guides how future posts can improve."

**1. "How many replies or comments did it get?"** She taps **None yet**, **1 to 5**, **6 to 20** or **More than 20**, or types a number.

- An answer with "none" in it: "Early posts often go quiet. Consistency is what builds it."
- Anything else: "Good. Your next ones will be measured against it."

**2. "How was it received?"** She taps **Really well**, **Mixed** or **Quietly**, or types her own words.

- Words like well, better, great, good, strong, love or positive: "Then that’s a theme to come back to."
- Words like quiet, flat, mixed, poor, bad or nothing: "Thanks. Next time’s moves will try something different."
- Anything else: "Thanks, that’s noted with it."

**3. Anything else** (3.4).

### 3.3 An event

**Opening:** "Let’s log the event while it’s fresh. What you took from it shapes your next moves."

**1. "What was one thing you took away?"** She types it. There is nothing to tap.

- ExecEngine says: "That’s worth keeping. Your next moves will build on it."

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

ExecEngine says "Got it. All of this is logged with it in your Library." One answer is offered: **Done**.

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
| Ended, an event (first log) | "Got it. It’s counted in your Events attended, and all of this is logged with it in your Library." Done adds one to Events attended. |
| Logged | Still waiting: the button stays (see Logging again). Otherwise, on Home: "✓ Logged in your Library", a link to the Library's Logged tab. In the Library: under Logged, led by her first answer. |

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
- the day she logged it, for the follow-up a week on
- an event's first log adds one to Events attended

Skipped questions are left out.

**Logging again.** A pitch whose latest answer to "Was the pitch successful?" is **Not yet, still waiting** keeps its **Log what happened** button, on Home and in the Library. Logging it again opens with "Any news on your pitch? Let’s log what happened." and asks the same questions; what she says is added after what she said before. Once it lands or doesn't, the button goes.

**Read when it opens:** the item, meaning its kind, title and line.

---

## 7. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **A pitch that landed** becomes a win to add on Home and Presence; Add the win adds it to the matching signal.
- **The follow-up.** "Not yet, still waiting" sets a Next Moves card a week later: "Any news on your pitch?" with Log it.
- **An event she logs** is one she went to: the first log adds one to Events attended.
- **Each log keeps the day** it was saved, for the follow-up.
- **What a log changes.** Next week's moves: a landed pitch brings similar ones.
- **Logging again.** An item logged as still waiting can be logged again when she hears back.
- **Replies** are written by the AI, under rules.
- **No "I".** "I'll add it to your Signal Picture" and "I'll remind you…" are reworded without "I".

**Still open:**

- None.

---

## Prototype versus production

- **The items waiting for feedback** are samples for each day, plus any pitch she marked submitted in Upcoming.
- **ExecEngine's replies** are written in and chosen by matching words in what she said.
- **Nothing happens after a log** except that it is kept: no signal is added and no reminder is set.
- **Everything is kept in this browser only.** Picking a day on the day bar clears it. Production keeps it on her account.
