# Workshop — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home?tab=workshop)). The Workshop is where she makes something with ExecEngine: a LinkedIn post, a pitch to a stage or a show, or a pitch to the press.

She answers four steps, one at a time:

1. What it's for.
2. What it's about.
3. What she wants to say.
4. Its tone and audience.

Then ExecEngine writes a draft in her voice. She can revise it, copy it or share it. Every draft is saved to her Library as it is written.

The Library, Home and Insights are in [Library](/specs/mvp-library), [Home](/specs/mvp-home) and [Insights](/specs/mvp-insights). The mic, the green success bar and the frame are in [Shared behaviour and navigation](/specs/mvp-shared). Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In.** The address is `?tab=workshop`, plus what it is for.

| From | Opens | Address |
| --- | --- | --- |
| The rail or the menu: **Workshop**, "Write pitches and posts" | Empty, at step 1 | `?tab=workshop` |
| A pitch button on an opportunity, on Home or Insights (Draft my proposal, Draft my guest pitch, Draft my pitch) | Set up for that opportunity, at step 3 (2.1) | `&opp=<id>&from=home` or `insights` |
| Write the post (Insights), Write it in the Workshop (Week in Review) | Set on a post, at step 1 | `&target=LinkedIn post` |
| Finish your pitch (Home's deadline card) | Set up for that opportunity, with the draft she kept for it open as Your draft (on the phone and tablet, over the page). With no draft kept, set up for the opportunity at step 3. | `&opp=<id>&draft=<id>&from=home` |

The desktop's Insights cards send a pitch through `&target=<where>&from=<id>`. It opens set on that kind, at step 1, without the listing.

**Back.** When another page sent her here, a link above the heading goes back to it. For example: "‹ Back to Home" or "‹ Back to Insights & Opportunities".

**Out.**

- The Library, through the green bar's **Open your drafts**.
- Anywhere through the rail or the menu. Leaving doesn't lose the draft, which is already in her Library. The steps she filled in are lost.

---

## 2. Layout by size

### Phone and tablet

One column, top to bottom:

1. the back link, if there is one
2. **Workshop**, and "What do you want to build today? ExecEngine will help you shape it in your own voice."
3. the four steps, in a card
4. once a draft is written, **Your draft**: a card with its kind, its title, who it's for, and **Open**

The draft opens over the whole screen (3.6).

### Desktop

Two columns under the heading:

- **Left:** the four steps.
- **Right:** a pane headed **Your draft**.
  - **Before the draft is written:** a ring that fills as the steps are answered ("*n* of 4 steps answered"), with "It fills as you answer. Your draft appears here." Once all four are answered it says "Ready to write."
  - **While writing:** "Writing your draft…" with a live dot.
  - **Once written:** the draft itself, with revise, Copy and Share, as in 3.6. The pane's heading becomes "Your draft" or "Your draft · Version *n*".

---

## 3. Elements and behaviour

### 3.1 The steps

Each step has a label ("Step 1"), a heading, and is in one of three states:

- **Open:** its fields, and its button at the foot. Steps 1 to 3 have **Continue →**. Step 4 has **Write my draft ✦**.
- **Done:** folded to one line saying what she chose, with **Change**. Change is named "Change: *step*", and pressing it reopens that step.
- **Ahead:** only its heading, greyed.

One step is open at a time.

**Continue** checks the step:

- **Not complete:** its message shows under it, and it stays open.
- **Complete:** it folds, and the first step still to do opens. The page scrolls to it and focus moves to its heading.

The messages:

| Step | Message |
| --- | --- |
| 1 | Choose where it’s going. |
| 2 | Say what it’s about, in a few words. |
| 3 | Say what you want to say, in as many words as you like. |
| 4 | Choose a tone and an audience. |

### 3.2 Step 1, What’s it for?

**Where it's going:** three choices, equal width, each with a line under it.

- **Post:** A LinkedIn post to your network
- **Pitch:** A talk, a panel or a podcast
- **Press:** A journalist or outlet

**What kind?** appears once one is chosen, with the first kind picked:

| For | Kinds |
| --- | --- |
| Post | Short post · Story · Lessons list · Question to my network |
| Pitch | Talk abstract · Panel pitch · Guest pitch · Episode idea |
| Press | Expert comment · Op-ed pitch · Data story |

A pitch's kind decides whether it's for a stage or a show:

- **A stage:** Talk abstract, Panel pitch
- **A show:** Guest pitch, Episode idea

Folded, it reads: "Pitch · Talk abstract".

### 3.3 Step 2, What’s it about?

- **Theme:** "In a few words". Placeholder: "e.g. Growing a team from within". Required.
- **Source or inspiration (optional):** "Paste the call for pitches, a link, or a post you’re answering." Three lines.

Folded, it reads: the theme, then "· with a source" if there is one.

### 3.4 Step 3, What do you want to say?

One large box, six lines, with the mic. Its hint and placeholder depend on step 1:

- **Post:** "Your take, in your own words, as much or as little as you like"
- **Pitch:** "The idea you’d bring to the stage or the show, and the story or results behind it. Notes are fine."
- **Press:** "Your expert view, and what you’ve seen that backs it up. Notes are fine."

Folded, it reads: the first 90 characters, then "…".

### 3.5 Step 4, Shape it

- **Tone:** Plain · Confident · Bold · Warm · Personal · Other. "Choose one" until she picks.
- **Target audience:** Marketing leaders · AdTech peers · Senior executives · Event and show hosts · Journalists · People early in their careers · Other.
- **Other** opens a box for her own words:
  - Tone: "What tone?" ("e.g. Dry and a little funny")
  - Audience: "Who’s it for?" ("e.g. Heads of analytics")

Folded, it reads: "Confident · Marketing leaders".

**Write my draft:**

1. Checks all four steps.
2. While it writes, the button reads "Writing your draft…" and can't be pressed.
3. When the draft is ready:
   - all the steps fold
   - the draft is saved to her Library
   - the green bar says "Saved to your drafts", with **Open your drafts**
   - on the phone and tablet, the draft opens over the page; on the desktop, it fills the pane

Once a draft exists, the button reads **Rewrite from these**. Pressing it writes a new draft from the steps as they are now.

### 3.6 The draft

At the top:

- **The bar** (phone and tablet): "Your draft", "Your draft · Version 2", and so on, with × ("Close the draft").
- **Its kind**, as a badge: Post, Pitch or Press.
- **Its title**, then "For *opportunity*" when it came from one.
- **What changed**, after a revision: "Changed: shorter, add a number". A note she typed shows as "Rewritten from your note: “…”".
- **The draft**, in paragraphs.

**What should change?** Under the draft:

- **Quick changes**, as chips she can pick several of: Shorter · More personal · Add a number · Stronger close.
- **Anything else to change?** A box with the mic. Placeholder: "e.g. Lead with the dashboard story". It grows as she types.
- **Revise the draft:** held until she picks a chip or types a note.
  - It rewrites the draft from the chips and the note together, and adds one to the version. The note can ask for anything: say what to lead with, change the tone, cut a section.
  - The Library keeps the latest version, with the earlier ones under it ([Library](/specs/mvp-library), Versions).
  - The chips and the box clear.

**At the foot:**

- **Copy:** copies the title and the draft as text. "Copied to your clipboard." shows for 4 seconds.
- **Share:** opens the device's share menu where there is one (the phone's), so she can send it to LinkedIn, a message or an email. Elsewhere it copies instead: "Copied. Paste it wherever you’re sharing it."

