# Home — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home)). Home is where she lands every day: a greeting, the insight of the day, Your Next Moves, Upcoming and Awaiting Feedback. It changes as her weeks go by. This spec follows it through four days: Day 1 (the day after onboarding), Day 3, Day 7 and Day 20.

What opens from Home has its own spec: the [Weekly check-in](/specs/mvp-check-in), [Log what happened](/specs/mvp-log) and [Week in Review](/specs/mvp-week-in-review). The rail, the menu, the green success bar and what is kept between visits are in [Shared behaviour and navigation](/specs/mvp-shared).

Replaces the old [Homepage spec](/specs/homepage) and [First-visit tour spec](/specs/first-visit-tour).

Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. What it is

Top to bottom:

1. **A win to add**, when there is one: a note at the top of the page.
2. **The greeting**, and a line under it.
3. **Insight of the day**: one thing to read, listen to or watch.
4. **View more insights**: a link to Insights.
5. **Your Next Moves**: four cards.
6. **Upcoming**: the pitches she saved that have a deadline.
7. **Awaiting Feedback**: what she sent, posted or went to, waiting to be logged.

On her very first visit, a welcome opens over all of it.

---

## 2. Ways in and out

**In:**

- Onboarding's Ready to Go (her first visit).
- Login.
- The logo, the rail and the drawer.
- The green bar's "See Upcoming" link.

**Out:**

| From | To |
| --- | --- |
| View more insights | Insights, on its reads (`?tab=insights&show=read`) |
| Read it / Listen / Watch | The piece itself, in a new tab |
| An opportunity's Pitch button | Workshop, set up for that opportunity, with the way back to Home |
| Add my numbers | Presence |
| Finish your pitch | Workshop, with the draft she kept for that opportunity open |
| Add the win (card or note) | Adds the win, then Presence |
| View all (Awaiting Feedback) | Library, Awaiting Feedback |
| Logged in your Library | Library, Logged |
| Start my check-in | The weekly check-in, over Home |
| See your week | Week in Review, over Home |
| Log what happened | Log what happened, over Home |
| More details | The opportunity's details, over Home |

---

## 3. Layout by size

### Phone and tablet

One column:

- the win note, the greeting and the insight card
- **Your Next Moves** as a carousel: one card at a time, the next peeking in from the right
- **Upcoming** as a list
- **Awaiting Feedback** as a list

### Desktop

Home sits to the right of the rail.

- **Top, across the full width:** the win note, the greeting, the insight card and View more insights.
- **Underneath, two columns:**
  - **Left:** Your Next Moves, two cards across, four in all. No carousel.
  - **Right:** a side panel with **Upcoming** and **Awaiting Feedback**, each with its count beside its heading.

---

## 4. Elements and behaviour

### 4.1 The welcome (first visit only)

A modal over Home the first time she arrives, on Day 1. It never opens again.

- **Heading:** Navigate your career path with intention.
- **Line:** ExecEngine helps you build personalized momentum toward your goals, whether that’s a broader role, fresh insight, or a new way to share your expertise and perspective.
- **Lead-in:** Everything comes together in one gameplan that evolves as you grow:
- **Four lines, each with an icon:**
  - **Presence and signals** show where you stand today.
  - **Growth goals** define where you’re headed.
  - **Your positioning statement** shapes what you want to be known for.
  - **Insights** keep your perspective sharp, with ideas and new opportunities to expand your presence.
- **Closing line, in the serif:** Every step you take feeds back into your gameplan, so it gets sharper as you do.
- **Get started** closes it, and so do the × ("Close"), Escape and a tap outside. Any of them marks it seen.

### 4.2 The greeting

| Day | Greeting | Line under it |
| --- | --- | --- |
| 1 | Good to see you, *her first name*. | Here’s what’s on tap: |
| 3 | Welcome back, *her first name*. | Here’s what’s on tap: |
| 7 | It’s been a week, *her first name*. | Time to look back, and set up the week ahead. |
| 20 | Good to see you, *her first name*. | Three weeks in. Your next weekly check-in is tomorrow. |

The greeting is the page's level-one heading. A day with no line of its own uses "Here’s what’s on tap:".

### 4.3 Insight of the day

One a day. It is a read, a podcast or a talk.

- A tile showing what kind of piece it is (read, listen or watch), and the label **Insight of the day**.
- A quote from it, cut to two lines (four on the phone).
- Its title and where it is from.
- **Why it fits:** one sentence on why it suits her, in the green box used on the Insights cards.
- At the bottom right: **Read it**, **Listen** or **Watch**. It opens the piece in a new tab, and its name says so. For example: "Listen to Making the case for a bigger remit, 32 min (opens in a new tab)".

