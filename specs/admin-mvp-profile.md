# Admin profile — interaction spec

Admin Dashboard MVP, written 8 December 2026 from the built prototype ([open it](/admin-mvp/profile)). It replaces the [archived Admin profile spec](/specs/sponsor-profile). The page is the same. Two things changed: What you can see now matches the [Admin Dashboard](/specs/admin-mvp-dashboard), and Sign out sits alone in the page's bottom right corner.

The Admin profile is the program admin's own account: who they are, their cohort at a glance, and what they can and can't see. It is plain and practical.

**What it doesn't do:**

- **Edit the cohort.** The cohort is shown here, not changed. Its code and figures live on the dashboard.
- **Hold settings that aren't needed yet:** no billing, seats, emails or Signing in section. Other admins are listed, not managed.

Signing back in is the [Admin login](/specs/admin-mvp-login).

Where the prototype fakes something, the production behaviour is stated under **Prototype versus production** at the end.

---

## 1. Ways in and out

**In:** the admin's initials, at the right of the header, on every admin page. There is no menu. On this page the initials are filled, to show it is the current page.

**Out:**

- **← Dashboard**, at the top left: the Admin Dashboard.
- **Sign out**: the Admin login (4.3).

**Web only.** There is no phone or tablet layout.

---

## 2. Layout

The page uses the width:

1. **The head**, top left:
   - a **← Dashboard** link
   - the level-1 heading **Your profile**
   - a line: the admin's name, job title and organization ("Dana Okafor · Head of Leadership Development, Northgate")
2. **Two columns** under it:
   - **Left: the list of sections.** Each is a row with its name and a line under it. The chosen row is marked. The list stays in view as the page scrolls.

     | Section | Line under it |
     | --- | --- |
     | Your details | The admin's name |
     | Your cohort | The cohort's name, or "No cohort yet" |
     | What you can see | "Totals only, 10 or more" |

   - **Right: the chosen section**, under its own level-2 heading. It opens on Your details. The list's card lines up with the section's card, not with its heading.
3. **Sign out**, alone in the page's bottom right corner: a secondary button with the sign-out icon.

---

## 3. The sections

### 3.1 Your details

| Row | Shows |
| --- | --- |
| Name | Dana Okafor |
| Job title | Head of Leadership Development |
| Work email | dana.okafor@northgate.com |
| Organization | Northgate |
| **Edit** | "Your name and job title" |

Edit is the only control, one for the section (4.2). Only the name and job title change here:

- **The work email** is how the admin signs in, so it can't be changed here. Under it: "To change it, write to support@execengine.com."
- **The organization** is set by ExecEngine.

### 3.2 Your cohort

| Row | Shows |
| --- | --- |
| Cohort | Its name |
| Started (Starts, before the start date) | The start date |
| People expected | The expected size |
| Code | "EXEC-4821 · Open to new joiners", or "… · Closed to new joiners" |
| Admins | Every admin of the cohort, this one first: "Dana Okafor (you), Priya Shah". Under it: "Each admin sees the same dashboard. To add or remove one, write to support@execengine.com." |

**With no cohort yet:** one row, **No cohort yet**, with "Set one up on your dashboard to get a code to share." There is no link here: ← Dashboard at the top is the way back.

### 3.3 What you can see

A card with five rules:

- "Totals for the whole cohort. Never a participant, their Positioning Statement, drafts, pitches or Signal Picture."
- "Every figure but how many joined stays hidden until 10 or more participants are active in the dates you choose."
- "A signal in the Signal Picture shows only when 10 or more are behind it."
- "Figures update every Monday."
- "Exports carry the same totals, with no row for any person."

Then "What participants are told, in their own Profile:" and, quoted:

> What it sees: Totals for the whole group, refreshed weekly. What stays private: Your name, email and role. Your Positioning Statement, drafts, pitches and Signal Picture.

The quote is built from the member Profile's own words, so the two can't drift apart ([Profile](/specs/mvp-profile), 4.2).

---

## 4. Interactions

### 4.1 Choosing a section

Pressing a row shows its section on the right and marks the row. Focus stays on the row. An edit in progress closes without saving.

### 4.2 Editing name and job title

**Edit** replaces the section's rows with a form headed **Your name and job title**. Focus moves to the heading.

| Field | Filled with | Empty |
| --- | --- | --- |
| Name | The current name | Enter your name. |
| Job title | The current job title | Enter your job title. |

- **Save** checks that both have something in them. Each message shows under its field, and clears as the admin types.
- **When both are filled:** the rows come back with the new values, the head's line updates, and "Your name and job title are saved." is announced.
- **Cancel** puts the rows back unchanged.
- **After either,** focus returns to Edit.

### 4.3 Sign out

**Sign out** asks first: "Sign out?", "Next time, you’ll log in with your work email.", with **Sign out** and **Stay signed in**. Sign out goes to the Admin login; Stay signed in, Escape or a tap outside closes it and focus goes back to Sign out.

---

## 5. States

| What | State | What shows |
| --- | --- | --- |
| Your details | Reading | Four rows and Edit. |
| Your details | Editing | The form; Save, Cancel. |
| Your details | An error | Message under its field. |
| Your details | Saved | Rows with the new values; announced. |
| Your cohort | Started / not yet | Started or Starts. |
| Your cohort | Code open / closed | Open to new joiners / Closed to new joiners. |
| Your cohort | No cohort | No cohort yet, with its line. |
| What you can see | Always | The rules and the quote. |

---

## 6. Accessibility

- **Headings.** **Your profile** is level 1. The chosen section's name is level 2. The edit form's heading is level 3.
- **The list of sections** is a navigation landmark, "Profile sections". The chosen row is marked as current, not by colour alone.
- **Keyboard.** Everything works with the keyboard alone. Focus is visible on every control.
- **Focus.** It moves to the form's heading when Edit opens it, and back to Edit when it closes.
- **Announcements.** Saving is announced politely. Field errors are tied to their fields.

---

## 7. Data

**Reads:** the admin's name, job title, work email and organization; their cohort's name, start date, expected size, code, and whether the code is open.

**Writes:**

| What | When |
| --- | --- |
| Name and job title | Save |
| The session ended | Sign out |

---

## 8. Decided, and still open

Decided on 9 December. Those marked *Not yet in the prototype* are the rule for production; the prototype still behaves as described above.

- **Changing the work email** goes through a general support address, named on the page.
- **Sign out asks first**, as for members.
- **Several admins on one cohort.** Each sees the same dashboard. ExecEngine adds and removes them through support; Your cohort lists them. One admin still has one cohort.

---

## Prototype versus production

| Prototype | Production |
| --- | --- |
| The admin is an invented person: Dana Okafor, Head of Leadership Development at Northgate. | The signed-in admin. |
| The second admin, Priya Shah, is invented and the same for every cohort. | The cohort's own admins. |
| The cohort comes from the dock's cohort picker. | The admin's own cohort. |
| A name or title change lasts until the page is reloaded. | Stored, and shown wherever the admin's name appears. |
| Sign out goes straight to the Admin login. | It ends the session, then goes to the Admin login. |
