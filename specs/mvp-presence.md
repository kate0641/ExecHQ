# Presence & Signal Data — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home?tab=presence)). Presence & Signal Data is where she sees where she stands and tells ExecEngine who she is.

It has three parts:

1. **Your Positioning Statement**, across the top: her statement, her role today and the role she's headed for.
2. **Where you stand:** her Signal Picture (six numbers she keeps up to date, from where she started to now), one next move, and her past weeks.
3. **Who you are:** her goals, strengths, leadership impact and obstacles, with a way to have ExecEngine fill them in from her resume and LinkedIn screenshots.

Everything here can be edited. What she says here steers what ExecEngine picks and writes for her.

The Positioning Statement is first set in [Onboarding](/specs/mvp-onboarding). Wins, the check-in and Week in Review are in [Home](/specs/mvp-home), [Weekly check-in](/specs/mvp-check-in) and [Week in Review](/specs/mvp-week-in-review). The green bar, the mic and the frame are in [Shared behaviour and navigation](/specs/mvp-shared). Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:**

- The rail or the menu: **Presence & Signal Data**, "Where you stand". The address is `?tab=presence`.
- Home's **Add my numbers** (the Signal Picture card).
- Home's **Add the win**, from the card or the note. The win is added first, then she lands here.
- Home's **See it**, on a win that has been added.
- Onboarding's edit mode, which comes back here when she saves (see Onboarding).
- The check-in's closing line names Presence & Signal Data as the place to add what she skipped.

**Out:**

| From | To |
| --- | --- |
| A next move's button (Write a LinkedIn post, Pitch a podcast, Pitch a talk, Write a post, Pitch the trade press) | The Workshop, set on that kind, with the way back to Presence |
| A next move's button for events (Find an AdTech event) | Insights & Opportunities, on its Attend filter (`&show=attend`) |
| See your week (Your past weeks) | Week in Review, over the page |
| Start my check-in (Your past weeks) | The check-in, over the page |
| A file, or a box's "From your resume" tag | The Library, Yours, with that file open |

---

## 2. Layout by size

### Phone and tablet

One column:

