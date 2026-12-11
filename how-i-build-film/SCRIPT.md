# "One Click": script v0.2

An animated film for Sumanth Kumar's portfolio, about 2:15 long, showing how an idea becomes a real product: **Sketch → Design → Build → Launch**. The words are plain so anyone can follow, but it is directed like a film, not a slideshow.

- **Narrator:** S2-K1, the droid from the portfolio's chat window. It becomes a small white pixel droid that floats and gives off a soft glow.
- **Hero:** Sumanth, as a pixel character made from his About portrait: black wavy hair, short goatee, black hoodie with drawstrings. He acts but never speaks.
- **Look:** a 2.5D pixel diorama. Flat pixel characters stand in a lit, fogged, fully 3D miniature world. The camera looks down from high, a tilt-shift lens makes the world look like a tabletop model, and every lamp casts real shadows.
- **Format:** 1920×1080, English voice. Subtitles are burned in and also exported as `.srt`.

Changes from v0.1:
- **New style.** You asked for detailed scenery and cinema-grade camera work. The screen-recording style could only show app windows; this style gives real places, weather, light and a camera that can fly, crane and dive.
- **Screens still appear,** as glowing monitors and phones inside the world.

---

## 1. What the research says, and how this script uses it

| Lesson | Where it comes from | How it's used here |
|---|---|---|
| **Pattern interrupt, then open loop.** Break the viewer's autopilot in the first 1–3 seconds with something unexpected, then ask a question that only the end answers. | Studies of short-form video hooks (OpusClip, captions.ai) | Second 0: lightning reveals a whole miniature town. Second 2: the camera dives into one lit window, where a cursor shakes over a **DEPLOY** button. Will it work? The answer comes at 1:40. |
| **Start in the middle.** A cold open drops us into a moment of trouble and should match the rest of the film in tone. Action alone isn't enough; it needs meaning. | In medias res and cold-open writing guides (No Film School, Celtx, Final Draft) | We open at the riskiest moment of the whole process, the launch, then rewind to show how we got there. |
| **A narrator who knows it's a story** can break the rules for fun, as long as it serves the story. | The narration in *Spider-Man: Into the Spider-Verse* | S2-K1 stops the hook itself: "Wait… let me start from the beginning," and the whole world rewinds. |
| **Pictures, colour and music instead of explaining**, with objects planted early that pay off later. | Pixar's *Up* (the "Married Life" montage) and *WALL·E* | The paper menus planted in the café pay off at the end: the printer gathers dust and a cat sleeps on it. No one says it out loud. |
| **Every shot size and angle has a job.** Wide shots say where we are, medium shots show people together, close-ups show feelings, a low angle gives power, a tilted (Dutch) angle shows unease, an over-the-shoulder shot puts us in someone's place. Shooting everything at eye level makes a film flat. | Cinematography guides (StudioBinder, Celtx, Adorama, Shotkit) | Every shot in section 5 names its size, angle and move, and why. The film uses 13 kinds of camera move. |
| **A colour script.** Plan the colour scene by scene so the mood follows the story. Desaturated colour reads as low, saturated as high. | Pixar colour scripts (TED, StudioBinder, Blender Studio) | Each place has one light key and one fog colour (section 4). The colour drains during the failed test and floods back when it's fixed. |
| **Match cuts carry the eye across a cut.** Line up a shape in one shot with a shape in the next, use whip pans to hide cuts, and back each transition with sound. | Editing of *Spider-Verse* and Edgar Wright (School of Motion, StudioBinder, Art of the Cut) | Paper sketches rise into buildings. The camera dives through a monitor into the engine room. A lever pulled underground flips phones in the café. The hook framing comes back exactly at the launch. |
| **Simplify honestly: one idea at a time, metaphors first.** | Kurzgesagt's process ("lies-to-children" simplifications, many script drafts, picking visual metaphors) | The app is drawn as a little town. Screens are buildings, the user's path is a street, the database is a vault. One metaphor carries the whole film. |
| **Detail fades with distance.** Near things are sharp and fully shaded, far things are pale and simple. Overlapping layers, dust, rain and falling leaves near the lens sell depth. | Pixel-art background guides (Slynyrd Pixelblog, Unity 2D lighting) | Every set has a foreground layer (rain on glass, palm leaves, steam from chai), a detailed middle, and a soft far layer (sea mist, hills). |
| **Diorama staging.** Pixel characters in a lit 3D model, a high camera, tilt-shift focus, and big camera swings saved for key events. | HD-2D developer interviews (Unreal Engine; Famitsu via Nintendo Life) | A calm, high camera for travel. Big rotations only twice: the sketches rising into buildings, and the launch pull-back. |

