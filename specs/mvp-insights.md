# Insights & Opportunities — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home?tab=insights)). Insights & Opportunities is a feed of picks matched to where she's heading. New picks arrive every morning, three to five a day, and the feed keeps the last seven days, newest first.

There are four kinds of pick:

- **Read:** an article to read.
- **Pitch:** a stage, a show or the press to pitch.
- **Post:** something to write on LinkedIn.
- **Attend:** an event to go to.

She can filter by kind, save any pick, and act on it: read it, draft a pitch, write the post or visit the event.

The phone and the desktop show the same picks with the same filters. The phone shows them as rows in a feed; the desktop shows them as cards in a grid. Where they differ, this spec says so.

The opportunity's details, Upcoming and the green success bar are in [Home](/specs/mvp-home) and [Shared behaviour and navigation](/specs/mvp-shared). Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:**

- The rail (desktop) or the menu (phone and tablet): **Insights & Opportunities**, "Matched to your goals". The address is `?tab=insights`.
- Home's **View more insights**, which opens it filtered to Read (`?tab=insights&show=read`).
- Any link with `&show=read`, `pitch`, `post` or `attend` opens it on that filter.

**Out:**

| From | To |
| --- | --- |
| Read it | The article's publisher, in a new tab |
| A pitch's link ("See the event on…", "Listen on…", "See it on…") | Its site, in a new tab |
| A pitch's button (Draft my proposal, Draft my guest pitch, Draft my pitch) | The Workshop, set up for that opportunity |
| Write the post | The Workshop, set on a LinkedIn post |
| Visit site (an event) | The event's site, in a new tab |
| More details (a pitch, phone and tablet) | The opportunity's details, over the page, as on Home |

---

## 2. Layout by size

### Phone and tablet

One column:

1. **Insights & Opportunities** (the page's level-one heading), and "New picks every morning, matched to where you’re heading. Newest first."
2. **The filters:** tabs.
3. **The days**, newest first. Each day has a heading, then its picks as rows separated by rules.
4. **The end line.**

### Desktop

Insights sits to the right of the rail. It has the same heading, line, filters and days. Each day's picks are **cards, three across**, each with a picture at the top.

---

## 3. Elements and behaviour

### 3.1 The filters

Five tabs, labelled "Show", each with its count for the week:

- **All**, then **Read**, **Pitch**, **Post** and **Attend**.
- For example: All 28 · Read 7 · Pitch 8 · Post 6 · Attend 7.

They behave as tabs:

- The arrow keys move between them, and the chosen one shows its picks.
- Choosing one filters the days, and leaves out any day with none of that kind.
- The choice isn't kept in the address. Leaving and coming back opens on All, unless the link asks for a filter.

**None of a kind this week:** "No *kind* picks this week yet. New ones arrive every morning." (with the kind in lower case).

### 3.2 The days

Each day's heading:

- **Today · Tue 22 Dec**
- **Yesterday · Mon 21 Dec**
- **Sun 20 Dec** (any earlier day)

Within a day, the newest pick comes first. The day's best pick arrives last, so it leads the day.

**The end line**, after the last day:

- **Before her seventh day:** "That’s everything since you joined. New picks arrive every morning."
- **From then on:** "That’s the last seven days. Older picks have left the feed."

A pick can't be dismissed. It leaves the feed after seven days, unless she saved it.

### 3.3 Every pick

Every pick shows, top to bottom:

- **A badge** with its kind and icon:
  - Read: book
  - Pitch: send
  - Post: LinkedIn
  - Attend: calendar
- **The time it came in**, for example "4:50 PM". For a screen reader: "Attend, came in at 4:50 PM".
- **Save** at the top right (3.8).
- **Its title.**
- **Why it fits:** a sentence in the green box, labelled "Why it fits". A pitch adds how well it matches: "Why it fits · Strong match".
- **Its facts**, each with an icon.
- **Its action**, at the bottom right.

On the desktop each card also has a picture: a photo, or its kind's icon on a tint.

### 3.4 A read

| | Phone and tablet | Desktop |
| --- | --- | --- |
| Facts | The publisher; "*n* min read" | Published in (the publisher); How long ("*n* min read"); Useful for (what it helps with), when there is one |
| Action | **Read it**, out to the publisher in a new tab ("Read *title* (opens in a new tab)") | The same |

A read's length is worked out at about 230 words a minute, rounded up. A read with no text here is put at four minutes.

### 3.5 A pitch

An opportunity to pitch: a stage, a show or the press.

- **The link out**, under the title, says where it goes:
  - a stage: "See the event on *site*"
  - a show: "Listen on *site*"
  - the press: "See it on *site*"
  - It opens in a new tab.
- **The match**, in the Why it fits label:
  - **Strong match**: 85 or more
  - **Good match**: 70 to 84
  - **Worth a look**: under 70

**Facts.** The phone shows one line. The desktop shows the full set.

| | Phone and tablet | Desktop |
| --- | --- | --- |
| A stage or the press | Its deadline; if none, when it is | When, Where, Key contact, then its deadline last |
| A show | Its deadline; if none, nothing | The show (how often), Who listens, Key contact, then its deadline last |

**The deadline line.** For example "Due Fri 15 Jan · 3 weeks left":

- Under two weeks to go, it counts days ("9 days left"). On the desktop the line turns bold.
- On the day itself it reads "Due today".

**Actions.**

- **Phone and tablet:** **More details** (opens the details, as on Home), then the pitch button.
- **Desktop:** the pitch button only, because every fact is already on the card.
- **The pitch button is named for what she'd write:**
  - **Draft my proposal** (a stage)
  - **Draft my guest pitch** (a show)
  - **Draft my pitch** (the press)
  - It opens the Workshop set up for this opportunity.

**Drafting puts it in Upcoming (desktop).** Drafting a pitch for an opportunity with a deadline puts it in Upcoming, marked as started, and its button then reads **Continue my draft**. The phone doesn't do this yet (see Open questions).

### 3.6 A post

An idea for something to write on LinkedIn.

- **Fact:** "Start from: “*a first line she could use*”". For example: "Start from: “Attribution isn’t broken. We’re just asking it the wrong question.”"
- **Action:** **Write the post** ("Write the post: *title*"). It opens the Workshop set on a LinkedIn post.

### 3.7 An event to attend

An event worth going to, not to pitch.

- **Why it fits:** what going gets her, then why. For example: "Two days on the thing you want to be known for. Its speakers are the people writing about measurement now."
- **Facts:** when and where.
- **Action:** **Visit site**, out in a new tab ("Visit the site for *name* (opens in a new tab)").

### 3.8 Save

A round icon button at the top right of each pick. It is a toggle: it reports pressed or not, and it shows filled when saved.

| Pick | Icon | Saves to | Green bar |
| --- | --- | --- | --- |
| A pitch with a deadline | Calendar | Upcoming | "Added to Upcoming", with See Upcoming |
| Any other pick | Bookmark | Library | "Added to your library", with Open your library |

- Its hover text says what it does: "Save to Upcoming" or "Save to Library". Once saved: "In Upcoming" or "In your Library".
- Its name names the pick. For example: "Save to Library: *title*".
- Pressing it again takes the pick off, without a green bar.

Saved and Upcoming are the same lists Home and the Library show. A pick saved here is saved everywhere.

---

## 4. States

| What | State | What shows |
| --- | --- | --- |
| Filters | All | Every pick of the week. |
| Filters | A kind | Only that kind; days without it left out. |
| Filters | A kind with none | "No *kind* picks this week yet…" |
| Feed | Before Day 7 | Only the days since she joined; "That’s everything since you joined…" |
| Feed | Day 7 on | Seven days; "That’s the last seven days…" |
| A pick | Saved | Save filled and pressed; "In your Library" or "In Upcoming". |
| A pitch | Deadline under two weeks | Days left; bold on desktop. |
| A pitch | Due today | "Due today". |
| A pitch (desktop) | Draft started | Continue my draft. |

---

## 5. Accessibility

- **Headings.** Insights & Opportunities is the page's heading. Each day is a heading under it, and each pick's title a heading under its day. On desktop, see [Shared behaviour](/specs/mvp-shared): the logo is level one, so these move down a level.
- **Filters.** They are a tab list labelled "Show", and the picks are its tab panel.
- **Lists.** Each day's picks are a list.
- **Links out.** Every link that opens a new tab says so.
- **Buttons that act on one pick name it.** For example: "Draft my proposal: *name*", "Write the post: *title*", "More details: *name*".
- **Save** reports pressed or not.
- **The time a pick came in** is a time element with its date.

---

## 6. Data

**Reads:**

- the week's picks, by day: their kind, when each came in, and its content
- how well each pitch matches her
- which picks she saved, and which are in Upcoming

**Writes:**

- Saved: added or removed
- Upcoming: added or removed
- On desktop, Upcoming also notes that a draft was started

---

## 7. Open questions

- **How picks are found and matched.** The match number (Strong, Good, Worth a look) and "Why it fits" come from her Positioning Statement and goals. What decides them, and how many picks come each day? The prototype uses three to five.
- **When they arrive.** The times (7:30 AM to 4:50 PM) are samples. Do picks arrive through the day or all in the morning, and in her time zone?
- **The phone and the desktop differ.** The desktop's cards show every fact, have pictures, and put a drafted pitch in Upcoming with "Continue my draft". The phone's rows show one fact, and drafting adds nothing. Which is right for both?
- **Leaving the feed.** A pick she didn't save is gone after seven days. Is that right, or should she be able to find an older one?
- **The filter in the address.** Leaving and coming back resets the filter to All. Should the chosen filter be kept?
- **Desktop at narrow widths.** Three cards across get very narrow on a desktop window around 800px wide, as on Home.

---

## Prototype versus production

- **The picks are 28 samples**, a week's worth, that repeat in turn, three to five a day. A day always shows the same ones.
- **The day bar** picks the day the feed counts back from. Day 20's today is Tue 22 Dec.
- **The times picks came in are written in.**
- **Read it, the links out and Visit site** go to sample sites.
- **Saved and Upcoming are kept in this browser only**, and picking a day on the day bar resets them. Production keeps them on her account.
