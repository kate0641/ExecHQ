import { Button } from "@/components/primitives/Button";

/**
 * How a page is built: the rules each designed page has settled, so the next
 * page starts from them instead of from scratch.
 *
 * Every rule names the page it came from. When a page refines a rule, change
 * the rule here and add the page to its `from`; when a page adds a shared
 * piece to styles/app.css (under SHARED PATTERNS), list it in PAGES below.
 * The specimen is built from those shared classes and the real Button, so it
 * shows the pattern as it ships.
 */

interface Rule {
  rule: string;
  why: string;
  /** The page, or pages, that settled it. */
  from: string;
  /** The tokens or classes that carry it. */
  uses?: string[];
}

const RULES: { title: string; note: string; rules: Rule[] }[] = [
  {
    title: "Surfaces",
    note: "What the page is made of.",
    rules: [
      {
        rule: "Your day lives in daylight; your plan and your progress live in ExecEngine's room. A page about today (Home, the Briefing, the Playbook and her drafts, onboarding's quiet steps) is stone: she reads, writes and acts there. A page about her direction and where she stands (the Plan, the Signal Picture, Profile, onboarding's ExecEngine moments) is navy. For a new screen, ask: is this about today, or about her trajectory?",
        why: "Dark text on a light page reads best for long reading and writing, older readers included (Nielsen Norman Group, 2020), and Home's skies need a light ground to show. Navy makes the few-words, look-once pages feel private and focused. The daily check-in on Home is the day; the Plan's stage check-in is the room. The advisor's sheet and drawers keep their own navy look on any page. The doors (the welcome, Login, signed out) keep the dark brand cover. Long text on a navy page sits on a white card, never light on dark.",
        from: "Home, Plan, Signal Picture, Profile, Onboarding",
        uses: ["--color-surface", "--color-surface-inverse", ".signals-page"],
      },
      {
        rule: "Cards come in four levels, named the same on every page. Strong, look here first, is navy on stone and white on navy, at most one on a stone page. Accent, a step below, is light blue on stone; on navy it is not a card, only the mark. Default, the normal card, is white on stone and darker navy on navy. Open is no card, straight on the page. A navy page's opening section may sit in darker navy and lead by coming first, with its yellow headline and its one yellow button.",
        why: "A card's colour says how much it stands out on that page, and nothing else, so it works on stone and navy alike. Light tints wash toward white on navy, so the accent level turns into a mark there. What a card means (written for her, her words, ExecEngine) is a small mark or band, the same on any page.",
        from: "Signal Picture, Plan, Home",
        uses: ["--color-surface-inverse", "--color-surface-for-her", "--color-surface-raised", "--color-surface-quiet-on-inverse"],
      },
      {
        rule: "On stone, content sits on white cards with a soft stone edge and no shadow.",
        why: "Clean, not playful: one quiet edge separates a card from the page without stacking tints.",
        from: "Home",
        uses: ["--color-surface", "--color-surface-raised", "--color-border", ".card"],
      },
      {
        rule: "Every light card has an edge, one thin line a step deeper than its fill. White takes the soft stone edge; light blue (blue 100), flat or gradient, takes blue 200; sky blue (blue 200) takes blue 300; darker navy on navy takes blue 700. Navy and dark green on stone need none: the colour already draws the line. A gradient card follows the colour it starts from. Tiles and labels inside a card take none.",
        why: "The edge shows where a card ends, so the light cards all end the same way. Light blue and sky blue sit close to stone and blended into the page without one, where the white cards beside them were edged. Navy and green stand far off stone (14:1, 10:1), where an edge only frames them. The same logic as Material's filled and outlined cards.",
        from: "Playbook, ExecEngine MVP Presence",
        uses: ["--color-border", "--color-border-light-blue", "--color-border-on-for-her", "--color-border-inverse"],
      },
      {
        rule: "A navy strip across a card's top comes in two sizes. One card that leads its section takes the feature strip: an eyebrow and a title on the Heading role, 20px all round. Cards that repeat as a set take the set strip: a title on the Subheading role and its Edit, 16px all round. Both put the title in yellow, and nothing else goes up there.",
        why: "Size says which card leads and which are the items under it. Five feature strips in a row would each shout; the set strip keeps the navy that ties them together at half the height.",
        from: "Signal Picture, ExecEngine MVP Presence",
        uses: ["--color-surface-inverse", "--color-headline-on-inverse", "--type-heading-size", "--type-subheading-size"],
      },
      {
        rule: "A card that takes her somewhere, with an icon, an eyebrow, a title and a line of copy, is always the EntryLink card: the icon on the eyebrow's line, the title, the line under it, a chevron at the right and the soft light blue to lime wash. The whole card is the link. Never a one-off restyle of the same content.",
        why: "Same content, same card: she learns the shape once and reads it on any page. Next on your plan was its own row with a drawing; it is now the same card Navigation uses.",
        from: "Navigation, Playbook",
        uses: ["EntryLink", ".entry-link", "--color-wash-start", "--color-wash-end"],
      },
      {
        rule: "Never a card inside a card, and never a stack of boxes for a list. One card holds the list; a hairline splits each item.",
        why: "Nested or stacked rounded boxes read as bubbly; hairlines and type read as considered. Navigation's suggested questions were four boxes; now they are one card.",
        from: "Home, Profile, Navigation",
        uses: [".card--reads", "--color-border-subtle"],
      },
      {
        rule: "On a stone page, at most one dark block, and only for the one thing to do next, or where she is.",
        why: "Navy is the anchor. Two anchors compete. In the advisor panel the only navy is the destination she is on, so her own messages are light blue.",
        from: "Home, Navigation",
        uses: ["--color-surface-inverse"],
      },
    ],
  },
  {
    title: "Colour",
    note: "Few colour areas, each with one job.",
    rules: [
      {
        rule: "One accent per screen. Before adding a colour, say which colour it replaces.",
        why: "Several colour areas at once (header tint, card fill, gold, glows, lime) tipped Home towards playful.",
        from: "Home",
      },
      {
        rule: "Colour is never the only cue. The words carry the meaning; the page must still read in greyscale.",
        why: "Accessibility, and the greyscale switch reviewers use. Outcome dots are hidden from screen readers for this reason.",
        from: "Home",
        uses: ["--color-outcome-*"],
      },
      {
        rule: "Red is only for destroying something: deleting the account, removing a connection.",
        why: "Kept rare, so it always means the same thing.",
        from: "Profile",
        uses: ["--color-danger"],
      },
    ],
  },
  {
    title: "Type",
    note: "Rethink Sans for headings only; Inter for everything she reads or presses.",
    rules: [
      {
        rule: "Line spacing follows the job, not the size. Only paragraphs get the airy 1.7. A one-line label, date or note uses tight spacing (1.3), so a card that ends in one doesn't look heavier at the bottom than at the top. Anything read as a sentence over two or more lines, a definition included, gets at least 1.55, never the tight 1.3.",
        why: "Line spacing adds invisible space above and below each line. On a single line it pads the card's edge, so 20px of padding looks like 25. On a sentence that wraps, tight spacing turns it into fine print: the admin dashboard's definitions read as disclaimers at 1.3.",
        from: "Navigation, Admin Dashboard",
        uses: ["--leading-snug", "--leading-normal", "--leading-relaxed"],
      },
      {
        rule: "Hierarchy comes from meaning, not even spacing. Lines that belong together sit tight: a label, then what its number is out of, 2 to 4px apart. A clear break, about 12px, comes before a new kind of information, such as the definition.",
        why: "Lines spaced evenly read as one paragraph, so the eye can't tell the statement from its explanation.",
        from: "Admin Dashboard",
        uses: ["--space-3xs", "--space-2xs", "--space-sm"],
      },
      {
        rule: "What has to be read is never set smaller to make it quieter. Order comes from colour and weight: the line that describes a number in ink, the explanation under it in grey, both the same size.",
        why: "A 14px grey line under 16px reads as a disclaimer or an asterisk note, even when it holds what the figure means.",
        from: "Admin Dashboard",
        uses: ["--color-text-primary", "--color-text-secondary"],
      },
      {
        rule: "Cap the line length: about 40 characters for a short definition beside a figure, about 70 for a note across a card. Short multi-line definitions balance their lines.",
        why: "Long lines are hard to track and leave a ragged last line; balanced lines read as one considered block.",
        from: "Admin Dashboard",
        uses: ["max-width: 40ch", "text-wrap: balance"],
      },
      {
        rule: "Line breaks come from rules that hold at any width, never set by hand. No manual breaks or non-breaking spaces tuned to one screen.",
        why: "Hand-set breaks look right at one width and wrong at the next, and break again whenever the copy changes. The designer chose a balance rule over their own preferred breaks for this reason (2026-11-03).",
        from: "Admin Dashboard",
        uses: ["text-wrap: balance", "text-wrap: pretty"],
      },
      {
        rule: "A figure and its label read as one phrase: \"79% chose a plan\", \"14 pieces of work made\". The line under says what it is out of and when; the definition says how it is counted. Figures share one size across a page, close enough to their label to jump to without touching it.",
        why: "\"14 · Work made · pieces of work\" read as nonsense. When the number, label and detail form a sentence, nothing needs decoding.",
        from: "Admin Dashboard",
        uses: ["--type-figure-size-lg", ".cohort-figure--row"],
      },
      {
        rule: "The type and spacing scale stays tight, as a system's should, phone first. A desktop-only surface steps its roles up once, on its page wrapper, never per card: nothing under 14, sentences at 16 to 18, gaps at 32.",
        why: "12 and 13px text and 20px gaps read as mobile styles on a laptop. Overriding the roles once keeps every card on that surface consistent and leaves the phone untouched.",
        from: "Admin Dashboard",
        uses: [".ent-page", "--type-caption-size", "--type-body-sm-size", "--ent-card-padding", "--ent-card-title", "--ent-divided-item"],
      },
      {
        rule: "Check type by measuring, not by eye: text contrast at least 4.5:1, sizes and line heights read from the page, every last line checked for a word left alone.",
        why: "Assumptions drift. Measuring caught gaps of 36, 48 and 28 where 32 was meant, and confirmed the grey text at 7.97:1 (2026-11-03).",
        from: "Admin Dashboard",
      },
      {
        rule: "No text anywhere in the product is cut off with an ellipsis. Titles, headers, previews and placeholders wrap and show every word. An ellipsis written into the words stays: something in progress (Writing your first draft\u2026) and a prompt to type (Ask or go\u2026). One exception: a tool's pinned draft preview stops after two lines, because the card sits over the page and Show draft opens the whole draft.",
        why: "Cut-off words hide what she needs to read. Keep a navy header short so it rarely needs a second line, but when it does, it wraps.",
        from: "Home, Onboarding",
      },
      {
        rule: "Whatever is chosen or current steps up a weight: its label turns bold. Each label holds its bold width, so nothing shifts when the choice moves.",
        why: "The choice is said by the type as well as by colour, which helps when colour alone is hard to see. Rings, chips, the nav, steps, filters.",
        from: "Home",
        uses: ["--weight-bold", ".u-bold-hold"],
      },
      {
        rule: "Rethink Sans is for display, title and heading. Labels, eyebrows, subheadings, body and captions are Inter.",
        why: "Rethink Sans gives the page its voice in a few places; Inter keeps everything else calm and easy to read. This covers the advisor's name, the where-you-are chip and chat replies too.",
        from: "Home, Navigation",
        uses: ["--type-label-font", "--type-eyebrow-font", "--type-subheading-font"],
      },
      {
        rule: "A section is a heading on the page, an optional line under it, then the card. The heading never goes inside the card.",
        why: "Every page scans the same way: Home's What you're working on now and Signal Picture, Profile's Account and Notifications.",
        from: "Home, Profile",
        uses: ["--type-heading-*", "--type-body-sm-*"],
      },
      {
        rule: "A labelled read inside a card is a grey eyebrow, then the words. Blue eyebrows introduce a heading; grey ones label a read.",
        why: "Why this / Why now on Home; Name and Email on Profile; Go to in the advisor panel. One look for one job.",
        from: "Home, Profile, Navigation",
        uses: [".read", "--type-eyebrow-*", "--color-text-secondary"],
      },
      {
        rule: "A label that names a group on the page (a list, a set of links, Why this matters) is a group title: the eyebrow's small capitals, a size up at 14px, in the copy's dark ink. The eyebrow itself stays for a single read or the line above a heading.",
        why: "A label over a whole group needs a little more weight than one over a single read, without becoming a heading. Titles matter as much as the copy, so none is greyed out.",
        from: "Onboarding",
        uses: ["--type-group-title-*", "--color-text-primary"],
      },
      {
        rule: "The title inside a list card (What to do next, What next?) is a card title: sentence case, Inter semibold, 16px, dark, 20px above the list.",
        why: "It is the title for every item in the card, not the first, so it sits further from the list than an item's title does from its own line.",
        from: "Onboarding",
        uses: ["--type-card-title-*", "--space-card-title"],
      },
      {
        rule: "A group title sits 12px above its group, more than a line of body copy leaves; a card title 20px. A form field's label, and a question over its answers, sit 12px above them too. Bullets sit 16px apart, a step more than paragraphs. Items split by hairlines get 20px either side of the line.",
        why: "Each kind of gap is said once and kept: a title belongs to its group, a bullet is its own item, a divider needs room to read as a divider.",
        from: "Onboarding",
        uses: ["--space-group-title", "--space-list-item", "--space-divided-item"],
      },
      {
        rule: "Space inside a card is measured to the letters, not to the text's line box. The words that open and close a card body are trimmed to their capitals and baseline (CSS text-box: trim cap alphabetic), so 16 from the strip or the bottom edge looks like 16 whether the card starts or ends on words, chips, file boxes or buttons.",
        why: "A line of text carries its leading above and below the letters, about 5px at body size, so a card ending on words looked looser than one ending on chips at the same 16. Measuring to the letters makes the same number look the same. Browsers without text-box keep the old, slightly looser spacing.",
        from: "ExecEngine MVP",
        uses: ["text-box: trim-both cap alphabetic", "--space-card-padding"],
      },
      {
        rule: "Every list takes one of four gaps, named on the list itself: tight 8 for small things to tap in a group (chips, file boxes, tiles, file links); text 16 for lines of words, bulleted or numbered; cards 12 for cards stacked in a list; divided 20 inside each row for rows split by hairlines. A list sits further from the words above it than its items sit from each other.",
        why: "Lists of the same kind were 4, 8, 12 or 16 apart from screen to screen. Naming the role on the list (list-gap--tight, --text, --cards, --divided) makes the same kind of list look the same everywhere, and tells dev which it is.",
        from: "ExecEngine MVP",
        uses: [".list-gap--tight", ".list-gap--text", ".list-gap--cards", ".list-gap--divided", "--space-list-tight", "--space-list-item", "--space-between-cards", "--space-divided-item"],
      },
      {
        rule: "Lists are indented: numbers or bullets sit inside the text's margin and the lines indent after them. Nothing hangs past the padding.",
        why: "Hanging numbers in the advisor's answers ran out past the edge every other line respects.",
        from: "Navigation",
      },
      {
        rule: "Libre Baskerville italic is only for words that are said: a welcome line, ExecEngine speaking, her own words quoted back, a publication's name. Never a title, a label or interface text, and always clearly smaller than the screen's title.",
        why: "One clear job keeps the serif meaning the same thing wherever it shows. At 22px under a 28px title it competed with the title on Reflection.",
        from: "Onboarding",
        uses: ["--type-editorial-*"],
      },
      {
        rule: "The editorial role has four sizes, each with one job. 28px: the web welcome's statement on its dark panel. 18px: ExecEngine speaking on a guided step. 16px: her words quoted back, and the chat's welcome line. 14px, at the 500 weight: a short line under a heading, a quote inside the chat, a publication's name.",
        why: "The sizes had grown one per screen (14, 16, 22, 28). Four, each named for its job, make the choice obvious, and 14px italic needs the heavier weight to read.",
        from: "Onboarding",
        uses: ["--type-editorial-size", "--type-editorial-size-md", "--type-editorial-size-sm", "--type-editorial-size-xs", "--type-editorial-weight-xs"],
      },
      {
        rule: "Numbers in circles are one style everywhere: a 16px numeral in a 28px navy circle, the copy starting 16px past it, and 16px between items.",
        why: "The smallest circle that still holds the numeral comfortably. Larger circles outweighed the copy beside them; smaller numerals were hard to read.",
        from: "Onboarding",
        uses: ["--number-circle-size", "--number-circle-numeral", "--number-circle-gap", "--number-list-gap"],
      },
      {
        rule: "No line of copy leaves one word alone on its last line, and no line ends on a single word after a comma: that word drops to the next line.",
        why: "A lone word reads as a mistake and makes a short paragraph look unfinished; \"a result, so\" at a line's end hangs the same way. Both are set as the copy renders, never by editing it.",
        from: "Onboarding, Admin Dashboard",
        uses: ["text-wrap: pretty", "keepAfterComma()"],
      },
      {
        rule: "A set of choices on the page is one card like a numbered list, without the numbers: each choice a title and a line, a hairline between them, a chevron at the right.",
        why: "Stacked outlined boxes read as a pile of buttons; one card with rows reads as a considered set, and the chevron says each row can be pressed.",
        from: "Onboarding",
        uses: [".next-steps", "--space-divided-item"],
      },
      {
        rule: "Body copy at 1.7 leading with a 12px gap between paragraphs. Captions are 13px regular.",
        why: "Text-heavy screens get lighter through rhythm, never by cutting the copy.",
        from: "Home",
        uses: ["--leading-relaxed", "--space-paragraph", "--type-caption-*"],
      },
    ],
  },
  {
    title: "Controls",
    note: "Buttons do, chips choose. A filled button makes something happen; a white choice chip is an answer, and nothing happens until a button acts on it.",
    rules: [
      {
        rule: "Only a card with a chevron is tappable. A card or chip without one is a reference, and its action sits on a button beside it.",
        why: "The same look must always do the same thing, or people tap what does nothing.",
        from: "Navigation",
      },
      {
        rule: "Every prompt the advisor offers is one button style: the raised surface, a thin edge, 20px corners, sized to its words and wrapping so all show.",
        why: "Suggested questions and reply buttons are the same job, so they look the same. Fixed corners keep a two-line prompt a rounded box, not a stretched pill.",
        from: "Navigation",
        uses: ["--radius-xl", "--color-border"],
      },
      {
        rule: "In a stack of controls about 44px tall (prompts, a shortcut, the message box), every one takes the same 20px corners.",
        why: "Mixed corners stacked on top of each other read as clutter.",
        from: "Navigation",
        uses: ["--radius-xl"],
      },
      {
        rule: "What she said or made always sits in a white card, one line or many. Its action sits at the card's top right, centred on the eyebrow's line, in grey so it stays behind her words, with 8px under the line before her words. Change is a 12px underlined link; Edit is the edit icon alone.",
        why: "Her input looks the same wherever it is shown, and the way to redo it is always in the same place. A pill there would be one more button competing with the yellow one.",
        from: "Onboarding, Profile",
        uses: [".read-head", ".edit-link", ".card--reads"],
      },
      {
        rule: "Change when she picks again from choices; Edit when she types again.",
        why: "The word says what will happen: Change reopens the question, Edit opens the words or fields.",
        from: "Onboarding, Profile",
      },
      {
        rule: "Buttons do, chips choose. Buttons are filled: yellow is the one main action on a screen, light blue every other action, red what can't be undone. Choices are the white choice chip with a thin edge, navy once picked (ChipGroup; in a chat, QuickReplies, where picking sends it). No outlined buttons, and no chip drawn by hand.",
        why: "Doing and choosing must never look alike: a filled shape commits, an outlined one only records an answer. Still open: whether light blue and yellow are distinct enough side by side.",
        from: "Home, Navigation",
        uses: ["--color-action", "--radius-button"],
      },
      {
        rule: "Hover never carries meaning. Every tap target is at least 44px.",
        why: "ExecEngine is used on a phone first.",
        from: "Home",
      },
    ],
  },
  {
    title: "Chat",
    note: "The advisor should feel like a chat app on a phone: the conversation, and little else.",
    rules: [
      {
        rule: "No rules, boxes or outlined chips around the conversation. The header is just New chat and close, with no mark or name; on the phone they sit in the top corners, level with the grab bar.",
        why: "Layers of chrome above the first message made the panel feel clunky next to Claude or ChatGPT on mobile.",
        from: "Navigation",
      },
      {
        rule: "One even gap between every message, 28px, the same above and below each of hers. Answers are set like Claude's chat: 1.55 leading, paragraphs and cards 12px apart; numbered steps keep their numbers.",
        why: "16px and then 24px between turns felt tight, and uneven gaps around her messages made a card look attached to the wrong turn; no gaps inside an answer made it one block.",
        from: "Navigation",
        uses: ["--space-lg", "--space-2xs", "--space-sm", "--leading-normal"],
      },
      {
        rule: "The product's places are one row of icon tiles, all six in view, the one she is on in navy. While she chats the row stays put above the conversation.",
        why: "Destinations stay in reach while chatting. Kate's icon row was kept over text tabs.",
        from: "Navigation",
        uses: ["--color-surface-inverse"],
      },
    ],
  },
  {
    title: "Spacing",
    note: "Gaps are named for their job.",
    rules: [
      {
        rule: "Cards run 16px from the phone's edge, 12px apart when one sits straight under another (half the 24px between sections; text without a card keeps the full gap), with 16px inside (20px in a feature card).",
        why: "Wider cards, steady rhythm.",
        from: "Home",
        uses: ["--space-screen-side", "--space-between-cards", "--space-card-padding", "--space-feature-padding"],
      },
      {
        rule: "A card's last thing, a button or a flat link, sits 20px from its bottom edge, the same as its first thing sits from the top.",
        why: "Every card ends the same way, so a link never looks squeezed against the edge. A tall tap target whose words sit high is the one allowance.",
        from: "Home",
        uses: ["--space-feature-padding"],
      },
      {
        rule: "A button inside a card sits at the card's right edge, unless it is full width or the card centres it. Links stay where the copy starts.",
        why: "Most people hold the phone in the right hand, so the thing to do sits under the right thumb.",
        from: "Signals",
      },
      {
        rule: "Inside a card, three steps of space, each wider than the last: eyebrow to title 4px, title to copy 8px, copy to button 20px.",
        why: "The eyebrow and title read as one label, the copy belongs to them, and the button stands apart as the thing to do. Most cards take this; a card that needs otherwise is adjusted on its own.",
        from: "Home",
        uses: ["--space-eyebrow-title", "--space-title-copy", "--space-copy-action"],
      },
      {
        rule: "Sections sit 32px apart; inside a section, heading, line and card sit 12px apart.",
        why: "The gap between groups must be clearly bigger than the gaps inside them, or the page reads as one long list.",
        from: "Profile",
        uses: ["--space-xl", "--space-sm"],
      },
    ],
  },
];

