# Content Library — interaction spec

ExecEngine MVP, written 8 December 2026 from the built prototype ([open it](/execengine-mvp/home?tab=library)). The Content Library keeps everything she has made, sent, saved or added, in one list, newest first.

It holds five kinds of thing:

1. **Drafts:** what she wrote in the Workshop.
2. **Awaiting Feedback:** what she sent, posted or went to and hasn't logged yet.
3. **Logged:** the same, once she has logged how it went.
4. **Saved:** picks she saved from Insights or Home.
5. **Yours:** files and links she added herself, and the resume and screenshots she shared in onboarding or on Presence.

She can search, filter by kind, open anything in full, and act on it: copy it, log it, pitch it, write it, or remove it.

The phone shows a list that opens each thing over the page. The desktop shows the list beside a reading pane.

Drafts, logs and saves come from the [Workshop](/specs/mvp-workshop), [Log what happened](/specs/mvp-log), [Insights](/specs/mvp-insights) and [Home](/specs/mvp-home). The green bar and the frame are in [Shared behaviour and navigation](/specs/mvp-shared). Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In.** The address is `?tab=library`.

| From | Opens on |
| --- | --- |
| The rail or the menu: **Content Library**, "Everything you’ve made" | All |
| Home, Awaiting Feedback: **View all** | Awaiting Feedback (`&show=awaiting`) |
| Home, a logged item: **Logged in your Library** | Logged (`&show=logged`) |
| The green bar after a draft: **Open your drafts** | Drafts (`&show=drafts`) |
| The green bar after a save: **Open your library** | Saved (`&show=saved`) |
| Presence: a file, or a box's "From your resume" tag | Yours, with that file open (`&show=own&open=<id>`) |

`&show=` takes `drafts`, `awaiting`, `logged`, `saved` or `own`. `&open=` takes the id of one thing.

**Out:**

- **Make something new:** the Workshop, with the way back to the Library.
- **Pitch this** on a saved opportunity: the Workshop, set up for it.
- **Write it** on a saved post idea: the Workshop, set on a post.
- **Visit site** on a saved event: its site, in a new tab.
- **Go to your Positioning Statement** on an onboarding file: Presence.

---

## 2. Layout by size

### Phone and tablet

One column:

1. **Content Library** (the page's level-one heading), and "*n* things you’ve written, sent, saved or added."
2. **+ Make something new** (primary) and **Add your own** (secondary).
3. **The search box:** "Search your library".
4. **The filters**, as tabs.
5. **The list.** Each row has an icon, a small line saying what it is, its title (a button), a line from it, and a chevron. A row awaiting feedback also has **Log what happened**.

Tapping a title opens it over the whole screen (4.1).

### Desktop

The Library sits to the right of the rail.

- **The head:** the heading, then Make something new and Add your own.
- **Below, two columns:**
  - **The list** on the left, with the search box and the filters. Each row is a button showing its small line, its title and a line from it. A row awaiting feedback carries an "Awaiting Feedback" badge. The chosen row is marked.
  - **The reading pane** on the right: the chosen thing in full, with its actions at the foot (4.1).
- **What's chosen at first:** the first row shown. With `&open=`, that thing.
- **Choosing a row** moves focus to the pane's heading.

---

## 3. Elements and behaviour

### 3.1 The filters

Six tabs, labelled "Show", each with its count:

| Tab | Holds |
| --- | --- |
| All | Everything |
| Drafts | Drafts she kept, not yet sent |
| Awaiting Feedback | Sent, posted or went, not logged |
| Logged | Sent, posted or went, and logged |
| Saved | Picks saved from Insights or Home |
| Yours | Her files and links, and her onboarding files |

Every tab always shows, even at 0, so she sees where things will go. They behave as tabs, and the arrow keys move between them.

### 3.2 Search

- **What it matches:** every word in the item, as she types, ignoring case: the title, the line from it and the small line, and also a draft's full text, a file's or link's tags, note and address, a saved pick's details, and what she logged.
- **Where:** within the chosen tab.
- **No matches:** "Nothing matches “*her words*”."
- **On desktop**, a polite line says "*n* matches" while she searches.

### 3.3 The order

Newest first:

1. what she drafted, sent, posted or went to, by the day it happened
2. then what she saved, latest save first
3. then what she added herself, latest first
4. her onboarding files last

**One thing, one row:**

- **A draft she sent** shows once. It leaves Drafts and goes with what she sent, into Awaiting Feedback and then Logged, with the draft kept inside it.
- **An event she saved and then went to** shows once, as what she went to.

### 3.4 Each kind of row

| Kind | Icon | Small line | Line from it |
| --- | --- | --- | --- |
| Draft | LinkedIn, mic or document, by where it was going | "Draft · Post", "Draft · Pitch · kept Tue 8 Dec" | Its first paragraph |
| Awaiting Feedback | Send (pitch), LinkedIn (post), people (event) | "Pitch · sent Mon 7 Dec" | "Awaiting feedback" |
| Logged | As above | As above | Her first answer, or "Logged, with every question skipped." |
| Saved read | Book | "Read · *publisher*" | Why it was picked |
| Saved opportunity | Send | "Opportunity · *kind*" | Why it fits |
| Saved post idea | LinkedIn | "Post idea" | Why |
| Saved event | Calendar | "Event · *where*" | Why |
| Her file or link | Attach or link | "File · Yours", "Link · Yours" | Her note, else her tags, else the file name or link |
| Onboarding file | Document (PDF) or image | "File · Your resume and LinkedIn" | "ExecEngine reads it for your record." |

### 3.5 Empty

- **Nothing in the Library at all:** "Nothing here yet. What you write in the Workshop, send, save from Insights or add yourself lands here." The search and filters are left out.
- **A tab with nothing in it:** "Nothing here matches."

---

## 4. One thing in full

### 4.1 Opening it

**Phone and tablet:** over the whole screen.

- **At the top:** a bar with its small line and × ("Close").
- **Then:** a large icon, its title (level two), and what it holds (4.2).
- **At the foot:** its actions. **Remove from Library** is a text link at the left; the rest are buttons at the right.
- **Closing:** the ×, Escape or a tap outside.

**Desktop:** in the reading pane, with the same parts. The title is level three, under the page's level-two heading.

### 4.2 What each holds

| Kind | Shows | Actions |
| --- | --- | --- |
| Draft | Its paragraphs. A draft written for an opportunity adds "Sent it?" with **Mark as submitted**. A draft revised at least once adds **Versions** under it. | Remove from Library · **Continue in Workshop** · **Copy text** |
| Awaiting Feedback | "Awaiting feedback. Log how it went, and it’s kept here with it." Then **Your draft** (title and paragraphs), when she wrote one for it. | Copy text (if a draft) · **Log what happened** |
| Logged | **What you logged**: each question and her answer, or "Logged, with every question skipped." Then **Your draft**, if any. | **Copy text** (if a draft) |
| Saved read | Its standfirst; Why it fits | Remove from Library |
| Saved opportunity | What it is; Why it fits; its deadline | Remove from Library · **Pitch this** |
| Saved post idea | Why it fits; "Start from: “…”" | Remove from Library · **Write it** |
| Saved event | What going gets her; Why it fits; date and place | Remove from Library · **Visit site** |
| Her file or link | Its file name or link; its tags as chips; her note, or "No note."; "ExecEngine reads what you add, and uses it to shape your moves and drafts."; **Rename** | Remove from Library · **Copy link** (links only) |
| Onboarding file | "You added this when you set up ExecEngine. It reads it for what you’ve done, so your statement, your pitches and your Next Moves start from your record. Change your files from your Positioning Statement." | Remove from Library · **Go to your Positioning Statement** |

Things awaiting feedback or logged can't be removed.

### 4.3 Actions

- **Copy text** copies the title and the paragraphs. **Copy link** copies the link. Both say "Copied to your clipboard."
- **Log what happened** opens [Log what happened](/specs/mvp-log) over the page. On the phone the full view closes first. On the desktop, focus comes back to the pane's heading when the log closes.
- **Remove from Library:**
  - asks first, every time: "Remove this draft?" (or file, link, pick, or "Remove this?" for a logged item), "“*title*” will be gone from your Library. This can’t be undone." An onboarding file adds "What ExecEngine filled in from it stays." **Remove** (a danger button) and **Keep it**. Keep it, Escape or a tap outside closes it and nothing changes. On the phone it opens over the full view.
  - Remove takes it out
  - closes the full view on the phone
  - announces "Removed “*title*” from your Library."
  - What it does depends on the kind:
    - **A draft** is deleted.
    - **A saved pick** is unsaved. It shows as not saved on Insights and Home too.
    - **Her file or link** is deleted.
    - **An onboarding file** is taken out of her files. Presence's fill-in box then lists one fewer.
- **Continue in Workshop** opens the draft in the [Workshop](/specs/mvp-workshop), ready to revise: on the phone the draft opens over the steps; on the desktop it shows beside them. Its name for screen readers is "Continue in Workshop: *title*".
- **Mark as submitted** (a draft for an opportunity, not yet marked): the pitch goes to Awaiting Feedback with the draft under it, as one with a deadline does from Upcoming. The green bar says "Marked submitted", with **See Awaiting Feedback**. Its name for screen readers is "Mark your pitch to *opportunity* as submitted". This is how a pitch with no deadline is marked submitted.
- **Versions** lists every version, newest first: what made it ("First draft", "Changed: shorter", "Rewritten from your note", "Version 1, brought back") and "Version *n* · *day*". The one showing says **Showing**; the rest have **View**. Viewing an older one shows it in place of the draft, under "Showing version *n*.", with **Bring this back**. Bringing one back saves it as a new version, so nothing is lost; it announces "Version *n* is back, saved as a new version. Nothing was lost." and focus moves to the list.
- **Rename** (her own file or link) opens its name in a field, focused, with **Save** and **Cancel**. An empty name says "Give it a name." Save renames it everywhere and announces "Renamed “*title*”."; Cancel puts the name back. Either way, focus returns to Rename.

---

## 5. Add your own

**Add your own** opens a sheet: **Add to your library**, "Keep anything you want to come back to: a deck, a talk you gave, an article, a bio."

**What are you adding?** A toggle between **A file** and **A link**.

**A file:**

- **Choose a file** opens the device's file picker.
- The chosen name shows beside the button ("No file chosen" until then). The button then reads "Choose another file".
- **None chosen:** "Choose a file to add." Focus goes to the button.

**A link:**

- **Link:** "Paste the web address."
- **Empty:** "Add the link."
- **Not a web address:** "Check the link: it should start with http:// or https://."

**Then, all optional:**

- **Name:** "We’ll use the file’s name or the link if you leave it." Without one, a file uses its name without the extension, and a link its address without "https://www.".
- **Tags:** "Separate them with commas, e.g. talks, measurement."
- **Note:** "Why you’re keeping it, or what to do with it." Three lines.

Under them, with a spark: "ExecEngine reads what you add, and uses it to shape your moves and drafts."

**Add to library:**

- adds it
- closes the sheet
- switches to the Yours tab and clears the search
- on desktop, opens it in the pane
- announces "Added “*name*” to your library."

**Cancel**, the × or Escape: closes without adding.

---

## 6. States

| What | State | What shows |
| --- | --- | --- |
| Library | Empty | The empty line; no search or tabs. |
| Tab | Nothing in it | "Nothing here matches." |
| Search | No matches | "Nothing matches “…”." |
| Search (desktop) | Matches | "*n* matches". |
| Row | Awaiting feedback | Log what happened (phone); badge (desktop). |
| Row (desktop) | Chosen | Marked; shown in the pane. |
| Full view | Each kind | As 4.2. |
| Add your own | File missing / link missing / link invalid | Its message. |

---

## 7. Accessibility

- **Headings.** **Content Library** is the page's heading. The full view's title sits under it, and "What you logged" and "Your draft" under that.
- **Filters.** They are a tab list labelled "Show", and the list is its tab panel.
- **The list.**
  - **Phone:** a list named "Content Library". Each title is a button that says it opens a dialog.
  - **Desktop:** a list named "Your library". The chosen row is marked as current.
- **Named buttons.** Log what happened names its item: "Log what happened: *title*".
- **Dialogs.** The full view (phone) and Add your own are modal: Tab stays inside, Escape closes, and focus returns to what opened them.
- **Announcements.** Removing, adding and copying are announced politely.
- **Add your own.**
  - The file picker is reached through its visible button, not the hidden file field.
  - Errors sit under their field and are announced.

---

## 8. Data

**Reads:**

- her drafts
- what she sent, posted or went to, with any logs
- her saved picks
- what she added
- her onboarding files

**Writes:**

| What | When |
| --- | --- |
| Something she added (a file or link, name, tags, note, the day) | Add to library |
| A draft, a saved pick, something she added, or a file, taken out | Remove from Library |
| A log | Through Log what happened |
| A pitch marked submitted, and the day | Mark as submitted |
| An earlier version brought back, as a new version | Bring this back |
| A new name for her file or link | Rename |

Drafts, saves and files are the same records the Workshop, Insights, Home and Presence use. A change in one shows in all.

---

## 9. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **Remove asks first.** "Remove this draft?" (or file) every time, before anything is deleted.
- **What a file is for.** Everything she adds is read, and shapes her moves and drafts. The Library's "Later, ExecEngine will read what you add" changes to match.
- **Copying a logged item** copies the draft only.
- **Continue in Workshop.** A draft opens in the Workshop at its revise step. Her own items can be renamed.
- **Older versions** of a draft show under it.
- **Removing an onboarding file** takes the file only. What ExecEngine filled in from it stays, and she edits it on Presence.
- **Search** looks at everything: a draft's full text and her tags.

**Still open:**

- **Files.** Where files are stored, and how large they can be.

---

## Prototype versus production

- **The sample items** for each day (drafts, things awaiting feedback, saves) come with the day bar. Picking a day resets them.
- **Add your own keeps only the file's name.** Nothing is uploaded. Production stores the file.
- **Copy** writes to the clipboard where the browser allows it. Where it doesn't, the message shows anyway.
- **Everything is kept in this browser only.** Production keeps it on her account.