1. **Presence & Signal Data** (the page's level-one heading)
2. Your Positioning Statement
3. Where you stand: Your Signal Picture, then Your past weeks
4. Who you are: the fill-in box, then Goals, Core Strengths, Leadership Impact and Biggest Obstacles

### Desktop

Presence sits to the right of the rail.

- **Across the top:** the heading, then Your Positioning Statement across the full width.
- **Under it, two columns:**
  - **Where you stand**, the wide one
  - **Who you are**, the narrow one

---

## 3. Your Positioning Statement

A dark card across the top:

- **Label:** "Your Positioning Statement", with **Edit** at the top right.
- **Her statement**, in large serif. For example: "I want to move from running campaigns to leading a team."
- **Her road:** "Today" and her role today on the left, an arrow, and "Where you’re headed" with the role she's aiming for on the right.
  - **No role today:** "Add your role today".
  - **No aspired role:** "Add the role you’re aiming for, so ExecEngine knows what to work toward."
  - **On Day 1 only**, if ExecEngine suggested the role from her role today: "Suggested from your role today. Edit it if it’s not right."

### Edit

Edit opens a modal titled **Your Positioning Statement**: "Where you are now, and the role you’re working toward."

| Field | Notes |
| --- | --- |
| Your role today | One line. It is the same job title Profile shows: changing it here changes it there. |
| Where you’re headed | One line. |
| What the role means to you | A few lines. |
| In a sentence, what you want | Her statement, a few lines, with the mic. Required. |

- **Save:** held while the statement is empty. Saving updates the card.
- **Cancel**, the × or Escape: closes without saving.
- **Focus:** goes to the first field on opening, and back to Edit on closing.

If ExecEngine suggested the aspired role and she saves without changing it, it stays a suggestion and keeps following her role today.

---

## 4. Where you stand

### 4.1 Your Signal Picture

A dark card headed **Your Signal Picture**, with "Since *the day she started*" above it, for example "Since Thu, Dec 3, 2026".

It is a table of six signals, each with an icon, its **Start** number and its **Now** number:

| Signal | Icon | Its next move | Button | Goes to |
| --- | --- | --- | --- | --- |
| LinkedIn followers | LinkedIn | Post more on LinkedIn | Write a LinkedIn post | Workshop, post |
| Podcast interviews | Mic | Get onto a podcast or two | Pitch a podcast | Workshop, a show |
| Speaking opportunities | People | Take more speaking slots | Pitch a talk | Workshop, a stage |
| Articles | Pencil | Publish more of your own writing | Write a post | Workshop, post |
| Events attended | Calendar | Attend more events in your field | Find an event | Insights, on Attend |
| Press mentions | Document | Get quoted in the trade press | Pitch the trade press | Workshop, press |

**Nothing added yet.** All six show 0 at Start and Now, so she sees what ExecEngine tracks. Under them:

- "Everything starts at zero. Add where you stand today, a rough number is fine, and ExecEngine tracks how each one grows and tells you where your effort counts most."
- **Start me at zero:** sets every signal without a number to 0, so she can begin without looking anything up. It is announced: "Started at zero. Update your numbers whenever something moves."
- **+ Add your numbers:** opens the form (4.2).

**Some added.**

- A signal without a number shows "Not added" under Now, and "–" under Start.
- A line asks for the missing ones: "Add your *Podcast interviews and Press mentions* too, so ExecEngine sees the whole picture."
- **Update your numbers** opens the form.

### 4.2 Update your numbers

The form opens inside the card, in place of the table: "Your numbers as of today, counting everything so far."

- **The fields.** One number field per signal, filled with her current numbers. Focus goes to the first.
- **Save:**
  - Each number she changed becomes Now.
  - A signal's **first** number is also its Start.
  - After that, Start changes only if she corrects it: under the fields, **Correct where you started** shows one more field per signal that has a Start ("*signal*, at the start"), filled with it, under "Where you started. Change one only if it was wrong." Focus goes to the first. A changed one becomes the new Start when she saves.
- **Cancel:** closes without saving.
- **Focus** returns to Update your numbers either way.

**After saving**, a polite announcement says "Your signals are updated." If any number went up, it adds what went up.

**What went up** shows on a strip under the title:

- "Good work." then, for example, "LinkedIn followers went up by 40, to 1,280."
- Several gains are joined with "and": "LinkedIn followers went up by 40 and Articles went up by 1."
- It has an ×, named "Dismiss: …", that closes it.

### 4.3 A win to add

When she has a win her numbers don't show yet, a strip shows under the title instead.

- **Kicker:** "Nice one!" Label: "To add to your signals".
- **The win.**
  - For a pitch: "You said *the pitch* landed *when*. Add it to *signal*?"
  - For a post: "You published *the post* *when*. Add it to Articles?"
- **Add it:** adds one to that signal (Now goes up by 1; a signal with no number starts at 0 and goes to 1), shows what went up, and brings the green bar "Win added to your Signal Picture".
- **Not now** ("Not now: don’t add it to *signal*"), or the ×: sets it aside.

Either way that win doesn't come back. Focus returns to Update your numbers. One win shows at a time, newest first.

The same win is offered on Home as "A win to add". Adding it in one place adds it in both. A pitch she logs as "Yes, it landed" is one of these wins, newest first.

### 4.4 A next move

At the foot of the card, once any number is in:

- **Label:** "A next move".
- **Title:** the signal that most needs her, as an action. For example: "Get onto a podcast or two".
- **Why:**
  - It ties itself to her first goal: "It moves your goal: “Lead a team of my own within the next year”."
  - With no goals, it uses where she's headed: "It moves you toward where you’re going: “VP of Marketing”."
  - When that signal hasn't moved, it adds "*Podcast interviews* hasn’t moved since you started."
- **Its button**, from the table in 4.1.

**How the signal is chosen:**

1. First, one that hasn't moved since she started.
2. Then the one that grew least, as a share of where it started.
3. Ties go to a signal her goal points at.

A signal without a number is asked for in the missing line, never suggested.

With numbers in but nothing to suggest: "Add a few of your numbers and ExecEngine will say where your effort counts most."

### 4.5 Your past weeks

Under the Signal Picture: "Each week in review, and any check-in you haven’t had yet. They stay here."

Weeks are listed newest first. Each has its name and dates ("Week 2", "Wed 9 – Tue 15 Dec") and up to two items:

- **Its week in review**, once it is out: title, one-line summary, and **See your week** ("See your week in review, week 2").
- **Its check-in, if she hasn't had it** and its day has passed: "Your weekly check-in" ("Your first weekly check-in" for week 1), "Not had yet. It still counts, and it shapes your Next Moves.", and **Start my check-in**.

A week with neither is left out. With no weeks to show, the whole section is left out.

---

## 5. Who you are

### 5.1 Let ExecEngine fill these in

A box at the top of the column. It has four states:

| State | Heading | Shows |
| --- | --- | --- |
| No files | Let ExecEngine fill these in | "Share a screenshot of your LinkedIn profile, your resume or a recent review, and ExecEngine fills in your core strengths and leadership impact. You can edit anything after." **Add a screenshot or file**. |
| Reading | Your resume and screenshots | "Reading *your resume and 2 screenshots*…" |
| Filled | Filled in for you | "From *your resume and 2 screenshots*, kept in your Content Library. Check your core strengths and leadership impact below, and edit anything that’s off." Her files, each a link to the Library. **Update**. |
| Updating | Update your files | "Take out any that are out of date and add new ones. When you save, ExecEngine fills in your strengths and impact again from what’s here." Her files, each with × ("Remove *name*"). **Add another**, **Save**, **Cancel**. |

- **Adding her first file** keeps it in her Library and reads it. Core Strengths and Leadership Impact are filled in, and each is tagged "From your file", "From your screenshot" or "From your files".
- **Saving an update** with any change reads all her files again and refills both.
- **Saving with no files left** keeps what was filled in, for her to edit: "No files left. Save, and your strengths and impact stay as they are for you to edit."
- **Cancel** puts the list back as it was.

What she shared is named in a few words: one file by its name, otherwise "your resume and 2 screenshots", "3 files" and so on.

### 5.2 The boxes

| Box | Shows | Line under heading |
| --- | --- | --- |
| Goals | A bulleted list | none |
| Success in 12 Months | A bulleted list | none |
| Core Strengths | Chips | "Your pitches lead with these." |
| Leadership Impact | Proof points (below) | none |
| Biggest Obstacles | A bulleted list | none |

Each box has **Edit** at the top right, named "Edit *box*".

**Leadership Impact** shows each result as a proof point when ExecEngine recognises it:

- the figure large, for example "+40%"
- what it was: "Qualified pipeline in a year, by moving spend to the channels that worked"
- "**Proves** Turning results around", when that strength is still in her Core Strengths

Any other result shows as she wrote it.

**Where it came from.** While Leadership Impact still comes from her resume, it carries a "From your resume" tag, a link to the resume in her Library. Editing the box makes it hers and removes the tag. The same goes for a "From your files" tag on either box.

**An empty box** is dashed. In place of Edit it shows what filling it in does, an example, and an Add button:

| Box | Why | Example | Button |
| --- | --- | --- | --- |
| Goals | Tell ExecEngine what you want from the next year or two. It picks insights and opportunities that move you toward it. | Be known outside the company for how campaigns are measured. | Add your goals |
| Core Strengths | Name what you’re best at. ExecEngine leads your pitches and posts with it, so it becomes what people know you for. | Turning results around. | Add your strengths |
| Leadership Impact | Add results you’ve led, with numbers where you have them. ExecEngine quotes them as the proof in every pitch, proposal and post it drafts for you. | Grew qualified pipeline 40% in a year. | Add your impact |
| Success in 12 Months | Say where you want to be a year from now. ExecEngine measures your moves against it. | Promoted to VP, with two conference talks. | Add what success looks like |
| Biggest Obstacles | Say what’s in your way right now, so ExecEngine aims your moves at it first. | Few people outside my team know what I’ve delivered. | Add your obstacles |

**One set of answers.** Goals, Success in 12 Months, Leadership Impact and Biggest Obstacles are the answers her weekly check-in goes back over (Core growth goals, Success in 12 months, Leadership impact, Biggest career obstacle). What she changes here, the next check-in reads; what she changes in a check-in, these boxes show.

**Edit or Add** opens a modal titled with the box's name, with its "why" as the lead.

- **The field.** One box, labelled with the box's name, hinted "One per line", with the list one item per line.
- **Save:** blank lines are dropped. An empty list leaves the box empty.
- **Cancel**, the × or Escape: closes without saving.
- **Focus** goes back to the box's Edit or Add.

---

## 6. States

| What | State | What shows |
| --- | --- | --- |
| Statement | No role today / no aspired role | Their prompts. |
| Statement | Suggested aspired role, Day 1 | "Suggested from your role today…" |
| Signal Picture | Nothing added | All 0; Start me at zero, Add your numbers. |
| Signal Picture | Some added | "Not added" for the rest; the missing line. |
| Signal Picture | Updating | The form in place of the table. |
| Signal Picture | Just saved a gain | "Good work." strip. |
| Signal Picture | A win waiting | "Nice one!" strip, Add it, Not now. |
| Next move | Numbers in | Title, why, button. |
| Past weeks | None | Section left out. |
| Fill-in box | No files / Reading / Filled / Updating | As 5.1. |
| A box | Empty | Dashed, why, example, Add. |
| A box | From resume or files | Its tag, linking to the Library. |

---

## 7. Accessibility

- **Headings.** **Presence & Signal Data** is the page's heading on the phone and tablet. Where you stand and Who you are are below it, and each box's heading below those. On desktop the logo is level one, so all of these move down a level (see [Shared behaviour](/specs/mvp-shared)).
- **The Signal Picture** is a table, with Start and Now as column headers. Each number carries its column's name for screen readers.
- **Announcements.** Saving numbers, Start me at zero and adding a win are announced politely.
- **Modals.** The edit modals are modal dialogs named by what they edit. Tab stays inside, Escape closes, and focus returns to Edit or Add.
- **Named buttons.** Every Edit names its box. Not now names its signal. The tags that link to the Library say "(opens in your Content Library)".

---

## 8. Data

**Reads:**

- her Positioning Statement, role today and aspired role
- her four lists
- her files
- her signals' Start and Now
- wins waiting to be added
- her past weeks and which check-ins she has had

**Writes:**

| What | When |
| --- | --- |
| Statement, aspired role, what it means to her | Save in the statement's modal |
| Role today | The same save. Shared with Profile. |
| Goals, Core Strengths, Leadership Impact, Biggest Obstacles | Save in their modals, or filled in from her files |
| Her files | Add a file, or Save in Update. Kept in her Library as Yours. |
| Each signal's Now, and its Start the first time | Save in Update your numbers, Start me at zero, Add it |
| A win added or set aside | Add it, Not now |

---

## 9. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **One set of answers.** Her check-in answers and these boxes are the same answers, and a Success in 12 months box joins them.
- **Wins.** A pitch she logs as "Yes, it landed" becomes a win to add here and on Home.
- **Start numbers** can be corrected: Edit on Start, as on any number.
- **Events attended** grows from an event she logs (one she went to), or a number she types.
- **Files.** Everything she adds is read.
- **The empty Obstacles box** says "… so ExecEngine aims your moves at it first".
- **Desktop at narrow widths.** Below 1024px wide, the tablet layout. See [Shared behaviour](/specs/mvp-shared).
- **Updating her signals** is one quick step in the weekly check-in (see [Weekly check-in](/specs/mvp-check-in)), and comes up whenever a win does, as the strip here and the win note on Home.

---

## Prototype versus production

- **Before onboarding is finished in this browser**, Presence shows a sample member (Maya). Her edits hold only while the page is open.
- **Day 1** shows the four boxes empty, except Leadership Impact from her resume, and the Signal Picture at zero. From Day 3 the boxes are filled.
- **Reading files** takes 1.6 seconds and always fills in the sample's strengths and impact. Production reads what she shared.
- **The win on Day 20** is a sample: the podcast spot Home says is confirmed.
- **Everything is kept in this browser only.** Production keeps it on her account.