/** Each page designed, and what it added to the system for the next one. */
const PAGES: { page: string; date: string; added: string[] }[] = [
  {
    page: "Home",
    date: "6 October 2026",
    added: [
      "Clean direction: stone page, white outlined cards, one navy anchor.",
      "Inter for every type role below heading.",
      "Grey eyebrow reads split by hairlines (the next-step card).",
      "13px regular captions; outcome dots as a second cue.",
    ],
  },
  {
    page: "Profile",
    date: "6 October 2026",
    added: [
      "Home's card and read lifted into shared classes: .card, .card--reads, .read.",
      "The section rule: heading on the page, line, then the card.",
      "Section rhythm: 32px between sections, 12px inside.",
    ],
  },
  {
    page: "Navigation",
    date: "7 October 2026",
    added: [
      "A list of choices is one card with hairlines, not a stack of boxes.",
      "Grey eyebrows label groups inside a panel (Go to).",
      "Kulim Park out of the chat: advisor name, reply chips and the where-you-are chip are Inter.",
      "Reply buttons are the light-blue secondary; her messages are light blue, not navy.",
      "Chat streamlined: slim header, 28px between messages, full-pill field, replies at the left.",
      "On the phone, New chat and close sit in the sheet's top corners with no header row.",
      "Say a thing once: a label is dropped when something above already says it (the advisor's name above each of his messages, under the panel's header).",
      "The places stay Kate's row of icon tiles, pinned above the chat (2026-10-09); text tabs were tried and set aside.",
    ],
  },
  {
    page: "Onboarding",
    date: "13 October 2026",
    added: [
      "One numbered circle: 16px numeral, 28px navy circle, copy 16px past it, as tokens.",
      "Her answers in a guided step are her side of a conversation: the raised surface with a thin edge, the one she picks navy and bold, 12px apart.",
      "Step labels are the blue eyebrow; Why this matters is a grey-eyebrow read with no rule beside it.",
      "The welcome is navy edge to edge with the light logo at 48px.",
      "No lone word on a last line.",
      "A group title role (dark small capitals at 14px) and a card title role (sentence case, 16px, 20px above its list), with their own spacing: 16px between bullets, 20px either side of a divider.",
      "What next is one card of rows with chevrons, like Done's list without numbers.",
      "No single word left after a comma at a line's end.",
      "Form labels and questions sit 12px above their field or answers. The Google and Apple sign-in buttons follow their makers' guidelines exactly: Google's dark theme in Google Sans with the four-colour G, Apple's black.",
      "Libre italic only for words that are said, in four sizes with one job each.",
      "Her input always in a card, its action grey at the top right, centred on the label: Change as a 12px link, Edit as the new edit icon (pencil and square). Change to pick again, Edit to type again.",
      "Flat links sit at the left, 32px apart; Edit carries a pencil.",
      "An answer drawer's main action is full width, and any second action (Skip, Back, Later) is a secondary button the same size under it, a peer and never a smaller link. Onboarding and the Plan's check-ins share it.",
      "An example to follow (What good looks like) is the system's card with a grey eyebrow, like First draft.",
      "Kulim's letters close up: headings keep Kulim's own spacing (0), its text opens 0.01em and its labels 0.02em. The tighter word spacing stays.",
    ],
  },
  {
    page: "System cleanup and rebrand",
    date: "9 November 2026",
    added: [
      "Rethink Sans replaces Kulim Park for display, title and heading, at the same sizes (its letters stand as tall) and its own spacing: display tracking and word spacing are 0.",
      "The ExecEngine logo replaces ExecHQ: Exec gold or bright yellow, Engine navy or light blue, sized so its letters match the old mark's height.",
      "One white card (.card), one card corner (20px, --radius-card), one text link (.text-link), one Close (the 44px icon button), one date tag (Badge tone when).",
      "Small capitals are one type, the eyebrow at 12px, in blue when it names a card and in grey for dates, steps and publishers.",
      "A white card of rows has 16px rows and a line that stops at the padding (the --list-* tokens, shared by List, SettingsGroup and .card--reads); rows split by a line outside a card sit 20 either side (--space-divided-item).",
      "The 44px tap height is --button-target everywhere. The one text cut short with an ellipsis is the pinned draft preview, and Show draft opens it.",
      "Tokens: one name per palette colour, no unused tokens, no Kulim spacing; unused styles and dated notes removed.",
    ],
  },
  {
    page: "Every-screen review",
    date: "11 November 2026",
    added: [
      "The large logo is 36px tall everywhere (Welcome, onboarding, chat, Signed out); Login keeps its panel height, the room going above the logo.",
      "One size each: medium buttons have 20px sides and 14px text, small buttons 14px, every text link 14px, every outline 1px.",
      "Choice pills are 36 tall wherever they sit, with one of two edges: stone 250 on light surfaces, blue 300 on navy.",
      "Pinned actions fade in over a 12px gradient from clear to the page, never a shadow.",
      "Stay on track: every card centres its content in the white space under its band, with Save or the footer links kept at the bottom; a read-back is the band.",
      "Plan's roadmap shows 40px under every stage card's text, open or closed.",
      "With the drawn keyboard up, an answer drawer keeps its full height and the page above gives way.",
    ],
  },
  {
    page: "ExecEngine MVP Presence",
    date: "9 December 2026",
    added: [
      "Every light card has an edge a step deeper than its fill: light blue cards blue 200, sky blue cards blue 300, as white cards take stone.",
      "Two navy strips: the feature strip (Heading title, 20px) for a card that leads its section, the set strip (Subheading title, 16px) for cards that repeat as a set.",
    ],
  },
];