**Closing (phone and tablet).** The ×, Escape or a tap outside closes the draft. Focus returns to **Open**, and the Your draft card stays under the steps.

---

## 4. Set up from an opportunity

When she comes from an opportunity's pitch button:

**A line at the top of the steps:** "Pitching **The AdTech Measurement Forum**", then its deadline (for example "Talk proposals close Fri 15 January 2027"), then **Start fresh**.

**Steps 1 and 2 are filled in from the listing:**

- **Step 1:** what it is, and its kind. For example: Pitch · Talk abstract.
- **Step 2:**
  - **Theme:** what the call is about. For example: "How campaigns are really measured".
  - **Source:** the listing (its name, description, deadline and site). The hint reads "From the listing. Paste the call for pitches…".
- **Step 4's audience:** who it's for. For example: AdTech peers.

**She starts at step 3.** Steps 1 and 2 show as done and can be changed.

**Start fresh:**

- **Clears:** everything: where it's going, kind, theme, source, what she wrote in step 3, the tone and the audience.
- **Then:** reopens step 1. The "Pitching…" line stays.

**The draft names it:** "For The AdTech Measurement Forum". In the Library it is kept with the opportunity, where she can mark it submitted.

**Upcoming.** Writing the draft puts an opportunity with a deadline in Upcoming, marked as started, on the phone and the desktop alike. Its Pitch button on Insights then reads **Continue my draft**, and opens the draft she wrote.

