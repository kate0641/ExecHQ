# Admin Dashboard — interaction spec

Admin Dashboard MVP, written 8 December 2026 from the built prototype ([open it](/admin-mvp/dashboard)). It replaces the [archived Admin Dashboard spec](/specs/enterprise). The page and its privacy rules are the same; what changed is what it counts, now what the ExecEngine MVP records, and figures that update weekly instead of daily.

**Who it is for.** The client's program admin: the person at the client company who runs ExecEngine for a group of their leaders, a **cohort**. It does two jobs:

- **Proof.** It shows them, in totals only, whether the program is being used, so they can defend it to their own leadership.
- **The code.** It gives them the one thing they manage: the cohort's code.

**What it never does:**

- **Show one participant.** Every figure is a total for the whole cohort. Nothing names, lists or can point to a person (section 6).
- **Claim results.** It reports what participants did and what they say they feel, never what ExecEngine caused.

The admin's own account is the [Admin profile](/specs/admin-mvp-profile); getting in is the [Admin login](/specs/admin-mvp-login). The weekly letter (a Monday issue in place of the dashboard) is saved for V2 and is not in this spec.

Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:** the Admin login, then this page. An admin with no cohort yet sees the setup (5.1) instead.

**Out:**

- **The admin's initials**, at the top right of the header: the Admin profile.
- There is no other navigation.

**Web only.** There is no phone or tablet layout; the prototype locks the viewport to web. The header shows the ExecEngine logo, then "Enterprise".

---

## 2. What it counts

Each figure maps to something the member app records:

| Figure | Counts | In the member app |
| --- | --- | --- |
| Joined | Accounts made with the cohort's code | Onboarding, with an access code |
| Set up | Of those who joined, how many set their Positioning Statement | The end of onboarding |
| Active | Of those set up, how many signed in and did at least one thing in the dates | Any use |
| Checked in weekly | Of those active, how many finished the weekly check-in in **every** week of the dates | [Weekly check-in](/specs/mvp-check-in) |
| Pitches sent | Of the pitches saved to Upcoming in the dates, how many were marked sent | Upcoming, then Awaiting Feedback ([Home](/specs/mvp-home)) |
| Drafts written | Pitches and posts written in the Workshop in the dates | [Workshop](/specs/mvp-workshop) |
| Sent or published | Of those drafts, how many are waiting on a reply or logged in the Library | Awaiting Feedback, or [Log](/specs/mvp-log) |
| Added to their Signal Picture | Of those active, how many went up on at least one of the six signals, and on each | [Presence](/specs/mvp-presence) |
| How their career feels | The check-in's "How are you feeling about your career right now?" (Good, Indifferent, Bad), each person's first answer against their latest | Weekly check-in |

**Since launch, whatever the dates:** Joined and Set up. **Not tied to the dates:** How their career feels, and the weekly trend. Everything else follows the dates.

---

## 3. The page, top to bottom

1. **The header band** (3.1).
2. **The still-filling notice**, only below the minimum (5.3).
3. **The dates and Export**, at the right (section 4 and 7).
4. **The opening:** four stats (3.2).
5. **How their career feels** (3.3).
6. **Four cards:** Putting it into practice across the full width, then Staying with it, Showing up in the world and Getting started (3.4 to 3.7).
7. **Still to join**, with the cohort's code (3.8).
8. **The footer paragraph** (3.9).
9. **The assistant bar**, floating at the foot of the window (section 8).

### 3.1 The header band

A band across the page:

- **Eyebrow:** "Updated Mon, Sep 28, 2026": the Monday of the update shown.
- **The cohort's name**, the page's level-1 heading. Set at the display size; a name too long for one line steps down to the title size.
- **A line:** "38 people · Started Mon, Sep 14, 2026 · 2 weeks in". Before the program starts: "Starts *date*". With nobody yet: "No one yet"; one: "1 person".
- **When the update is late** (5.4), a warning line here.
- **In print only:** "Figures cover *the dates in words*." On screen the dates button says it.

### 3.2 The opening

Up to four stats in a row. Each has a short bar of its number against what it's out of, the number large ("38 of 50"), and its sentence under it. The bar and number repeat the sentence, so screen readers hear only the sentence. Numbers in the sentence are set in semibold.

1. "*Two weeks in*, **38 of the 50 leaders** you expected have joined and 33 have set their Positioning Statement."
   - The week count is spelled out to ten ("One week in", "Two weeks in"), then "After 12 weeks". In the first week: "In the first week".