/** A section built only from the shared pieces, at phone width. */
function Specimen() {
  return (
    <div className="page-recipe__specimen">
      <div className="page-recipe__section">
        <p className="page-recipe__heading">Your account</p>
        <p className="page-recipe__lead">The line under a heading says what the card is for.</p>
        <div className="card card--reads">
          <div className="read">
            <span className="read__label">Name</span>
            <p className="read__value">Maya Chen</p>
          </div>
          <div className="read">
            <span className="read__label">Email</span>
            <p className="read__value">maya.chen@example.com</p>
          </div>
        </div>
      </div>
      <div className="card">
        <div className="read">
          <span className="read__label">Why this</span>
          <p className="read__value">One card for one job, with a main action if it has one.</p>
        </div>
        <Button fullWidth>Main action</Button>
        <Button variant="secondary" fullWidth>
          Secondary action
        </Button>
      </div>
    </div>
  );
}

export function PageRecipe() {
  return (
    <div className="page-recipe">
      <div className="styleguide__group">
        <h3 className="styleguide__group-title">The pattern</h3>
        <p className="styleguide__group-note">
          A section and a card, built only from the shared classes. Start every new page here.
        </p>
        <Specimen />
      </div>

      {RULES.map((group) => (
        <div className="styleguide__group" key={group.title}>
          <h3 className="styleguide__group-title">{group.title}</h3>
          <p className="styleguide__group-note">{group.note}</p>
          <ul className="page-recipe__rules">
            {group.rules.map((rule) => (
              <li className="page-recipe__rule" key={rule.rule}>
                <p className="page-recipe__rule-text">{rule.rule}</p>
                <p className="page-recipe__why">{rule.why}</p>
                <p className="page-recipe__meta">
                  <span className="page-recipe__from">From {rule.from}</span>
                  {rule.uses?.map((use) => (
                    <code className="page-recipe__use" key={use}>
                      {use}
                    </code>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="styleguide__group">
        <h3 className="styleguide__group-title">Pages that shaped it</h3>
        <p className="styleguide__group-note">
          Each page designed refines the rules above. Add a line when one does.
        </p>
        <ol className="page-recipe__pages">
          {PAGES.map((entry) => (
            <li className="page-recipe__page" key={entry.page}>
              <p className="page-recipe__rule-text">
                {entry.page} <span className="page-recipe__from">{entry.date}</span>
              </p>
              <ul className="page-recipe__added">
                {entry.added.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default PageRecipe;