Sources are listed at the end.

---

## 2. The idea

Three ways to tell it:

1. **Start at the launch, rewind, catch up (chosen).** Open on the riskiest second, the launch click. The narrator rewinds to the beginning, and the film runs through the four steps until it reaches that click again.
   - **Strength:** a hook with real stakes and a question that pays off.
   - **Why it fits:** launching really is the scariest part of making a product.
2. **A menu of places.** A top-down map of the four steps; the camera dives into each one and pulls back out. It's clear, but it has no tension, and it's a list, not a story.
3. **A day in the town.** One street from dawn to night, with each hour as a step. It has lots of atmosphere, but time of day hides the process.

**Logline:** On a monsoon night, Sumanth's cursor hovers over Deploy. To show why he isn't scared, his droid rewinds to the morning a café owner's paper menus started it all.

**Arc:**
- **Setup:** the click, the rewind, the café's problem.
- **Turn:** the beautiful design fails its first real test; one small move fixes it.
- **Ending:** the same click again, now earned, and the whole town lights up.

**Motifs:**
- **S2-K1's glow is a meter.** It dims when things go wrong and blazes at launch.
- **Paper menus.** They pile up, topple, and end up under a sleeping cat.
- **The lit window.** One in the hook; hundreds at the end.

---

## 3. The characters

| Character | Look | Acting |
|---|---|---|
| **Sumanth** | Pixel sprite from the About portrait: black wavy hair, short goatee, warm brown skin, black hoodie with white drawstrings | Calm, focused, a small smile when it works. Keeps his hood down. Leans in when thinking. Acts through his posture. |
| **S2-K1** | The chat droid: a round white body, two black oval eyes, a soft glow that lights the floor around it. Floats about a hand's height above the ground. | Expressive and a bit nervous. Covers its eyes, cheers, bonks things. Its glow is its mood. It talks with the site's real droid beeps between lines. |
| **The café owner** | A woman in her 40s, cotton saree, reading glasses on a cord, pen behind her ear | Tired at the start, sceptical at the test, delighted at the end. Speaks only in dialogue boxes. |

The café, its street and the town are made up for the film. eMenu is Sumanth's real product.

---

## 4. Places and colour script

| # | Place | Light key | Fog | Detail that makes it feel real |
|---|---|---|---|---|
| A | **The studio, monsoon night.** A rooftop room above the street. | Cold blue night, with the monitor's glow and an amber desk lamp | Deep blue | Rain running down the window glass; lightning on the clay-tile roofs below; stickers on the laptop; a steel tumbler of filter coffee; a phone face-down; a sleeping street below with one scooter. |
| B | **The café street, morning.** A coastal street with red clay-tile roofs. | Low pink-gold sun | Pale peach sea mist | Coconut palms; fishing boats on a grey-green sea; a hand-painted café sign; a chalkboard; a bicycle with a milk can; crows on the wires. |
| C | **Inside the café.** | Shafts of sun through wooden shutters | Warm dust | Floating dust; ceiling fan shadows; a printer coughing out menus; menus with prices crossed out; a bell over the door; steam from coffee. |
| D | **The sketch: a white-box town.** The sketches stand up as buildings. | Flat, even grey daylight | Cool grey | Pencil lines still visible on the walls; sticky notes as signboards; dotted-line streets. |
| E | **The designed town, golden hour.** The same town, now coloured. | Warm low sun, long shadows | Amber | Awnings, real food photos as banners, lanterns, painted type on signs. The "Edit prices" office hides in a back alley. |
| F | **The engine room under the town, night.** | Teal key with amber lamps | Dark teal | Brass levers; pipes carrying price tags; a glowing database vault; a row of test lamps; dripping water. |
| G | **The whole coast at dawn.** | Night turning to dawn; hundreds of warm windows | Blue going to pink | A lighthouse beam; boat lamps on the water; café windows and phones lighting up one by one. |

