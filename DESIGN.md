---
name: Ishan Roy, The Bridge
description: Two banks of blocks, business and IT, and the bridge one person builds between them.
colors:
  cobalt: "#1746d1"
  latte: "#d3a676"
  espresso: "#4a2c1d"
  caramel: "#b8743a"
  coffee: "#6f4329"
  milk: "#f0dcc0"
  white: "#ffffff"
  paper: "#f5eee2"
  navy: "#14234f"
  navy-soft: "#46517a"
typography:
  display-business:
    fontFamily: "Mona Sans Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.6rem, min(5.6vw, 9svh), 6rem)"
    fontWeight: 760
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  display-it:
    fontFamily: "Hubot Sans Variable, Mona Sans Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.6rem, min(5.6vw, 9svh), 6rem)"
    fontWeight: 760
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  body:
    fontFamily: "Mona Sans Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 480
    lineHeight: 1.5
rounded:
  md: "6px"
  lg: "8px"
  switch: "12px"
spacing:
  unit: "4px"
components:
  button-primary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.cobalt}"
    rounded: "{rounded.lg}"
    height: "52px"
  button-primary-it:
    backgroundColor: "{colors.espresso}"
    textColor: "{colors.latte}"
    rounded: "{rounded.lg}"
    height: "52px"
---

# Design System: Ishan Roy, The Bridge

## Overview
**Creative North Star: "The Bridge"**

Business stands on one bank and IT on the other. Both are built from the same blocks, and so is the bridge between them. The visitor chooses which bank to read from, and the whole page follows: words, typeface, colour and viewpoint.

The page is a full field of one strong colour with solid, lit blocks standing on it. It is physical and a little playful: blocks can be pushed, thrown and put in place. The text stays large, short and calm.

**Key Characteristics:**
- One colour floods the screen, lit like a place: clear light on cobalt for business, late sun on latte for IT.
- One set of 303 blocks, rearranged and never swapped out, with small block people living on it.
- The translator switch is the signature and stays in reach on every screen.

## Colors
Two pigments that mix like paint.

