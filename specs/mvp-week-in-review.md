# Week in Review — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home)). To try it, pick Day 7 and press **See your week**.

Week in Review is a one-page summary of her week, opened over the page:

- the week's headline number
- what she put out there, as tiles
- her moves day by day, as columns
- how her post landed, as a line
- a line about her progress
- one idea for the week ahead, with a button into the Workshop

She can take it away as text with Download, Copy or Share. Nothing on it can be edited.

The page it opens from is in [Home](/specs/mvp-home) and [Presence](/specs/mvp-presence). The green success bar and the rest of the frame are in [Shared behaviour and navigation](/specs/mvp-shared). Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:**

- **Home**, on the first day of a new week: Your Next Moves shows a card in place of the Signal Picture card.
  - Tag: "Week in review"
  - Title: "Your first week in review"
  - Line: "Nine moves in six days. See what you put out there, how it landed, and one idea for the week ahead."
  - Button: **See your week**
- **Presence**, Your past weeks: each week whose review is out has **See your week** ("See your week in review, week *n*"). Week 1's review comes out on Day 7 and week 2's on Day 14.

**Out:**

- **The ×** ("Close your week in review"), **Escape** or **a tap outside**: closes it. Focus goes back to the button that opened it.
- **Write it in the Workshop**: goes to the Workshop, set up for a LinkedIn post, with the way back to Home.

It opens over the page and never changes the address.

---

## 2. Layout by size

It opens over the whole screen, as an opportunity's details do on Home, with a bar holding the × at the top and the rest scrolling under it.

| | Phone and tablet | Desktop |
| --- | --- | --- |
| Tiles | Three across, two rows | Three across, two rows |
| The two charts | One above the other | Side by side |
| Everything else | One column | One column |

---

## 3. Elements and behaviour

Top to bottom.

### 3.1 The head

- **Heading:** "Your first week in review" ("Your second week…", and so on).
- **Its dates:** for example "Thu 3 – Tue 8 Dec".
- **Download**, **Copy** and **Share**: small secondary buttons with icons (3.8).

### 3.2 The headline number

A large number, with its label and a line under it.

- Week 1: **9** "moves this week", "Across 5 of your 6 days"
- Week 2: **6** "moves this week", "Across 5 of your 7 days"

A move is anything she did that counts:

- a check-in
- adding her Signal Picture
- a post published
- a pitch sent
- an event she went to
- a draft written
- a read saved
- an opportunity saved

The number is the total of the day-by-day chart.

### 3.3 What you put out there

Six tiles, each with an icon, a number and a label:

| Tile | Icon | Week 1 | Week 2 |
| --- | --- | --- | --- |
| LinkedIn posts | LinkedIn | 1 | 0 |
| Pitches sent | Mic | 1 | 0 |
| Events attended | Calendar | 1 | 1 |
| Drafts written | Edit | 1 | 1 |
| Articles published | Pencil | 0 | 0 |
| Reads saved | Bookmark | 3 | 2 |

A tile at zero is drawn quieter, so what she did stands out.

The tiles that count towards a signal wear that signal's icon from her Signal Picture. Her pitch went to a podcast, so it wears the mic.

### 3.4 Your week, day by day

A column chart: one column per day of the week, its height the moves she made that day.

- **Heading:** "Your week, day by day". Lead: "Moves you made each day. Tap a day to see it."
- **Readout above the chart:** the chosen day, for example "Fri 4 Dec: 2 moves. Your LinkedIn post, and a read". A day with nothing reads "Sun 6 Dec: 0 moves. A day off".
- **At first** the busiest day is chosen. With a tie, the first of them.
- **Each column is a button**, wider than its bar. Pressing it chooses that day and changes the readout. This is the phone's version of a hover tooltip.
- **One series in one ink**, so there is no legend: the heading names it.

### 3.5 How your post landed

A line chart of the views on her post, in total, at the end of each day since she posted it.

- **Heading:** "How your post landed" (week 2: "How your post is still landing").
- **The post's title**, then the lead: "Views on LinkedIn since you posted it on Fri 4 Dec."
- **Light gridlines** at the top, the middle and zero, labelled at the left.
- **Readout:** for example "Tue 8 Dec: 800 views in all". At first the latest day is chosen.
- **Each point is a button**, wider than its marker. Pressing it chooses that day, moves the crosshair to it and changes the readout.
- **Under it:** "21 reactions · 4 comments · 3 new followers" (week 2: "28 reactions · 6 comments · 5 new followers").