2. "**26 were active** *last week*, and 13 added to their Signal Picture."
   - When Active has a direction (6.4), ", more than a week ago" or ", fewer than a week ago" follows the dates.
   - Active has no "of", so its bar is drawn against everyone who joined.
3. "They’ve sent **7 of the 21 pitches** they saved to Upcoming *last week*. The other 14 are still in Upcoming." The second sentence only when some are waiting.
4. Once How their career feels shows (3.3): "**16 of the 24 who answered** feel better about their career than when they started."

*Last week* is the dates in a sentence: "last week", "in the last 4 weeks", "since the program started".

The opening is hidden below the minimum (5.3).

### 3.3 How their career feels

A card of its own, under the opening.

- **Heading:** How their career feels. At the right: "24 of 33 answered" (answered, against those set up).
- **Bars**, one group per answer, Bad, Indifferent, Good: "At the start" beside "Now", with the counts. A screen reader hears "Bad: 9 at the start, 2 now".
- **Under them:** "Asked in the weekly check-in: “How are you feeling about your career right now?” Good, Indifferent or Bad. The same people when they started and at their latest check-in, whichever dates you choose."

**Rules:**

- It counts **the same people** at their first answer and their latest. "Answered" is how many have answered at least twice.
- "Better" is how many gave a better answer now than at the start.
- It **does not follow the dates.**
- **Hidden until 10 or more have answered twice.** Until then, the heading and, with a lock: "Shown once 10 or more have answered twice."

### 3.4 Putting it into practice (the hero)

Full width. Left: the heading, a sentence and the lead figure. Right: two figures as rows.

- **Sentence:** "They wrote 32 drafts in the Workshop *last week* and sent or published 11 of them."
- **Pitches sent**, large, in a ring: "33%", "7 of 21 pitches saved". Beside it a key: "**7** sent", "**14** still in Upcoming" (hidden from screen readers; the figure says it). Definition: "Of the pitches saved to Upcoming, how many were sent. Recent ones may not be due yet."
- **Drafts written:** "32", "Pitches and posts, *last week*". Definition: "Counts what they write in the Workshop, in the dates chosen."
- **Sent or published:** "34%", "11 of the 32 drafts written". Definition: "Drafts sent or published, waiting on a reply or logged in their Library."

### 3.5 Staying with it

- **Sentence:** the trend in words: "People active each week over 2 weeks: 21 in the first week, 26 at the most, 26 last week."
- **Active**, as a row: "79%", "26 of the 33 who set up". Definition: "Active means they signed in and did at least one thing in the dates chosen."
- **Checked in weekly**, as a row: "77%", "20 of 26 active". Definition: "Finished their weekly check-in in every week of the dates chosen."
- **Active each week**: the trend (3.5.1).

#### 3.5.1 The trend

Bars, one per Monday-to-Sunday week, from the week the program started to the last week the update covers. Heading "Active each week", with "Since the program started."

- **It doesn't follow the dates.** Every week shows, the same way.
- **Each bar fades** from its colour at the top to a pale one at its base. There are no numbers over the bars: hovering a week shows its figure.
- **A week below the minimum** is a gap, never a small number.
- **Under it:** "People who did at least one thing in each week, Monday to Sunday, since the program started, to the last week the update covers."
- **For screen readers:** the sentence above, and a table: Week of, Active.

### 3.6 Showing up in the world

- **Sentence:** "Participants whose Signal Picture went up, *last week*."
- **A ring:** "50%", "added to their Signal Picture", "13 of 26 active". Definition: "Of those active, how many added to at least one of the six signals in their Signal Picture."
- **By signal**, largest first, each "11 of 26": LinkedIn followers, Podcast interviews, Speaking opportunities, Articles, Events attended, Press mentions.
- **Held back:** any signal with fewer than 10 people is named in one line with the others held back ("Podcast interviews, speaking opportunities, articles, events attended and press mentions"), in the fixed order above, never by size, with a lock and "Fewer than 10". A screen reader also hears "held back so it can’t point to one person".
- **At the foot:** "From the Signal Picture each participant keeps: numbers they add themselves and wins they log. Someone up on two signals counts in both."

Below the minimum the card shows only its heading and, with a lock, "Hidden until 10 or more participants are active. This protects individual privacy."

### 3.7 Getting started

Since launch, whatever the dates.