**Picking up a draft.** From the Library's **Continue in Workshop**, Home's **Finish your pitch**, or **Continue my draft**, the Workshop opens with her draft, ready to revise. Its version number carries on from the Library's.

**Leaving part way.** The steps she has filled in are kept, by where she started (an opportunity, or a new piece), and are there when she comes back the same way. Writing the draft or **Start fresh** clears them.

---

## 5. States

| What | State | What shows |
| --- | --- | --- |
| Page | Empty | Step 1 open; steps 2–4 ahead. |
| Page | From an opportunity | Pitching line; steps 1–2 done; step 3 open. |
| A step | Open / Done / Ahead | As 3.1. |
| A step | Not complete, Continue pressed | Its message. |
| Step 4 | Writing | "Writing your draft…", held. |
| Desktop pane | Waiting | Ring and "It fills as you answer…" |
| Desktop pane | All answered | Ring full; "Ready to write." |
| Desktop pane | Writing | "Writing your draft…" |
| Draft | Version 1 | "Your draft". |
| Draft | Revised | "Your draft · Version *n*"; Changed line. |
| Revise | Nothing picked | Revise the draft held. |
| Copy or Share | Pressed | Its message for 4 seconds. |
| Phone | Draft closed | Your draft card with Open. |

---

## 6. Accessibility

- **Headings.** **Workshop** is the page's heading. The steps' box has a hidden heading, "Make something". Each step's heading takes focus when it opens.
- **Choices.**
  - Where it's going, and What kind, are single-choice groups with labels.
  - The quick changes are a multi-choice group labelled "What should change?".
- **Fields.** Every field has a visible label, except step 3, whose label is hidden because the step's heading names it. The mic is labelled "Speak your answer" and "Stop listening".
- **Named buttons.** Change, Open, Copy and Share name what they act on. For example: "Change: What’s it about?", "Copy your draft: *title*".
- **The draft over the page** (phone and tablet) is a modal dialog named "Your draft". Tab stays inside, and focus returns to Open on close.
- **The desktop ring** has a name, for example "3 of 4 steps answered".

---

## 7. Data

**Reads:**

- the opportunity, when she came from one: its name, kind, deadline, listing, and what it is about
- her Positioning Statement and what she has told ExecEngine, for the draft's voice (production)

**Writes:**

- **A draft, saved to her Library** when written: its kind, title, paragraphs, and the opportunity if any.
- **A revision** replaces it with the latest version; the one before goes under it, with what made it and the day.
- **The steps she has filled in**, as she goes, by where she started; cleared once the draft is written.
- **Upcoming:** an opportunity with a deadline, marked as started, once its draft is written.
- **Rewrite from these** saves a new draft beside the first.

The steps she filled in aren't kept. Leaving the Workshop clears them.

---

## 8. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **Rewrite keeps both drafts.** The Admin Dashboard counts drafts started.
- **Older versions.** She can go back to an earlier version, shown under the draft in the Library.
- **From a pick, on both sizes**, the Workshop opens at step 3 with the listing filled in, and drafting puts the pitch in Upcoming.
- **Leaving part way.** The steps she filled in are kept.
- **Start fresh** clears everything, the tone too.

**Still open:**

- **How the draft is written.** In production ExecEngine writes from her steps, her Positioning Statement and what she has told it. What does it draw on, how long does it take, and what happens if it fails?
- **What it posts.** Share hands the text to the device. ExecEngine never posts to LinkedIn for her in V1, as there are no connections.

---

## Prototype versus production

- **The draft is written in** from a few sample themes: measurement, where AdTech is heading, leading through change, building a team, and a turnaround. Her theme picks the nearest by its words. It takes 1.2 seconds. Production writes it fresh with ExecEngine.
- **The quick changes** shorten, add a sample line or swap the close. A typed note is read only for those same four, and for what to lead with ("Lead with the dashboard story" moves the paragraph that mentions it to the top). Anything else it shows back as "Noted: “…”" with what a note can ask for here. Production rewrites from the whole note.
- **What the listing says** (theme, kind, audience) is written in for each sample opportunity. Production reads the listing.
- **Drafts are kept in this browser only.** Picking a day on the day bar resets them. Production keeps them on her account.
