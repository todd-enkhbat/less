---
name: HOURS
description: An illustrated daily almanac for attention and saved ideas.
colors:
  olive: "#505e39"
  forest: "#303e30"
  sunlight: "#f3ce83"
  orbit: "#c0cbaa"
  track: "#d5dcc7"
  moss: "#87956b"
  ochre: "#c09455"
  clay: "#8b695d"
  chart-actual: "#717f54"
  chart-intended: "#deceb9"
  chart-outline: "#928068"
  chart-label: "#303a24"
  desk: "#f5f4ec"
  rule: "#b8bca9"
  olive-hover: "#384528"
  sage: "#eef0df"
  tint: "#edf0e4"
  bar: "#84916b"
  peak: "#4e6037"
  focus: "#8f6b26"
  danger: "#8a3f2b"
  error: "#f7e9e2"
  paper: "#f8f8f2"
  surface: "#fffefa"
  ink: "#23251e"
  muted: "#65675f"
  line: "#e2e3d8"
  white: "#ffffff"
typography:
  display:
    fontFamily: "News, Georgia, serif"
    fontSize: "3.3rem"
    fontWeight: 450
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  amount:
    fontFamily: "News, Georgia, serif"
    fontSize: "3.65rem"
    fontWeight: 445
    lineHeight: 1.15
    letterSpacing: "-0.04em"
  section:
    fontFamily: "News, Georgia, serif"
    fontSize: "2rem"
    fontWeight: 450
    lineHeight: 1.15
  compact-amount:
    fontFamily: "News, Georgia, serif"
    fontSize: "2.5rem"
    fontWeight: 450
    lineHeight: 1.1
  headline:
    fontFamily: "News, Georgia, serif"
    fontSize: "1.65rem"
    fontWeight: 450
    lineHeight: 1.2
    letterSpacing: "-0.022em"
  title:
    fontFamily: "News, Georgia, serif"
    fontSize: "1.39rem"
    fontWeight: 450
    lineHeight: 1.1
    letterSpacing: "-0.018em"
  body:
    fontFamily: "DM, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "DM, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 590
    lineHeight: 1.5
  action:
    fontFamily: "DM, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 560
    lineHeight: 1.5
  supporting:
    fontFamily: "DM, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 450
    lineHeight: 1.45
  caption:
    fontFamily: "DM, sans-serif"
    fontSize: "0.8rem"
    fontWeight: 450
    lineHeight: 1.4
  axis:
    fontFamily: "DM, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 560
    lineHeight: 1.3
  field:
    fontFamily: "DM, sans-serif"
    fontSize: "1rem"
    fontWeight: 420
    lineHeight: 1.4
rounded:
  mark: "4px"
  field: "9px"
  image: "12px"
  card: "16px"
  dialog: "17px"
  chip: "28px"
  action: "40px"
  circle: "50%"
spacing:
  tight: "6px"
  control: "9px"
  stack: "18px"
  grid: "22px"
  inset: "32px"
components:
  button-primary:
    backgroundColor: "{colors.olive}"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "11px 20px"
  button-primary-hover:
    backgroundColor: "{colors.olive-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.olive}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "11px 20px"
  button-text:
    textColor: "{colors.olive}"
  button-icon:
    rounded: "{rounded.circle}"
    size: "38px"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.field}"
    rounded: "{rounded.field}"
    padding: "11px 13px"
  navigation-current:
    textColor: "{colors.olive}"
  filter:
    textColor: "{colors.olive}"
    rounded: "{rounded.chip}"
    padding: "8px 17px"
  filter-selected:
    backgroundColor: "{colors.olive}"
    textColor: "{colors.white}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "28px 32px"
  card-reflection:
    backgroundColor: "{colors.sage}"
    rounded: "{rounded.card}"
  period-selected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "30px"
    padding: "6px 13px"
  receipt:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.dialog}"
    padding: "27px 30px 32px"
---

# Design System: HOURS

## Overview

**Creative North Star: "The Illustrated Daily Almanac"**

HOURS makes a day easy to read. The large total and the smaller intention sit together on cream paper. A sage panel gives the reader space to reflect on what that time meant.