**Colour arc:**
- Blue night (hook).
- Gold morning (the problem).
- Grey (sketch).
- Full colour (design).
- **The colour drains at the failed test, then floods back.**
- Teal night (build).
- Blue night (the click), then dawn across the whole map (launch).

---

## 5. The script, shot by shot

Notes on the tables:
- **Size:** ECU = extreme close-up, CU = close-up, MS = medium shot, WS = wide shot, EWS = extreme wide shot. OTS = over-the-shoulder.
- **Times** are targets. They'll be locked to the voice and the music beat in the treatment.
- **⚑** marks a claim Sumanth needs to confirm.

### Act 0 · The hook (0:00–0:15)

| # | Time | Shot | Picture | Why this shot |
|---|---|---|---|---|
| 1 | 0:00–0:02 | EWS, very high, from far away; fast dive | Black. **Lightning.** For one flash we see a whole miniature coastal town in the rain, hundreds of tiny clay-tile roofs and one lit window. Thunder. The camera **dives** at that window. | The surprise in the first second: a whole world, instantly, with one place to look. |
| 2 | 0:02–0:06 | ECU, low angle, lit from below by the screen | Through the glass: Sumanth's face lit by the monitor. Reflected in his eyes and on the screen: **DEPLOY TO PRODUCTION?** The cursor trembles over the button. A heartbeat kick drum. | Stakes and a person in one frame. The low angle and light from below make it tense. |
| 3 | 0:06–0:10 | OTS, high three-quarter view from behind Sumanth; slow push | The monitor, the rain-streaked window, the sleeping street below. S2-K1 floats in, glowing dim blue, and **covers its eyes**. The cursor sinks toward the button… | Puts us in his chair. The town below shows what's at stake. |

> **S2-K1** *(whispering)*: One click… and every café on this street goes live. If it breaks, it breaks in front of everyone.

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 4 | 0:10–0:15 | Freeze, then a rising pull-back while time runs backwards | Just before the click, S2-K1 **pops out its arms: "Wait!"** Everything freezes, then **rewinds**: rain falls up, lightning un-strikes, the camera pulls back out of the window into the sky, and night spins back into morning. Title card: **ONE CLICK**, with *From an idea to people's phones* beneath it. | The narrator breaks the moment on purpose, which is the open loop. The rewind is the film's own transition. |

> **S2-K1**: Wait, wait. You don't just *click*. Let me start from the beginning.

### Act 1 · The problem (0:15–0:35)

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 5 | 0:15–0:21 | EWS, high and far, slow push, sharp focus on one café | The same street in morning light: palms, boats, sea mist, and one café with a hand-painted sign. Steam rises from its chimney. | Says where we are. The miniature look makes one small café feel precious. |
| 6 | 0:21–0:28 | MS, high three-quarter view, slow drift | Inside: sun through the shutters, dust in the air. The owner crosses out prices with a pen. The printer coughs out a stack; the stack topples. Her dialogue box types: | Shows the problem without explaining it. |

> **Owner** *(dialogue box, typed)*: "Prices changed. **Again.** Reprint all of them… again?"

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 7 | 0:28–0:35 | The camera dives low and close; CU on Sumanth at a corner table | Sumanth with chai. He picks up a fallen menu, looks at it, then at his phone. **S2-K1's glow warms from blue to gold**: an idea. Two paper notes float up: **OWNER · change a price in 10 seconds** and **GUEST · scan, browse, choose**. | The close-up is where the idea is born. Ending on people, not features, is the first lesson. |

> **S2-K1**: Good products don't start with code. They start with a problem, and the people who have it.

### Act 2 · The four steps (0:35–1:40)

**I · SKETCH** (0:35–0:53)

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 8 | 0:35–0:41 | Top-down, straight overhead; chapter card **I · SKETCH** | Sumanth's desk, seen like a board game. Pencil wireframes: a scan screen, the menu, a dish page, the price editor. S2-K1 drags string between sticky notes to join them into a path. | Top-down means "this is a plan." |
| 9 | 0:41–0:53 | **Signature move:** the camera tilts from top-down into the three-quarter view as the paper **stands up into buildings**; then a sideways tracking shot | The sketches rise from the paper as grey white-box buildings with pencil lines still on them. The path becomes a street. S2-K1 rolls along it from "Scan Gate" to "Menu Hall" to "Dish House". Sumanth picks one building up and moves it. | The film's one big metaphor: the app is a little town, screens are buildings, the path is a street. Everyone understands a street. |