Under the card: **View more insights**, which goes to Insights' reads.

### 4.4 Your Next Moves

Four cards a day. On the phone and tablet they sit in a carousel:

- One card at a time, the next peeking in. She swipes, or uses Previous and Next. Arrow keys step along the track.
- The carousel is labelled "Your next moves, one card at a time".
- With every card in view, the controls are left out.

**The kinds of card:**

| Card | Tag | Button | Does |
| --- | --- | --- | --- |
| Weekly check-in | Weekly check-in | Start my check-in | Opens the check-in over Home. |
| Signal Picture | Signal Picture | Add my numbers | Goes to Presence. |
| Week in review | Week in review | See your week | Opens that week's Week in Review over Home. |
| A follow-up | Follow up | Log it | Opens [Log what happened](/specs/mvp-log) for that pitch, starting "Any news on your pitch?". |
| Deadline coming up | Deadline coming up | Finish your pitch | Opens the draft she kept for it in the Workshop, or the Workshop set up for it if she has none. Shows "*n* weeks left to pitch". |
| A win | Momentum | Add the win | Adds it (4.6) and goes to Presence. |

**Cards from what she did.** After the check-in, before the day's other cards:

- **A win to add** for each pitch she logged as "Yes, it landed": "Your *pitch* landed. Add it to your Signal Picture so your momentum shows it." It pops up as the win note too, and is the same win Presence offers (adding it in either place adds it in both). It counts towards the signal the pitch was for: a show to Podcast interviews, a stage to Speaking, the press to Press mentions, an op‑ed or column to Articles; otherwise Speaking.
- **A follow-up** for each pitch she logged as "Not yet, still waiting" seven or more days ago: "Any news on your pitch?", "A week ago you were still waiting to hear back on *your pitch*. If you’ve heard, log what happened." Logging it again takes it away, or makes it a win.
- **Week in Review:** each week's review takes a card from the day it comes out until the next one (week 1's on Day 7, week 2's on Day 14). Week 1's reads as below; later weeks use the week's heading and its line, for example "Your second week in review", "Six moves, and a room of planning leaders. See what you put out there, how it landed, and one idea for the week ahead."

**A check-in closed part way** today reads **Continue my check-in**.
| Opportunity | Top Move, or how well it matches | Pitch button (4.5) | See 4.5. |

Each card has a picture with its icon, the tag, a title, a line or two, and its button at the bottom right.

**When a card is done**, its icon turns to a check and the button is replaced:

- **Check-in done:** "✓ Done", and **Look back over it**, which reopens the check-in.
- **Win added:** "✓ Added to your Signal Picture", and **See it**, which goes to Presence.

**The four days:**

| Day | Cards |
| --- | --- |
| 1 | Have your first weekly check-in · Add your Signal Picture · Today’s top move · Also a strong match |
| 3 | Four opportunities: Today’s top move · Also a strong match · Worth a look · Also worth a look |
| 7 | Your weekly check-in · Your first week in review · Today’s top move · Also a strong match |
| 20 | Any news on your pitch? (her op‑ed pitch to The Commercial Leader Quarterly, logged as still waiting on Day 11) · Your second week in review · Your talk pitch is due in 3 weeks · A win to add · Today’s top move · Also a strong match |

The copy for each card:

- **Day 1, first check-in.** "Have your first weekly check-in". "Let’s start things off by setting some goals and touching base on how your next few days are looking."
- **Day 1, Signal Picture.** "Add your Signal Picture". "Getting some baseline metrics, and keeping them updated, shows where your strengths are, where there are opportunities for growth, and how your momentum is tracking."
- **Day 7, check-in.** "Your weekly check-in". "A quick look at the goals you set last week, what’s changed, and how the next few days are looking."
- **Day 7, week in review.** "Your first week in review". "Nine moves in six days. See what you put out there, how it landed, and one idea for the week ahead."
- **Day 20, deadline.** "Your talk pitch is due in 3 weeks". "Talk proposals for the AdTech Measurement Forum close Fri 15 January. Your draft is in the Workshop, ready to finish."
- **Day 20, win.** "A win to add". "Your guest spot on The Marketing Leaders podcast is confirmed. Add it to your Signal Picture so your momentum shows it."

The weekly check-in comes every seven days. The day before it, the greeting's line says so (Day 20). A check-in she misses stays in Your Next Moves until she has it, and the next one comes 7 days after she does.

### 4.5 An opportunity card