### 3.6 Your progress

A note with a star and the label **Your progress**, then a few sentences about her week.

Week 1: "You showed up three different ways in your first week: a post people read, a pitch to a show your peers listen to, and a room of measurement leaders. Most people take a month to do one of those. You’ve started being known outside your company."

### 3.7 One idea for the week ahead

A note with a lightbulb and the label **One idea for the week ahead**, a sentence or two, and **Write it in the Workshop** (a small primary button).

Week 1: "Turn your talk draft into a short LinkedIn article. You’ve already done the thinking, and an article gives the Forum’s reviewers something of yours to read before they decide."

The idea picks up something from the week, such as a tile at zero or a draft she hasn't used.

### 3.8 Download, Copy and Share

All three take the same text:

1. the heading and dates
2. the headline number and its line
3. "What you put out there:" and each tile, for example "1 linkedin posts, 1 pitches sent, …"
4. "Your progress:" and the note
5. "One idea for the week ahead:" and the idea

The charts are not in it.

| Button | Does | Says |
| --- | --- | --- |
| Download | Saves a text file named "ExecEngine - *heading* (*dates*).txt" | Downloaded. |
| Copy | Copies the text | Copied, ready to paste. |
| Share | Opens the device's share menu where there is one (the phone's). Without one, it copies instead. | (nothing with the share menu); "Copied, so you can paste it where you want to share it." |

What it says shows beside the buttons for 4 seconds, and is announced politely. Cancelling the share menu does nothing and says nothing.

---

## 4. States

| What | State | What shows |
| --- | --- | --- |
| Opened from Home | Week 1 | Its own week. |
| Opened from Presence | Any week that is out | That week. |
| A tile | Zero | Drawn quieter. |
| Day by day | At first | The busiest day chosen. |
| Day by day | A day chosen | Its column pressed; the readout says it. |
| The post | At first | The latest day chosen. |
| The post | A day chosen | Its point pressed; the crosshair on it. |
| Tools | After a press | The message for 4 seconds. |

---

## 5. Accessibility

- **Modal and named.** It is a modal dialog named by the week's heading. Tab stays inside and Escape closes it.
- **Headings.** The week's heading is level two. What you put out there, the two charts, Your progress and One idea are level three.
- **Columns and points.** Each is a toggle that reports pressed or not, with a name that says its day and value. For example: "Fri 4 Dec: 2 moves".
- **Readouts** are announced politely when they change.
- **Each chart's numbers are also a hidden table** for screen readers: "Your week, day by day, as a table", with Day and Moves; "How your post landed, as a table", with Day and Views in all.
- **No colour.** Neither chart relies on colour: each is one series in one ink, named by its heading.
- **Messages.** The tools' messages are announced politely.

---

## 6. Data

**Reads, for the week:**

- her moves by day: what they were and how many
- the counts for the six tiles
- her post's views by day, and its reactions, comments and new followers
- the progress note and the idea, written for her week

**Writes:** nothing.

---

## 7. Open questions

- **What counts as a move.** The headline and the day-by-day chart count moves. Which actions count in production, and does a saved read count the same as a sent pitch?
- **Which post.** The line chart follows one post. In a week with two posts, or none (week 2 follows her week-1 post), which does it show? With no post ever, is the chart left out?
- **Where the post numbers come from.** Views, reactions, comments and followers come from LinkedIn. With no LinkedIn connection in V1, does she enter them, or is the chart left out?
- **Who writes the progress note and the idea**, and what are the rules? For example: always true to her numbers, and nothing about leaving her company.
- **The idea's button.** Week 1's idea is a LinkedIn article, but the button opens a LinkedIn post in the Workshop. Should the Workshop have an article target, or should the idea say post?
- **Weeks without a check-in.** Does a week in review still come out if she skipped the week's check-in, or had no moves?
- **Home after Day 7.** Week 2's review is only on Presence. Should each new week's review also take a card in Your Next Moves on its first day, as week 1's does?
- **"1 linkedin posts".** The text she downloads or copies lower-cases the tile labels and doesn't make them singular. It should read "1 LinkedIn post".

---

## Prototype versus production

- **Two weeks are written in**, week 1 and week 2, matching the rest of the prototype's days. Production builds each week from what she did.
- **The post's numbers are samples.**
- **Share** uses the browser's own share menu, which most desktop browsers don't have. There it copies instead.
- **Download** makes a text file in the browser. Production may want a PDF or an image of the page.