> **S2-K1**: Step one: sketch. Every screen is a box. The path between them is a street.
>
> **S2-K1**: Sketches are cheap. Moving a box today takes seconds. Moving it in finished code takes days.

**II · DESIGN** (0:53–1:16)

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 10 | 0:53–0:59 | The camera cranes up; chapter card **II · DESIGN** | A wave of colour rolls across the grey town in golden light: paint, awnings, food photos on banners, lanterns, painted signs. | The change of colour *is* the step. |

> **S2-K1**: Step two: design. Colour, type and real photos, so it feels right the moment it opens.

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 11 | 0:59–1:04 | MS, three-quarter view, near-static drift | The café owner walks into the coloured town holding the prototype, ready to test. Sumanth and S2-K1 watch from a doorway. | Two parties on one stage: the maker and the user. |

> **S2-K1**: Then a real person tries it, before a single line of code.

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 12 | 1:04–1:10 | **The turn.** The camera tilts (Dutch angle); focus racks to the far alley | She wanders: Menu Hall, then the Settings tower, then back again. **The colour drains**, light rain starts, the **music cuts out**, and **S2-K1's glow sinks to a flicker**. The focus pulls past her to the "Edit prices" office, hidden three alleys deep. Her dialogue box: | Silence and grey make the failure felt. The tilt says something is wrong. |

> **Owner**: "…Where do I change a price?"
>
> **S2-K1** *(quietly)*: And very often, the first tester can't find the one thing she came for.

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 13 | 1:10–1:16 | Low angle, looking up at Sumanth (a moment of power), then a quick wide | Sumanth lifts the Price Office out of its alley like a toy and sets it at the town gate. She taps it at once. **The colour floods back**, the sun breaks through, and S2-K1 blazes and cheers. | The low angle gives the maker a heroic moment. The fix is small and physical, so anyone can see it. |

> **Owner**: "Oh! That's it?"
>
> **S2-K1**: One small move, and it just works. That's why you test early.

**III · BUILD** (1:16–1:40)

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 14 | 1:16–1:24 | A push into the studio monitor's glow, then **through it**; inside, an orbit halfway around the machine. Chapter card **III · BUILD** | Night and rain again in the studio. The camera passes through the screen into an **engine room under the town**: brass levers, pipes carrying price tags, a glowing database vault, a conveyor. | Going through the screen is a match cut to inside the app. The orbit shows the machine from every side. |

> **S2-K1**: Step three: build. The design becomes real code: a web app, wired to a database. ⚑

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 15 | 1:24–1:31 | **Cross-cut:** CU on a lever underground, then WS of the café above | Sumanth pulls the lever marked **₹180 → ₹200**. Cut up to the café: three phones on three tables flip to **₹200** at once, and each screen throws a little shadow as it lights. | Cause below, effect above. The cut is the explanation. |

> **S2-K1**: Change a price once, and every phone in the café updates together.

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 16 | 1:31–1:40 | Sideways tracking shot along a row of test lamps | Lamps light green one by one, each with a small bell. One flickers amber; S2-K1 bonks it and it turns green. That's the one joke, short enough to read at a glance. | The test lamps are the "tests" metaphor, and the joke keeps it human. |

> **S2-K1**: Then tests check every screen, so nothing breaks when real people arrive.

### Act 3 · One click (1:40–2:02)

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 17 | 1:40–1:46 | **The hook framing returns exactly:** OTS from behind Sumanth, slow push | Night, rain, the DEPLOY button. This time S2-K1 **does not** cover its eyes; its glow is steady. **Silence**: just rain. | The open loop closes. The same shot, changed, shows how far we've come. |

> **S2-K1**: Which brings us back to tonight.

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 18 | 1:46–1:56 | **The big shot:** a rising pull-back out of the window, a half turn, up to the whole coast | *Click.* The first sound after the silence is the button. Then **lights pop on one by one across the town**: café windows, phones in guests' hands, boat lamps, the lighthouse. The rain stops and dawn breaks pink on the horizon. The full theme plays. | The answer to the hook, made as big as possible. Each light is a person using it. |

