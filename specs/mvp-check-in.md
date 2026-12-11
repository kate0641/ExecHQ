# Weekly check-in — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home)). Open it from Home on Day 1 or Day 7, under **Start my check-in**.

The weekly check-in is a short chat with ExecEngine, once every seven days, counted from the last one she had. ExecEngine says back her Positioning Statement. It asks the four questions from onboarding's go deeper, or checks the answers she gave before. Then come four quick ones: how she feels about her career, the best thing she did that week, whether any of her numbers moved, and how she feels about ExecEngine. Last, anything else on her mind. Everything she says is kept and steers her next week of moves.

Home, Presence and the shared pieces (the mic, what is kept between visits) are in [Home](/specs/mvp-home), [Presence](/specs/mvp-presence) and [Shared behaviour and navigation](/specs/mvp-shared). The four questions and ExecEngine's replies to them are the same ones as onboarding's go deeper, in [Onboarding](/specs/mvp-onboarding).

Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:**

- Home, Your Next Moves: the check-in card's **Start my check-in** (Day 1: "Have your first weekly check-in"; Day 7: "Your weekly check-in").
- Home, once it is done: the card's **Look back over it** opens it again, from the top.
- Presence, past weeks: a check-in whose day has passed without one shows "Your weekly check-in" (or "Your first weekly check-in"), "Not had yet. It still counts, and it shapes your Next Moves." and **Start my check-in**.

**Out:**

- **Done**, at the end: saves everything and closes it. The check-in card on Home then shows "✓ Done".
- **The ×** ("Close the check-in"), **Escape** or **a tap outside**: closes it at any point. What she has answered is kept, and the card reads **Continue my check-in**. Opened again the same day, it starts "Welcome back. Let’s pick up where you left off." and asks the step she left.

It opens over the page it came from. It never changes the address.

---

## 2. Layout by size

| | Phone and tablet | Desktop |
| --- | --- | --- |
| Where | A sheet rising from the foot, over the whole screen once the chat starts | A card at the foot of the screen, centred: at most 600px wide and 680px tall, with room above it |
| Behind it | Inert, under a scrim | Inert, under a scrim |
| Motion | Rises over about 380ms | Grows from a pill into the card over 420ms |

Inside, top to bottom:

- the bar, with its label and the ×
- the conversation, which scrolls
- the answers to tap and **Skip**, under the newest question
- the box at the foot: "Answer in your words", with the mic and Send

With reduced motion it appears and goes at once, and ExecEngine's lines appear without the typing dots.

---

## 3. The conversation

ExecEngine speaks first. Before each of its turns it shows typing dots for 650ms. Her answers appear on the right in her words, or as the label she tapped.

### 3.1 The opening

**Her first check-in** (Day 1, none done before):

1. "Welcome to your first weekly check-in. It’s how ExecEngine gets to know you, so your Next Moves start from a solid base."
2. "Here’s your Positioning Statement, as you set it:"
3. Her statement, in a card labelled **Your Positioning Statement**.

**Any later one:**

1. "Welcome back. It’s been a week, so let’s look at where things stand."
2. "Your Positioning Statement, as it is now:"
3. Her statement, in the same card.

Then one of two lines:

- **If she has answered any of the four before:** "First, what you said before. For each, say if you still feel aligned with it, or if something’s changed."
- **If she hasn't:** "A few questions about where you are, then some quick ones about how things are going. Skip anything you like."

Her answers from onboarding's go deeper count as answered before. A first check-in after she answered go deeper therefore opens with the first-check-in welcome and the "what you said before" line.

### 3.2 The four questions

In this order:

| Topic | Question | Example |
| --- | --- | --- |
| Biggest career obstacle | What’s your biggest career obstacle right now? | I’m not being considered for an SVP role despite my experience |
| Success in 12 months | What does success look like in 12 months? | Leading a company-wide initiative, keynote at one major conference |
| Core growth goals | What are your core growth goals? | Become a more respected event speaker, create content that generates meaningful engagement |
| Leadership impact | How would you describe your leadership impact? (optional) | (as in onboarding) |

Each one is asked in one of two ways.

**Not answered before: an open question.**