An event, a podcast or an article she could pitch.

- **Its picture.** A photo, or its kind's icon (calendar, mic or document) on a tint.
- **One tag on the picture.**
  - **Top Move**, with a star, on the day's first opportunity.
  - Otherwise how well it matches her: **Strong match** (85 or more), **Good match** (70 to 84) or **Worth a look** (under 70).
- **Save** at the top right of the picture. It is a toggle that reports pressed or not.
  - An opportunity with a deadline shows a calendar. Pressing it saves it to **Upcoming** ("Save to Upcoming" / "In Upcoming") and brings the green bar "Added to Upcoming", with a See Upcoming link.
  - One without a deadline shows a bookmark. Pressing it saves it to the **Library** ("Save to Library" / "In your Library") and brings the green bar "Added to your library", with an Open your library link.
  - Pressing again takes it off, without a green bar.
- **Its name.**
- **Why it fits:** one sentence, in the green box.
- **The date that matters**, with an icon: its deadline (clock) if it has one, otherwise when it happens (calendar).
- **Bottom right:**
  - **More details**: opens the details.
  - **The Pitch button**, named for what she'd write: Draft my proposal (a stage), Draft my guest pitch (a show), Draft my reply (a LinkedIn post) or Draft my pitch (press). It opens the Workshop set up for this opportunity.

**More details** opens the opportunity over the whole screen:

- a close button
- its picture, tag and Save
- its name, and **Visit site** (opens in a new tab)
- what it is
- why it fits
- its facts, each with an icon:
  - When
  - Where
  - Deadline
  - Source
  - Key contact (a person and how to reach them, or only how to reach them)
- the Pitch button at the foot

The ×, Escape and a tap outside close it, and focus returns to More details.

### 4.6 A win to add

A win is good news she can count, like a guest spot confirmed. It appears in two places at once:

- **As a note at the top of Home**, in the page, not over it. It shows a star, "A win to add", the line, and **Add the win**, with an × ("Dismiss"). It never takes focus; it is announced politely.
- **As a card in Your Next Moves.**

**Add the win** (on either):

- adds one to the signal the win counts towards, in her Signal Picture, with nothing for her to fill in
- marks the win done, so the card shows "Added to your Signal Picture"
- clears any reminder of the same win on Presence
- brings the green bar "Win added to your Signal Picture"
- goes to Presence, so she sees it counted

**The ×** on the note dismisses it. The card stays in Your Next Moves.

Either way, the note never comes back for that win.

### 4.7 Upcoming

The opportunities she saved that have a deadline and that she hasn't sent yet, soonest first. Each row shows:

- the deadline's date as a calendar leaf (month and day)
- the opportunity's name
- what is due (for example "Call for proposals closes Mon 1 February 2027")
- **how long is left:** "Due today", "1 day left", "*n* days left" under two weeks, otherwise "*n* weeks left"
- **Remove**: takes it off Upcoming. Named "Remove *name* from Upcoming".
- **Mark submitted** (last): it moves to Awaiting Feedback, dated today. Named "Mark your pitch to *name* submitted".

**Empty:** "Nothing here yet. Save a pitch with a deadline, from Your Next Moves or from Insights, and it lands here, soonest first."

### 4.8 Awaiting Feedback

What she has sent, published or gone to and not yet logged, newest first. Pitches she marked submitted come first, then the rest. Home shows the **last three**.

Each row shows:

- an icon for its kind (pitch, post or event)
- its title
- a line saying what it was and when ("Pitch · sent Sun 20 Dec", "LinkedIn post · published Thu 17 Dec", "Event · went Mon 14 Dec")
- **Not logged yet:** **Log it** (named "Log what happened: *title*"), which opens Log what happened (16 Dec). A pitch she just marked submitted also has **Not sent yet**, which moves it back to Upcoming.
- **Logged:** a check and **Logged in your Library**, a link to the Library's Logged tab.

Under the list: **View all**, named "View all *n* awaiting feedback", which goes to the Library's Awaiting Feedback.

**Empty:** "Nothing yet. When you send a pitch, publish a post or go to an event, it shows here so you can log how it went."

---

## 5. States