> **S2-K1**: Live. Guests just scan, and browse.
>
> **S2-K1**: That idea became eMenu, the menu platform Sumanth founded. ⚑

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 19 | 1:56–2:02 | **The café returns in shot 6's framing**, now changed | Morning. The owner changes a price on her phone in seconds and smiles. The printer sits dusty, **with a cat asleep on it**. | The planted paper pays off. The same framing, changed, says "it worked" without words. |

> **S2-K1**: And launch isn't the end. Real people show you what to build next, and the loop starts again.

### Coda (2:02–2:15)

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 20 | 2:02–2:08 | EWS, very high, a slow pass over the map | The camera glides over three other landmarks on the coast:<br>• a shopfront (**website**)<br>• a phone-shaped lighthouse with a "Live on Google Play" pennant (**Android app** ⚑)<br>• a water-wheel machine that turns by itself (**AI automation**) | Shows the scale: the same process for any product. |

> **S2-K1**: Websites, Android apps, AI automations. The same four steps, every time.

| # | Time | Shot | Picture | Why |
|---|---|---|---|---|
| 21 | 2:08–2:15 | MS in the studio in morning light, then a slow push into the monitor; title card | Sumanth stretches. S2-K1 floats to the monitor, which shows his portfolio with the chat open. A dialogue box, like a game's save screen: **"Got an idea? ▸ Start a new one"**. The title card: **SUMANTH KUMAR** · Sketch · Design · Build · Launch. | The film ends where the viewer is: on his site, with the chat waiting. |

> **S2-K1**: Got an idea of your own? Tell me about it, or just say hello to Sumanth. *(beep!)*

---

## 6. Camera moves used (13)

1. The fast dive (1)
2. Extreme close-up with light from below (2)
3. Over-the-shoulder push (3, 17)
4. Freeze and rewind (4)
5. Very high wide push with tilt-shift focus (5)
6. Three-quarter drift (6, 11)
7. Dive in close (7)
8. Top-down (8)
9. Top-down tilting into the three-quarter view as the buildings rise (9)
10. Crane up (10)
11. Dutch angle with a rack focus (12)
12. Low hero angle (13)
13. Push through the screen, then an orbit (14), plus cross-cut cause and effect (15), sideways tracking (9, 16), the rising pull-back with a half turn (18), the same framing returning changed (17, 19), and a very high pass over the map (20)

**Transitions are made from the world itself:**
- the lightning dive
- the time rewind
- paper standing up into buildings
- colour sweeping in and draining out
- passing through the monitor
- the lever-to-phones cut
- the lights popping on

There are no plain cross-fades.

---

## 7. Sound

- **Music:** an original score. A small folk band sets the coastal Indian mood: bansuri-style flute, a hand drum, a plucked string, a soft harmonium-like pad. A **chiptune voice for S2-K1** answers the band. Each chapter adds one instrument, and the full theme plays only at the launch.
- **Two real silences:**
  - the failed test (only rain)
  - the second before the click (only rain)
- **The first sound after each silence:** the owner's "…Where?" chime, and the click itself.
- **Sound across cuts:**
  - The thunder runs over the dive into the window.
  - The café bell leads into shot 6 before the picture arrives.
  - The engine room's hum starts under the monitor push.
  - The rain from the click runs into the dawn.
- **Effects that match their materials:**
  - wooden floor and clay-tile footsteps
  - the printer coughing and paper sliding
  - pencil on paper
  - brass levers and pipes
  - test-lamp bells
  - S2-K1's real portfolio beeps
  - a soft chime when a dialogue box opens
- **Voice:** S2-K1 speaks as a warm storyteller, a little slow. The owner's lines are typed in dialogue boxes, not voiced.

## 8. What the viewer should remember

1. Start with the problem and the people, not the features.
2. Sketch first: changes are cheap on paper and expensive in code.
3. Test with a real person before building.
4. Build it for real, test it, then launch.
5. Launch begins the next loop.

## 9. Open questions for Sumanth

1. **eMenu (⚑):** is it fine to end with "That idea became eMenu"? The café in the film is made up and stands for the kind of problem eMenu solves. Is "a web app, wired to a database" the right way to describe it?
2. **"Live on Google Play" (⚑):** can the Android landmark carry that pennant, pointing at Mirchi35 Studio, or should it stay generic?
3. **S2-K1's voice:** ElevenLabs, as in the architects film, needs its connector signed in again in your claude.ai connector settings. The other choice is a free offline voice (Kokoro). Which do you want?
4. **Size of the job:** seven built places at about 2:15 is a large production; the library itself warns that films past 2–3 minutes cost a lot more time. Shall I keep all seven places, or merge the sketch and design towns into one set that changes colour? That would save about a fifth of the work.
5. **A vertical cut** (9:16, about 45 s, hook plus launch) for Reels and Shorts: yes or no?