- She sees the question, then "**For example:** “…”".
- She types her answer in the box, or speaks it with the mic, and sends it.
- ExecEngine replies to what she said, using the same replies as onboarding's go deeper.

**Answered before: a check.**

- She sees the topic, her earlier answer in quotes, and "Do you still feel aligned with this?"
- She taps one of two answers:
  - **Still aligned**: the answer stays as it was. ExecEngine says one of "Good. It stays as it is.", "Noted, nothing’s changed there." or "Great, still on track then."
  - **Something’s changed**: ExecEngine asks "What’s changed? Say it in your own words." She types or speaks it, and it replaces the old answer. ExecEngine says "Got it. It’s updated, and your moves will follow it."

The box only takes her words when an answer in words is wanted, and is held while her numbers are open. That covers an open question, after "Something’s changed", the best thing this week, and anything else on her mind. At other times Send and the mic are held.

### 3.3 The quick ones

ExecEngine says "Now a few quick ones." and asks, in order:

**1. "How are you feeling about your career right now?"** She taps **Good**, **Indifferent** or **Bad**.

- Good: "Good to hear. Let’s use the momentum."
- Indifferent: "That’s honest, and common. A few small wins usually shift it."
- Bad: "Thanks for saying so. This week’s moves will be manageable, and aimed at what matters most."

**2. "What was the best thing you accomplished this week?"**

- Example: "Posted my first LinkedIn piece, and two people I don’t know reached out"
- She answers in her words.
- ExecEngine says "That’s worth celebrating. Next week’s moves will build on it."

**3. "Have any of your numbers moved this week? Followers, podcasts, talks, articles, events or press."** She taps **Yes, update them** or **No change**.

- No change: "Fine. Your Signal Picture stays as it is."
- Yes, update them: ExecEngine says "Type what each one is now. Leave any that haven’t moved." Under it, a field for each of her six signals, two to a row, labelled as on Presence (LinkedIn followers, Podcast interviews, Speaking opportunities, Articles, Events attended, Press mentions). Under each label, "Was *her number*", or "Not added yet" for a signal she has no number for. Then **Save my numbers**. Focus goes to the first field.
- On Save, her side shows "Updated my numbers." and ExecEngine says "Saved. Your Signal Picture is up to date." If any went up, it starts with Presence's good-work line: "Good work. LinkedIn followers went up by 60, to 1,300." Focus goes to the next question's answers.
- Saved with nothing typed, or only the numbers she already had, it is the same as **No change**.
- They are saved as Presence saves them (see [Presence](/specs/mvp-presence)): the number she types replaces the one shown, and where she started stays. A first number for a signal she hadn't added is where she started.

**4. "And how are you feeling about ExecEngine so far?"** She taps **Good**, **Indifferent** or **Bad**. Not asked on her first check-in, which is too soon to say; it starts from her second.

- Good: "Glad it’s helping."
- Indifferent: "Fair. Say below what would make it more useful."
- Bad: "Sorry it’s not there yet. Say below what isn’t working, and it’ll change."

### 3.4 Anything else

"Anything else on your mind? Feedback on ExecEngine, or anything about your week. Type it below, or skip."

If she writes something, ExecEngine says "Thank you. That goes straight into how your moves are chosen each week."

### 3.5 Skip

Every step has **Skip**, a text link under its answers.

- Her side shows "Skip".
- ExecEngine says one of "No problem. We can come back to it.", "That’s fine. Let’s keep going." or "Sure, we’ll leave that one."
- A skipped open question keeps nothing.
- A skipped check keeps her earlier answer as it was.

### 3.6 The end

ExecEngine says:

1. "Thanks, *her first name*. All of this is saved, and it’ll steer your moves for the next week."
2. **If she skipped any open question:** "You skipped *the topics*. No problem: you can add them any time in Presence & Signal Data." With one topic it says "it" instead of "them". Several topics are joined with commas and "and", in lower case. For example: "You skipped biggest career obstacle and leadership impact."
3. "The next check-in is in 7 days."

One answer is offered: **Done**. It saves the check-in and closes it.

---

## 4. States