**Above the minimum**, the joining chain:

- **Three steps side by side:** "50 expected, since launch"; "38 joined, 76% of those expected"; "33 set their Positioning Statement, 87% of those who joined".
- **One bar** split into three parts of the expected number: set up, joined but not set up, not joined yet. Its key: "33 set up", "5 joined, not set up", "12 not joined yet". The bar and key are hidden from screen readers; the steps say it.
- **Definitions:** "**Joined** · Accounts made with your cohort’s code." and "**Set up** · Counts once they set their Positioning Statement."

**Below the minimum:** the two figures. **Joined** in a ring, "38", "of 50 expected", always shown. **Set up** hidden (5.3).

### 3.8 Still to join

No card: the end of the page.

- **The line:** "12 of the leaders you expected haven’t joined, and 5 haven’t set their Positioning Statement."
  - When everyone expected has joined: "Everyone you expected has joined".
  - The set-up part is left out below the minimum and when everyone has set up.
- **Your cohort’s code**, beside it (3.8.1).

#### 3.8.1 The cohort's code

Heading **Your cohort’s code**, the code (for example EXEC-4821), and "Share this code with your cohort. Each person creates an account with a personal email. You will see how many joined, not who."

- **Copy code** copies it. The button reads "Copied" for a moment.
- **Make a new code** asks first: "Make a new code?" / "The old code stops working. Everyone who has already joined stays in the cohort." / **Make a new code** · **Cancel**. Then: "New code made. The old one no longer works."
- **Close to new joiners** asks first: "Close the cohort to new joiners?" / "The code stops working. Everyone who has already joined stays, and the figures carry on." / **Close cohort** (danger) · **Cancel**. Then the code is replaced by "Closed to new joiners. The code no longer works." It can't be undone from the dashboard.

### 3.9 The footer

One paragraph, with a shield:

"Totals for the whole cohort. *Northgate* never sees a participant, their Positioning Statement, drafts, pitches or Signal Picture. Figures show once 10 or more are active in the dates you choose, and update every Monday. {Arrows show a change since a week ago, only when at least 10 participants are behind it.} Sources: codes redeemed, and setup, sign-ins, weekly check-ins, the Workshop, Upcoming and each participant’s Signal Picture, recorded in ExecEngine. Prepared by ExecEngine."

- *Northgate* is the organization's name.
- The sentence in braces shows only when arrows can show (6.4).

### 3.10 Every figure

- **The number** is set in the figure face. Shares are a whole percentage, with "*n* of *m*" beside them.
- **The definition** sits under every figure, always visible, small, with a rule on its left. There is no info icon.
- **A direction**, when allowed (6.4), sits under the figure: an arrow and words, never a number. "More active than a week ago", "Fewer set up than a week ago".

---

## 4. Dates

Figures update **every Monday** and cover whole weeks, Monday to Sunday, up to the Sunday before. Every date choice is whole weeks.

**The default is Last week:** the last Monday-to-Sunday week the update covers.

### 4.1 The picker

A field showing the range's name and its dates ("Last week  Mon, Sep 21, 2026 – Sun, Sep 27, 2026"), with ‹ and › beside it. Pressing the field opens a panel:

- **Ranges:** Last week, Last 4 weeks, Last 12 weeks, then a rule and Since launch. A range applies at once and closes the panel. A range with no figures is shown but can't be chosen.
- **Two months of calendar**, weeks starting Monday. The first press picks the first week; the second picks the last. The band covers whole weeks and follows the pointer or keys while choosing. Weeks before the program started and after the last update can't be chosen.
- **Screen readers** hear "Choose the first week, or a range on the left.", then "From the week of *date*. Now choose the last week."
- **A cohort just set up**, with no figures yet, shows "The first figures arrive on *date*. Dates open then."

### 4.2 Stepping with the arrows

‹ and › step by whole weeks: by the range's own length. Nothing after the last update, and nothing wholly before the program started: the arrow is unavailable then.

---

## 5. Setting up and other states

### 5.1 No cohort yet: the setup

The page holds only **Set up your cohort**: "Give it a name, how many people you plan to invite, and when the program starts. You will get one code to share."

| Field | Hint | Missing |
| --- | --- | --- |
| Cohort name | What your participants will call it, e.g. Leadership Program 2027. | Give the cohort a name. |
| Expected size | How many people you plan to invite. Figures stay hidden until 10 or more are active. | Enter how many people you plan to invite. |
| Program starts | (a date) | Enter the date the program starts. |