| What | State | What shows |
| --- | --- | --- |
| Welcome | First visit, Day 1 | Modal over Home. |
| Welcome | Seen | Never again. |
| Win note | A win she hasn't answered | Note at the top. |
| Win note | Added or dismissed | Gone for good. |
| Next Moves | Card done | Check icon; Done or Added, and its link. |
| Next Moves | Phone and tablet | Carousel with Previous and Next. |
| Next Moves | Desktop | Two across. |
| Opportunity | Saved | Save pressed: "In Upcoming" or "In your Library". |
| Upcoming | Empty | The empty line. |
| Upcoming | Filled | Rows, soonest first. |
| Awaiting Feedback | Empty | The empty line; no View all. |
| Awaiting Feedback | Filled | The last three; View all. |
| Awaiting Feedback | Logged | Check and "Logged in your Library". |
| Awaiting Feedback | Just submitted | Not sent yet and Log it. |

**Day 1, the day after onboarding.** First check-in, Signal Picture, two opportunities; Upcoming and Awaiting Feedback empty; the welcome over it.

**Day 3.** Four opportunities; one in Upcoming; one post awaiting feedback.

**Day 7.** Check-in and Week in Review; two in Upcoming; three awaiting feedback.

**Day 20.** A follow-up, the second week's review, deadline and win cards; the win note; two in Upcoming; seven awaiting feedback, one of them logged as still waiting.

---

## 6. Accessibility

- The greeting is the page's one level-one heading on the phone and tablet. Insight of the day, Your Next Moves, Upcoming and Awaiting Feedback are level two. On desktop, see [Shared behaviour](/specs/mvp-shared): the logo is level one, so these move down a level.
- Buttons that open something over Home say so to screen readers: Start my check-in, See your week, Log what happened and More details.
- Every button that acts on one item names it. For example: "Log what happened: *title*", "Remove *name* from Upcoming", "Draft my proposal: *name*", "Save to Upcoming: *name*".
- Save is a toggle that reports pressed or not.
- Links that open a new tab say so.
- The win note and the green bar never take focus. Both are announced politely.
- The carousel works by swipe, by Previous and Next, and by keyboard. With reduced motion it steps without sliding.
- The welcome and the details are modal: focus moves in, Tab stays inside, and on close focus returns to what opened them.

---

## 7. Data

| Reads | From |
| --- | --- |
| Her first name | Her account |
| The day's insight and the day's four moves | ExecEngine (see Prototype versus production) |
| Upcoming, and what she marked submitted and when | Her saved record |
| Awaiting Feedback, and which are logged | Her saved record |
| Which wins she has added or dismissed | Her saved record |
| Which check-ins she has done | Her check-ins |
| Whether she has seen the welcome | Her saved record |

| Writes | When |
| --- | --- |
| Upcoming: added, removed | Save, Remove |
| Submitted, and the day | Mark submitted; undone by Not sent yet |
| Saved to her Library | Save on an opportunity with no deadline |
| A win added: one more on that signal; done; seen | Add the win |
| A win seen | The note's × |
| Welcome seen | Get started, ×, Escape or a tap outside |

Upcoming, Saved and Awaiting Feedback are the same records Insights and the Library show.

---

## 8. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **How the day's four cards are picked.** Most urgent first: a deadline coming up, then a win to add, then the check-in, then the best-matched opportunities.
- **A deadline card** shows from 14 days before the deadline.
- **Wins.** A pitch she logs as "Yes, it landed" becomes a win to add, on Home and on Presence.
- **The follow-up.** A week after she logs "Not yet, still waiting", a Next Moves card asks "Any news on your pitch?" with Log it.
- **Week in Review** takes a card in Your Next Moves every week, not only week 1.
- **A missed check-in** stays on Home until she has it; her next one is 7 days after. Week in Review still comes out.
- **No "I".** The Signal Picture card says "…shows where your strengths are…".
- **Desktop at narrow widths.** Below 1024px wide, the desktop shows the tablet layout (the phone's, wider). See [Shared behaviour](/specs/mvp-shared).

**Still open:**

- **Days between.** The prototype shows Days 1, 3, 7 and 20. What Home looks like on the other days follows the same rules, but nobody has reviewed them.

---

## Prototype versus production

- **The Day bar** at the top of the window (Day 1, 3, 7, 20) is the reviewer's. Picking a day resets Upcoming, Saved, Awaiting Feedback and the wins to how that day starts, and Day 1 starts her check-ins again. Production uses the real date and her real record.
- **The day's insight and moves are written in** for each of the four days, and the opportunities are samples. Production chooses them for her each day.
- **Awaiting Feedback** mixes what she marked submitted with sample items for the day. Production shows only what she really sent, posted or went to.
- **The dates** count from a fixed start (Day 1 is Thursday 3 December 2026). Production counts from the day after she finished onboarding.
- **The welcome's "seen"** is kept in this browser only. Production keeps it on her account, so it shows once across devices.