Fine rules separate entries. A landscape sits along the bottom of the illustrated panel, leaving clear space for the question above it. Photographs show the specific ideas someone saved.

**Key characteristics**

- Serif headings and totals paired with plain sans serif controls.
- Olive marks for selections and chart values.
- Quiet, flat surfaces with a clear reading order.

## Colors

### Primary

Olive marks the main action, current destination and selected filters. Pale sage groups reflections. The lighter tint grounds status messages and hover feedback.

**The Duration Rule.** Show longer sessions with longer bars. Use deeper olive for a peak and leave the judgment to the reader.

### Secondary

Ochre marks keyboard focus. Rust identifies errors and destructive actions. Inline errors sit on pale peach.

### Neutral

Cream paper surrounds warm white panels. Use ink for headings, muted grey for dates and hints, and light grey-green for dividing rules.

## Typography

Newsreader (News) carries page headings, section titles and reflections. Its italic face picks out the name in the greeting. DM Sans (DM) carries body text, labels and controls. Keep paragraphs within the reading measure (65ch).

**The Numerals Rule.** Use lining figures for the large total. Use tabular figures for axes, platform durations and receipts so adjacent values line up.

## Layout

Centre the page within a wide column (maximum 1170px). The overview pairs a wider chart with a narrower reflection (1.56fr and 1fr). Between 801px and 1080px the ratio narrows (1.4fr and 1fr). Paired forms use equal columns.

At 800px and below, stack paired panels in reading order and reserve space for bottom navigation and the device safe area. The library moves from three columns to two at 960px and one at 530px. At 390px and below, reduce the page gutters to 13px.

## Elevation & Depth

**The Selection Rule.** Keep panels flat. Give the selected Day or Week segment a small shadow to separate it from its track. A translucent dark backdrop separates an open dialog from the page.

## Shapes

Round the corners of panels, images and fields in decreasing sizes. Use pill shapes for named actions and filters, circles for compact icon buttons, and a fine border around standard panels. Sage panels have no border.

## Components

- **Actions** use solid olive for the primary step and a warm white fill with a thin outline for secondary actions. Text links underline on hover. A visible ochre outline (3px) marks keyboard focus. Disabled buttons fade to 40% opacity.
- **Inputs** keep their label above the field. Filters fill with olive when selected. Satisfaction uses five equal buttons with the same selected treatment.
- **Navigation** pairs line icons with text. The active desktop link has an olive underline. On phones, all five destinations sit at the bottom and the active icon gains weight.
- **Charts** reveal exact times on hover, focus or tap. Arrow keys move between bars. Missing reports have an explicit label. An empty day offers an action to add a report.
- **Time Studio** uses a forest green invitation, a clock face and an orbiting gold marker. Segments are proportional to minutes. Text, arithmetic and a selected row accompany the colour. Playback is voluntary, pausable and keyboard accessible.
- **Progress** uses text for each real reading stage. Only measured operations show percentages. The loading screen yields to the first render. Reduced motion keeps all values and controls in place.
- **Weekly Mirror** pairs olive bars for actual time with sand for intended time. Actual always comes first. A chosen day has a tinted background and a text summary. Narrow screens use hours and minutes in h:mm form. All seven days have keyboard-accessible labels and descriptions.
- **Reflection controls** use five uncoloured ratings with a dark selected state. Selecting a rating again clears it. The phone receipt keeps Save in reach and switches its shortcut from Reflect to Receipt as the reader scrolls.
- **Attention receipt** aligns durations along the right edge between dashed rules. The dialog opens with a brief paper reveal (280ms). At 530px and below, dialogs sit against the bottom edge. Reduced motion removes animation and transitions.

## Do's and Don'ts

### Do

- **Do** keep the intended time beside the recorded total.
- **Do** label sample data wherever the reader could mistake it for their own.
- **Do** preserve the text label next to each navigation icon or directly below it.

### Don't

- **Don't** colour a long session as an error.
- **Don't** place reflection text over the detailed part of the landscape.
- **Don't** rely on hover alone to reveal chart values.