---

## Sources

- Cold opens and hooks: [No Film School: movie openings that hook](https://nofilmschool.com/movie-openings-that-hook-audiences-instantly) · [No Film School: in medias res](https://nofilmschool.com/In-Media-Res-examples) · [Celtx: how to write a cold open](https://blog.celtx.com/how-to-write-a-cold-open/) · [Final Draft: cold open](https://www.finaldraft.com/blog/how-to-write-a-cold-open-in-your-script) · [OpusClip: the science of hooks](https://www.opus.pro/blog/the-science-of-hooks) · [captions.ai: video hooks](https://captions.ai/blog/video-hooks-how-to-write-a-scroll-stopping-opening)
- Shot sizes and angles: [StudioBinder: camera angles](https://www.studiobinder.com/blog/types-of-camera-shot-angles-in-film/) · [Celtx: camera angles](https://blog.celtx.com/types-of-camera-angles-guide/) · [Adorama: types of shots](https://www.adorama.com/alc/types-of-shots-for-filmmakers/) · [Shotkit: camera shots and angles](https://shotkit.com/camera-shots-angles/) · [Descript: types of shots](https://www.descript.com/blog/article/types-of-shots-pieced-together-unfolding-the-story-before-your-eyes)
- Pixar openings and colour: [No Film School: Up's opening montage](https://nofilmschool.com/up-opening-scene-montage) · [Up opening sequence (Wikipedia)](https://wikipedia.com/wiki/Up_opening_sequence) · [Wozny: emotion without dialogue in Up](https://studentjournals.shu.ac.uk/index.php/enquiry/article/view/125) · [TED: how colour tells a story](https://www.ted.com/ideas/how-color-helps-a-movie-tell-its-story/) · [StudioBinder: colour script](https://www.studiobinder.com/blog/what-is-a-color-script-definition/) · [Blender Studio: colour scripting](https://studio.blender.org/blog/color-scripting/)
- Editing and transitions: [School of Motion: match cuts](https://www.schoolofmotion.com/blog/match-cuts) · [StudioBinder: match cut](https://www.studiobinder.com/blog/match-cut/) · [Art of the Cut: Across the Spider-Verse](https://aotc.borisfx.com/art-of-the-cut/spider-man-across-the-spider-verse) · [StudioBinder: whip pan](https://www.studiobinder.com/blog/swish-pan-whip-pan-definition-film/) · [Edgar Wright's transitions](https://generic.wordpress.soton.ac.uk/dpty2/2018/01/03/edgar-wright-is-the-master-of-transitions) · [Slashfilm: Spider-Verse narration tradition](https://www.slashfilm.com/1304817/across-the-spider-verse-continues-underrated-spider-man-tradition)
- Diorama staging and pixel scenery: [Unreal Engine: Octopath Traveler II interview](https://www.unrealengine.com/developer-interviews/octopath-traveler-ii-builds-a-bigger-bolder-world-in-its-stunning-hd-2d-style) · [Nintendo Life: Octopath II visuals](https://www.nintendolife.com/news/2022/10/octopath-traveler-ii-devs-aimed-to-make-its-hd-2d-visuals-picture-perfect) · [80.lv: cinematic pixel art in FF Resonance](https://80.lv/articles/interview-how-final-fantasy-resonance-turns-hd-2d-pixel-art-into-a-cinematic-experience/) · [Slynyrd: landscape backgrounds](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds) · [Slynyrd: parallax scrolling](https://www.slynyrd.com/blog/2019/11/12/pixelblog-23-parallax-scrolling) · [Unity: 2D lights for mood](https://unity.com/en/how-to/use-2d-lights-unity-set-mood)
- Teaching through animation: [Kurzgesagt: our video process](https://kurzgesagt.org/youtube/) · [Kurzgesagt talk at CERN (PDF)](https://indico.cern.ch/event/914586/sessions/348932/attachments/2160174/3644471/Kurzgesagt.pdf)