### Primary
- **Cobalt** (#1746d1): the business bank and the page behind it, so also the first page anyone sees, the app icon and the shared preview. Text on it is white.
- **Latte** (#d3a676): the page behind the IT side, and one of its block colours. Text on it is espresso.

### Neutral
- **Espresso** (#4a2c1d): text and filled controls on latte, and the darkest IT blocks.
- **Caramel** (#b8743a), **coffee** (#6f4329) and **milk** (#f0dcc0): IT blocks only, except that caramel is also one end of the ink on the white block. Never a page colour: coffee and cobalt are equally dark, so the flip would lose its contrast.
- **White** (#ffffff): text and filled controls on cobalt, and the one missing block.

### The facts view
- **Paper** (#f5eee2), **navy** (#14234f) and **soft navy** (#46517a): the page, the words and the dates while only the facts are shown. Nowhere else.
- **Gold and lava** belong to the black hole: the hot gas round it, its sparks and what comes out of it. No other control or text uses them.

### Named Rules
**The Shared Colour Rule.** Teal belongs to the bridge. It only appears where cobalt and latte meet, and it comes from the generated pigment ramp (`scripts/palette.mjs`), never picked by hand. The ink on the last block is mixed the same way, from cobalt to caramel, so that it reads on white.

**The Light Rule.** The page colour is lit, never flat. On latte, a pool of light at the upper left only ever lightens it. On cobalt, the edges only ever deepen. So words always gain contrast from the light. The sun in the model comes from the same side.

**The One White Block Rule.** On the model, white marks the last block and nothing else, and no other block carries a name.

## Typography
**Business Font:** Mona Sans. **IT Font:** Hubot Sans. They are drawn as a human and machine pair, so the page changes voice without changing size or place. Digits are always Mona Sans, because Hubot's barred zero reads as a theta. Both are self-hosted, and Mona Sans is asked for together with the page, so the first words already stand in it on a normal connection.

### Hierarchy
- **Display** (760, clamp(2.6rem, min(5.6vw, 9svh), 6rem), 0.98, at most 9.4em wide): one statement per section.
- **Body** (480, 1.0625rem and up, at most 25em beside the model): one short paragraph.
- **Handwriting**: the name, drawn once in the opening, beside the portrait and above the employer, the degree and the town. Face and name always stand together. On phones the name is set in the body font. Nowhere else.

## Layout
Text sits upper left, the model runs from lower left to upper right, and the portrait with the signature sits lower right. On phones, upright tablets and in windows up to 990px wide, the words, the model and the controls of a chapter each get their own band. A phone held sideways puts words left and model right. Side margins are clamp(20px, 4vw, 64px). Breakpoints: 760px, 990px for the chapters, 1100px when upright, and 360px. Spacing steps are multiples of 4px. A model that throws a shadow towards the words keeps extra room on that side.

A pinned chapter cannot be scrolled, so its words fit in every window. Count with what the browser's own bars leave: a 1366 by 768 laptop shows about 1366 by 625, an iPhone about 390 by 664, and a phone held sideways about 300 high. The role, the dates and what was done always stay, however small the window: that is what a recruiter comes for, so the model gets smaller first. Then goes what is said elsewhere too: the last rows of the word table, the captions under the counts, the skills, the experts' verdict, then the list of places. On phones the counts and the colours stand side by side, with one line below for what the chosen count says. The steps in `chapters.css` were measured, not guessed: after a change to a text or a size there, look at windows just above and just below them. Below 336px (21em), or somewhat more in narrow windows (`index.html` has the list), there is no room for words beside a model at all, and the page is plain for as long as the window is that low. The header then scrolls away with it, and the menu scrolls if it has to.

On a phone the bars of the browser fold away while scrolling. A chapter keeps its height through that, and the page never swaps between the model and the plain layout: only turning the phone brings the model back.

Turning a phone or resizing the window gives every chapter another height. The reader stays in the same chapter, at the same step, also when only the facts were on the screen meanwhile.

On phones the first things to press stand on one line, without their icons, and the copy button beside the address is a picture only. Up to 1400px wide, so is the pause button, so that no control reaches the near bank.

Both languages always take up space, so flipping never moves what is below. Keep the two versions of a title to the same number of lines, or the shorter one leaves a gap.

## Elevation & Depth
No interface shadows. Depth comes from the model: its blocks are lit and cast one shadow on the page colour.

## Shapes
Small, sturdy corners (8px, and 12px round the switch), echoing the softened edges of the blocks. The one exception is the skills bar, where skills and search are pills, because there the search is a tube and the skills come out of it.

## Components
### Buttons
Solid and direct. Filled in the text colour, 52px high, pressed state scales to 0.97. The secondary action is an underlined link. Small controls have a 1px outline or none, and are 44px high.

### Translator switch
Two sides, Business and IT, in one solid track with a sliding plate. It is two toggle buttons, so it works from the keyboard and says which side is pressed. Shared words travel to their new place and the others leave and arrive.

### Block model
One 3D stage stands behind the whole page, seen from above in perspective. The camera leans with the pointer, can be dragged up to about 34 degrees either way and swings back, and walks half a circle round the model when the reader changes side. Scrolling rearranges the blocks from one chapter to the next, and every change can stop halfway and run backwards. In a chapter it stops drawing once nothing moves. On touch, up and down always scrolls the page.

Between chapters it goes in turn: the old words leave, the blocks travel, the new words arrive. The blocks are still on their way when the first words come, so the window is never empty. The deeper the blocks have to go, the sooner the words come, because the blocks are past them sooner. Where a picture stands among plain sections, the blocks leave it only once it is under the header, and the next one builds up inside its own place. Then the words beside it simply scroll. So blocks never rest on words or controls. After a sudden jump they may still brush past for about a third of a second.

A label on the model stays inside the model's own place, also where the thing it names stands higher.

From the keyboard, the page goes to whatever the Tab key has reached: a pinned chapter comes fully into place, and nothing in focus stays under the header.

### Chapters for a reader who hires
The order is about, experience, skills, projects, then the way here, certificates and contact. Projects run from the three big ones to the smaller ones and end with the apps. The facts page follows the same order for experience, skills and projects.

A chapter title names something Ishan can do, never what the project was called or what was in it. The project is the proof: role, one short paragraph, then one line of skills. Work at Topicus is called what it was, an internship and a thesis, also in the opening and in the share picture. Details only insiders would know, such as the names of a client's domains, stay out. The internship shows its three steps as a list, with the one the blocks have come to in bold.

### The skills bar
Six skills stand at the top of "What I can do for you", the same for both readers, with a search on the right for everything else the site or the CV names. Whoever has just read the CV never hears that something on it is not on the list; a test holds the two together. Pressing a skill says where it can be seen at work. A skill the page shows no work for says so by offering an answer by email.

Pressing the search by hand opens the list with a show: one of the two people from the bridge, now much larger, walks in from the right and takes hold of the search, which turns into a toothpaste tube in his hands. He squeezes three times: once to try, once properly, and once with everything he has. His back hand slides forward and leaves the tube flat behind it. The other skills come out as one thick rope with a stripe of each side in it. It lies down along the first row, breaks into lumps, and each lump drops into its row, swells and parts into its skills. Then he rests his hands on the search until it is closed, and closing sucks the skills back in. The second time it goes almost twice as fast. The words flow round him, so nothing is ever written on him.

Nobody waits for him. The cursor is in the field from the first moment, typing puts every skill in place at once, and every part of the show can turn round halfway. From the keyboard, without 3D, with reduced motion or when motion is paused, the list simply opens. In windows up to 900px wide the skills come out without him.

The list and its proof are in `src/content/skills.ts`, the show in `src/motion/squeeze.ts`. He is drawn by `src/scene/giant.ts` and the tube and the rope by `src/scene/paste.ts`, with a light and a piece of ground of their own, before the blocks, so they change nothing about the model. What the page and the scene have to agree on is in `src/scene/grip.ts`. The words never move: the page shows a skill once its lump lies in place, first as wet as the rope, then dry. On a narrow screen there is no room for him, so the skills drip from the search.

### The wall
One wall, two questions: WHY in pale blue and sand on the business side, HOW in pale coffee blocks on the IT side. Its board is always blue and its frame always coffee, and each side stands on a foot in the other colour, so the letters stand out from either side. A button walks round to the other side. The table beside it puts the reader's own words first, so its columns change places.

### The way here
Six places in the order they came, from the IT bank to the business bank. The white block stands on the one being told about and hops to the next. The path shows order only: it has no scale, no lengths of time and no "today". On phones only the current place is written out.

### Arrival
The headline, line and buttons rise into place by position only, so they can be read from the first frame. The camera comes in from the side and settles in three seconds, by the clock. Scrolling away cuts it short.

### Header
Transparent over a chapter that stands still. Whenever words pass underneath, also between two pinned chapters, it gets a band painted with the page's own light, fading out at the bottom, from the moment a title reaches it until the last of those words has gone past. No blur. Up to 1100px the links move into a menu that opens from the bottom and follows the finger.

### The black hole and the facts
A black hole stands directly right of the translator switch and is the button. It is drawn as light would show it: a black shadow with a hair-thin ring, and a flat disc of hot gas seen almost from the side, whose far half is bent up over the shadow. The gas is white hot inside, gold further out and dark brown at its edge, which is what makes it show on latte, cobalt and paper alike. It has no plate or frame, and the disc is never shown from above: that looks like a record. The shadow never leaves its place, in either view. The gas turns slowly while the opening is in view, faster and brighter when pointed at, and stands still further down, next to text. Where there is room it carries words, "Just the facts" and "Bring it all back": from 1200px, and from 940 to 1100px. Where there is not, a link in "Me in 30 seconds" says "Just the facts" and starts the same show. The menu has them too.

Going in, the hole opens and everything in the window falls into the plane of its disc, nearest first, and is gone in under two seconds. The page folds like cloth. Close to the hole it is torn into glowing threads, and words and blocks grow long and thin. Coming back, lava wells up in the shadow, boils over its rim, runs out over the page and cools into the page's own colour, and what is left sinks back; the blocks are thrown out glowing, and the reader lands where they were. A second press turns the movement round. Scrolling, touching or a key ends it at once. Colour, words and blocks follow one formula, written twice: `src/facts/flow.ts` and the shaders in `src/facts/hole.ts`. Change both together. The hole itself is in `src/facts/blackhole.ts`. `public/assets/images/hole.webp` is a still of it, shown until the 3D stands and wherever nothing may move; make it again when the look changes.

The facts page is one column of thin-lined sections: dates left, one line per entry, one typeface, no animation. The translator switch still changes its words, not its colours. `?view=facts` opens it directly and does not load the 3D.

### Contact in the header
On wide screens, "Email me" appears in the header once the opening's own button has scrolled away.

### The last block
The white block is Ishan: the piece that joins the two sides. His signature stands on its long faces while it waits over the gap. Once it lies in place only the top and the ends can be seen, so the name writes itself along the top, from left to right. Nobody steps on it before it is written and there has been a moment to read it. That is why the block is as deep as it is: on a thinner one the name could not be read from the opening. Its ends carry his initials, the logo, and so does every visible face when it stands as a cube in the other chapters.

The ink starts in the colour of the side it is read from and ends in the colour of the other one, and the top turns round with the reader. Where the block is too small on screen to read a name, as on phones, it carries the initials everywhere, in a bolder cut. There is no ink on it while it glows. With reduced motion the name is simply there. The mark is part of the block's own surface (`src/scene/mark.ts`), from outlines in `src/generated/marks.ts`. When the block, the bridge or the people change, make `gap.webp`, `og.jpg`, `og.png` and `work/bridge.jpg` again: they are photographs of them.

### People
Two of them carry the story. One from each side stands at the gap, 1.7 times as big as the others, and while the last block is missing both are furious at the same time: red face, brows down, shouting, stamping, fists in the air. When the block lands they stop at once and look at the name being written. Then they walk to each other, hug on the block for two seconds, let go and walk on over the bridge like everyone else. They stand at opposite corners of the gap, so the waiting block hides neither of them from either bank. Red is on the model only as their anger. Without motion they stand still: angry before, hugging beside the name after. They are part of the crowd's own mesh (`src/scene/people.ts`), so they cost no extra drawing step.

The others are small block figures that live on both banks. They step on and off at the last stone of the bridge, the one that stands on the ground, never higher up through the air. They queue a little behind the two until the last block is placed and signed and the hug is over, then cross, those who waited first, and the parcel each one carries takes the bridge's colour at that spot. They belong to the bridges in the opening, in contact and on the missing page. If nobody places the last block, it goes in by itself after nine seconds.

### Apps
Bachelor's work, so it weighs less than the rest: one line and a button, folded up until someone presses it or follows a link into it (Skills, the way here, a project page). It has no entry of its own in the menu; it counts as part of "Projects". The way here and the certificates have no entry either, and light none up. Folded up, the blocks pass it by. Opened, there are six tiles in one row, each with a line drawing that answers the pointer. The chosen tile fills with the text colour and its app opens below, as something to try where there is a demo. The blocks lie flat as the shelf under the tiles. On phones the row scrolls sideways. ShrinkPic works on a picture of the bridge itself.

### Line drawings
Hairline figures, in the text colour, for the six apps and the four smaller projects only. The big stories are told by the blocks.

### Tour
"Show me around" scrolls the page from chapter to chapter. Any key, touch or wheel ends it, and a stop button stays in view. It takes a place in the header that nobody needs meanwhile, that of "Email me", or on phones that of the black hole and the menu, so it never lies on the words of a chapter and nothing beside it moves. At the wall it looks at the other side for a moment, then returns to the side the reader chose. It passes the folded apps by.

### Missing page
An address that does not exist shows the bridge with its last block missing, and one way back to the start.

### Fallbacks
Without 3D the sections become plain text at their natural height, and controls that need the model go. Nothing has to fit in one window there, so nothing is left out. Readers who set much larger text in their browser get that same plain layout, with the links moved into the menu. Very low windows get it too. Without JavaScript both languages are shown one under the other, a text that is the same in both only once, and all six apps are open. Paper gets the plain layout in dark ink on white, without controls, and with the apps section only if the reader had opened it. Every chapter stands whole on one page, and the screen gets the reader's place back afterwards. From the facts view, paper gets the facts. Without 3D, with reduced motion or when motion is paused, the facts button swaps the views directly.

## Motion
Only position, scale and opacity move, and the colour of a skill while it dries. The tube and the rope are 3D. Feedback on a press takes 140 to 160ms, things that appear 220 to 320ms, the menu 380ms in and 300ms out. Curves: cubic-bezier(0.23, 1, 0.32, 1) for arriving, cubic-bezier(0.77, 0, 0.175, 1) for travelling. A button keeps its width when its words change.

## Do's and Don'ts
### Do:
- **Do** write every explanation twice, for business and for IT, with the same facts.
- **Do** let every movement be interrupted and reversed.
- **Do** show the finished state at once under reduced motion or when motion is paused.
- **Do** keep email and CV readable and clickable before any effect has loaded.

### Don't:
- **Don't** put text or controls on top of blocks.
- **Don't** add a third page colour to the full site. Paper is for the facts view only.
- **Don't** place a Hairline figure beside a project the blocks already tell.
- **Don't** use generated background patterns, glass panels, cards with shadows, or gradients on text and controls. The one light on the page colour is the only gradient.
- **Don't** show client counts, ratings, stock avatars or partner logos. Proof is a real fact with a source.