**Create cohort** makes it. The page becomes **Your cohort is ready**: "Share the code through your own channels. Figures start to appear once 10 or more participants are active.", the code (3.8.1), and **See your dashboard**. Focus moves to the heading at each step. There is no end date: a cohort stops growing when its code is closed.

### 5.2 Before the first update

The dashboard shows, with the dates closed (4.1) and every figure but Joined hidden.

### 5.3 Below the minimum

While fewer than 10 participants are active in the dates chosen:

- **A notice** under the header, with a lock: "**Your cohort is still filling.** Until 10 or more participants are active, you see only how many joined. Every other figure stays hidden, so none can point to one person."
- **The opening is hidden.**
- **Every figure except Joined** shows **Hidden** with a lock and "Hidden until 10 or more participants are active. This protects individual privacy.", its definition still under it.
- **The trend and Showing up in the world** are hidden.
- **How their career feels** follows its own rule (3.3).

### 5.4 A late update

If this Monday's update hasn't arrived, the page shows the one before and says so in the header, with a warning icon: "**This week’s update is late.** The figures here are from the update of *date*. ExecEngine is looking into it, and changes since a week ago return with the next update." No directions show while it is late.

---

## 6. Privacy rules

These are the promise participants are given, in their Profile: what the organization sees is "Totals for the whole group, refreshed weekly", and it never sees "your name, email and role" or "your Positioning Statement, drafts, pitches and Signal Picture". The rules hold on the page, in the export and in the assistant.

1. **The minimum is 10.** Below 10 active in the dates chosen, only Joined shows (5.3).
2. **Signals below 10 are held back** and named together in a fixed order (3.6). A podcast or a press mention is public and could be searched for.
3. **Weeks below 10 are gaps** in the trend.
4. **Directions need 10 behind them.** A change since a week ago shows only:
   - for figures that count people: Joined, Set up, Active, Checked in weekly;
   - when the dates end with the latest week;
   - when both this week's and the week before's figures are above the minimum;
   - when at least 10 people are behind the change;
   - as a direction, never a count.
   Counts of pitches or drafts are never compared: one busy person could move them.
5. **How their career feels needs 10 who answered twice** (3.3).
6. **No rows per person**, in the CSV or anywhere.

---

## 7. Export

The **Export** menu, beside the dates, has two items.

- **PDF** prints the page. The dates, Export, the assistant bar and the code are left out. The dates are said in words in the header. The export holds the figures, never the means of joining.
- **CSV** downloads the figures as a spreadsheet, one row per figure. Columns: Figure, Value, Out of, Since a week ago, Covers, As of, What it counts, Note.
  - **Rows:** the seven figures in section 2, then "Added to their Signal Picture (any signal)", then one "Signal Picture: *signal*" row for each of the six.
  - **A hidden figure** stays hidden, with the reason in Note. A held-back signal reads "Fewer than 10".
  - **Covers** is "since the program started" for Joined and Set up, and the dates otherwise.

---

## 8. The assistant

A floating bar at the foot of the window: "**Your cohort** · Ask about your cohort". Pressing it opens a card over a soft scrim.

- **It opens on** "What would you like to know?", with three suggestions:
  - "What should I tell my leadership about what they’re sending?"
  - "Draft a two-line update for my CHRO"
  - "What can I do to get more people set up?"
- **Its rule**, stated in the card: "I answer from your cohort’s totals only, never about one person, and only once 10 or more are active."
- **It answers** from the cohort's totals for the dates chosen, in the page's own words.
- **A question about a person** ("who", "which participants", "names") gets: "I can’t tell you about any one person. That promise is why leaders use ExecEngine honestly." and then how many have joined.
- **Below the minimum** it says only how many joined: "I can say more once 10 or more are active, so no figure can point to one person."
- **New chat** clears the conversation. Escape, the scrim or the close button shut the card and return focus to the bar. While it is open, the page behind is inert.

---

## 9. States

| What | State | What shows |
| --- | --- | --- |
| Page | No cohort | Set up your cohort. |
| Page | Just set up | Your cohort is ready; the code; See your dashboard. |
| Page | Before the first update | Dates closed; only Joined. |
| Page | Below the minimum | Still filling notice; only Joined; the rest Hidden. |
| Page | Every figure | As section 3. |
| Page | Update late | The update before; the late line; no directions. |
| How their career feels | Under 10 answered twice | Locked line. |
| A signal | Under 10 | Held back, named with the others. |
| A week in the trend | Under 10 | A gap. |
| A figure | Direction | Arrow and words under it. |
| Code | Open / new code made / closed | As 3.8.1. |
| Assistant | Closed / open / answering | Bar; card with suggestions; the answer. |