| State | What shows |
| --- | --- |
| ExecEngine typing | Typing dots; no answers to tap; Send and the mic held. |
| Open question | Question and example; box takes her words; Skip. |
| Check | Topic, earlier answer, "Do you still feel aligned with this?"; Still aligned, Something’s changed; Skip. |
| Something’s changed | "What’s changed?…"; box takes her words; Skip. |
| Rating | Good, Indifferent, Bad; Skip. |
| Her numbers | Yes, update them, No change; Skip. |
| Her numbers open | Six fields and Save my numbers; Skip. |
| Ended | The wrap-up lines; Done. |
| Closed before the end | Nothing saved; Home's card unchanged. |
| Done | Home's check-in card shows "✓ Done" and Look back over it. |

---

## 5. Accessibility

- It is a modal dialog named "ExecEngine: your weekly check-in". The page behind is inert, Tab stays inside, and Escape closes it.
- On opening, focus goes to the box. On closing, focus must return to the button that opened it. The prototype doesn't do this yet.
- The conversation is a log ("Conversation"), so new lines are announced as they arrive.
- The answers to tap are a labelled group ("Answers").
- Her numbers are a form named "Your numbers". Each field has its label, and its "Was…" line is its description. The fields ask for numbers (a number keypad on the phone).
- New lines scroll into view, but never so far that the newest question scrolls off the top.
- The mic is labelled "Speak your answer" and "Stop listening", as everywhere (see Shared behaviour).

---

## 6. Data

Saved on **Done**. Closed part way, her answers to the four are saved at once, and the step she was on, her ratings, her best thing and anything else are kept until she finishes it that day:

| What | How |
| --- | --- |
| Her answers to the four | By question. A new or changed answer replaces the old one. A skipped one leaves the old one as it was. |
| Her two ratings | Career and ExecEngine: Good, Indifferent or Bad. The latest replaces the last, and her first of each is kept beside it (her first ExecEngine rating comes from her second check-in), never replaced, so her organization's totals can compare how the cohort felt at the start with how it feels now. |
| The best thing this week | In her words. |
| Her numbers | Saved on **Save my numbers**, not on Done, into her Signal Picture on Presence. |
| Anything else | In her words. |
| The day she had it | Added to the days she has had a check-in. |

Read when it opens:

- her Positioning Statement and her first name
- her answers to the four, from onboarding's go deeper and every check-in since
- whether she has had a check-in before

Onboarding's go deeper fills both these answers and three of the boxes on Presence & Signal Data (Goals, Leadership Impact and Biggest Obstacles). After that they are one set: a change here shows in Presence's boxes, and an edit on Presence is what the next check-in goes back over. Presence keeps an answer as a list, one item per line; the check-in reads the list as one answer, items split by semicolons. "Still aligned" leaves an answer as it is.

---

## 7. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **What it changes.** Next week's moves. A Bad career rating makes them fewer and smaller; a landed pitch brings similar ones.
- **Who sees it.** Her ratings and "anything else" stay with her account. The ExecEngine team sees the ratings only counted across everyone, and no person reads her words.
- **Telling her the career rating counts in her organization's totals.** The privacy policy covers it. Nothing on screen says so.
- **ExecEngine's replies** are written by the AI, under rules. The prototype still picks a written reply by matching her words.
- **Closing part way.** What she has answered is kept, and she picks up where she left.
- **One set of answers.** The check-in checks and edits the same answers Presence shows, and Presence gains a Success in 12 months box.
- **Boards** leave the 12-month example, and the reply about boards goes.
- **ExecEngine never says "I"** (see [Shared behaviour](/specs/mvp-shared)).
- **A missed check-in** stays on Home until she has it, and her next one comes 7 days after she does. Week in Review still comes out that week, from what she did.

---

## Prototype versus production

- **Her statement.** If onboarding hasn't saved one, the prototype uses a sample: "I’m a VP of Marketing, and I’m ready to become a thought leader." The first name is always Maya.
- **Earlier answers.** From Day 3 on, the prototype assumes she has had her first check-in. Sample answers stand in for anything this browser hasn't kept.
- **The day bar.** Picking Day 1 clears her check-ins, so a reviewer can have a first check-in and then Day 7's.
- **ExecEngine's replies** are written in and chosen by matching words in what she said.
- **Everything is kept in this browser only.** Production keeps it on her account.