---

## 10. Accessibility

- **Headings.** The cohort's name is level 1. Each card's heading, How their career feels included, is level 2. The code's heading is level 3.
- **Figures are text.** Rings, bars, the chain and the trend are hidden from screen readers, which hear the figure, a sentence or a table.
- **Nothing rests on colour.** Directions have an arrow and words. Hidden figures have a lock and words. The chain's three parts are named in the steps.
- **Keyboard.** Everything works with the keyboard alone. In the calendar, the arrow keys move a day or a week, Home and End go to the week's ends, Page Up and Page Down move a month, Enter picks and Escape closes. The code's confirmations take focus when they open and give it back when they close.
- **Focus** is visible on every control. When the setup changes screen, focus moves to the new heading.
- **Announcements.** Picking dates, copying the code, making a new code and closing the cohort are announced politely.
- **Contrast.** Text 4.5:1 and non-text 3:1, including the lightest bar parts against their track.
- **Motion.** The assistant card, the picker and the page's opening animation respect `prefers-reduced-motion`.

---

## 11. Data

**Reads**, for the admin's cohort:

- its name, expected size, start date, code, and whether the code is open
- the weekly update: for each week, the counts in section 2, and how many were active
- each participant's first and latest career answer, counted, never shown
- for each signal, how many active participants went up

**Writes:**

| What | When |
| --- | --- |
| A new cohort: name, expected size, start date; a code | Create cohort |
| A new code; the old one stops working | Make a new code |
| The code closed | Close cohort |

Nothing about any one participant is sent to this page. Totals and the minimum must be worked out on the server, not hidden in the browser.

---

## 12. Open questions

- **Login tells members "Your employer can’t see that you have an account".** The admin sees how many joined with the code, even below the minimum, and the header says "1 person" when there is one. Login's line, or the Joined rule, has to change.
- **Career answers: first and latest.** The check-in keeps only her latest career rating ("The latest replaces the last"). This card needs her first one too.
- **Disclosure.** Nothing on the check-in tells her that her career rating counts in her organization's totals. Carried over from the archived spec: the privacy policy (Eric) has to cover it, or the check-in should say so.
- **"Sent" against "submitted".** The member marks a pitch submitted; the admin sees "Pitches sent". One word for both. A pitch with no deadline never reaches Upcoming, so it is never counted.
- **Drafts written.** The Workshop's Rewrite makes a second Library draft (a Workshop open question), so one pitch can count twice.
- **What "Active" means.** "Did at least one thing": does opening Home count, or reading an insight?
- **The Signal Picture.** With no LinkedIn connection, every number is typed in by her. What counts as "went up": a new number, a logged win, or both? "Events attended" has no clear source in the member app.
- **The direction clause.** "26 were active last week, more than a week ago" reads wrongly. It should say "more than the week before".
- **When the update arrives.** What time on Monday, in whose time zone, and when it counts as late.
- **The organization's name.** The footer's "Northgate" is written into the words; production fills in the organization's own name.
- **Small counts above the minimum.** Pitch and draft counts are shown whatever their size, once 10 people are active ("7 of 21 pitches"). Confirm that's acceptable.

---

## Prototype versus production

| Prototype | Production |
| --- | --- |
| The cohort comes from the dock: No cohort yet, 6 participants, Pilot of 50 in week 2, or 1,000 at day 90. `?cohort=` picks one in the address. | The admin's own cohort. |
| Figures are worked out from the archived dashboard's sample cohorts, in proportion. The dates are autumn 2026, not the member MVP's December. | Figures come from the weekly update. |
| Career answers are a sample. | They come from participants' weekly check-ins. |
| The dock's Update late switch, or `?late=1`, shows the late state. | Shown when this Monday's update hasn't arrived. |
| The assistant answers its suggestions and refuses "who" questions. Anything else gets "In this prototype I answer the suggested questions." | It answers any question from the totals, under the same rules. |
| PDF uses the browser's print. CSV is built in the page. | The same, or a server-made file with the same content. |
| A new code or a closed cohort lasts until the dock's cohort changes. | Stored. |
