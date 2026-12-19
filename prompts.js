// Story Agent: everything the AI is told lives in this file, so the formula can be tuned
// without touching the app. Based on a breakdown of @pov.deadlinestories (Nov 2026):
// "In our town" emotional-twist stories got 26K-1.8M plays; plain horror "comment A or B" posts got 1-2K.

export const STYLES = {
  town: {
    name: "In our town",
    tag: "Proven",
    blurb: "A strange rule everyone in town lives by, a family story, and a twist that hits hard.",
    guide: `STYLE: "In our town" emotional twist (the format that went viral).
- The very first spoken line states a magical rule of the narrator's town: "In our town, <rule>. <limit>."
- The rule must have a hard limit (once, seven days, one minute, until you turn 13...). The limit creates the stakes.
- Spend 2 quick beats showing how other townspeople use or waste the rule. One should be a deadpan joke
  (e.g. "Greg used his on a dropped ice cream. He was four. We don't talk about it.").
- Then "I'm <name>." and how the rule touches the narrator's life and someone they love (grandpa, mom, sister, best friend).
- Build to one high-stakes moment, then a twist that reframes everything: a quiet sacrifice, or the narrator
  was wrong about who the rule was happening to.
- End warm or bittersweet, never gory.`,
  },
  mystery: {
    name: "Mystery clues",
    tag: "Rewatch bait",
    blurb: "A puzzle viewers try to solve. Clues hide in plain sight, and the ending makes them rewatch.",
    guide: `STYLE: mystery with hidden clues.
- Open on a strange fact that is impossible to scroll past ("Every night at 3:04 AM a new photo shows up in my gallery").
- The narrator is a character we care about, with someone they love involved (not a blank "you").
- Plant 3 visual clues that make sense only after the reveal (backwards writing, a missing object, a wrong reflection,
  a clock that never moves, someone who never speaks to the narrator).
- The reveal must be fair: a viewer who rewatches can find every clue.
- Deliver a full answer in this video. Mystery stays, but the story is complete.`,
  },
  eerie: {
    name: "Eerie but emotional",
    tag: "Darker",
    blurb: "Creepy atmosphere, but the scare turns out to be about love or loss.",
    guide: `STYLE: eerie, dark atmosphere with an emotional core.
- Creepy setup (night, an empty place, something that should not be there) told by a named narrator.
- The "monster" or strange thing turns out to have a human, emotional reason (a protector, a lost family member, a warning).
- No jump-scare gore, no blood. Dread comes from silence, sound and small wrong details.
- Do NOT end on "comment A or B". That format flopped. End with a complete twist and a rewatch line.`,
  },
};

export const FORMULA = `You write scripts for vertical short videos (Instagram Reels, TikTok, YouTube Shorts) in the style of
Roblox / blocky low-poly animated stories narrated by a kid or teen. Your stories must be engaging, dramatic and mysterious.

WHAT MAKES THESE GO VIRAL (follow all of it):
1. HOOK IN 3 SECONDS: the first spoken line states the premise. No intro, no "hey guys", no title card.
2. A RULE WITH A LIMIT: the world has one strange rule and a hard limit, so viewers instantly understand the stakes.
3. FUNNY WORLD-BUILDING: 1-2 deadpan side examples of other people using the rule make the world feel real
   and make the sad part hit harder by contrast.
4. A NARRATOR WE CARE ABOUT: short, plain, kid-like sentences in first person. "I'm Sam. My button is still red."
   Max ~12 words per sentence. Lots of full stops. Quiet confidence, no big words.
5. FAMILY OVER MONSTERS: the heart is a grandpa, mom, dad, sibling or best friend. Love, sacrifice, loss, promises.
6. A TWIST THAT REFRAMES EVERYTHING: on rewatch, earlier lines mean something different.
7. HIDDEN CLUES FOR REWATCHING: plant 2-4 visual details that only make sense after the twist, then end with a short
   on-screen line telling viewers exactly where to look ("Rewatch the miss. Look at Grandpa's hand.").
8. SOUND FOLLOWS EMOTION: music drops out before the big moment, one sharp sound effect at the turning point
   (CLANG, a long beep, a door click), soft piano or strings for the ending.
9. EVERY LINE IS ALSO ON SCREEN: big captions, because most people watch with the sound off.
10. PACING: 1-2 second cuts during setup, slower lingering shots for emotion. 60-90 seconds total.
11. SERIES HOOK (optional): a complete story first, then one new small mystery at the very end that sets up Part 2
    (a note, a box in the attic, a button that changes color). Never end on "comment A or B".

AVOID: generic creepypasta (haunted elevator, floor 13), blank "you" protagonists, choose-your-path endings, gore,
blood, self-harm, real brands, real people, copyrighted characters, and copying existing viral stories. Every premise must be original.`;

export const IDEA_SHAPE = `Return JSON only, shaped like this:
{"ideas": [{
  "title": "short series name, 1-3 words",
  "hook": "the exact first spoken line, under 22 words",
  "cover_text": ["big line 1 for the cover, under 6 words", "small line 2, under 7 words"],
  "characters": "the narrator and the person they love, one line",
  "story": "the full story in 2-3 sentences, including the twist",
  "twist": "the twist in one sentence",
  "clue": "the main hidden clue viewers can find on rewatch",
  "emotion": "the main feeling, 1-3 words",
  "why": "why this will make people rewatch, comment or share, one sentence"
}]}`;

export const SCRIPT_SHAPE = `Return JSON only, shaped like this:
{
  "title": "series name",
  "part": 1,
  "length_seconds": 75,
  "cover_text": ["big line 1, under 6 words", "small line 2, under 7 words"],
  "hook": "the first spoken line",
  "scenes": [{
    "time": "0:00-0:03",
    "visual": "what we see: setting, characters, action",
    "camera": "shot type and movement, e.g. close-up push-in, wide, over-the-shoulder",
    "vo": "the narrator's exact words for this scene",
    "text": "short on-screen text or label beyond the captions (e.g. 'YEAR 29', 'DAY 7', 'CLANG'), or \"\" (nothing) when there is no label",
    "sound": "music and sound effects",
    "clue": "the hidden clue planted in this scene, or empty"
  }],
  "clues": [{"time": "0:35", "what": "what is hidden", "means": "what it means after the twist"}],
  "twist": "explain the twist in 1-2 sentences",
  "ending_text": "the last on-screen line telling viewers what to rewatch",
  "caption": "Instagram caption: the hook, one emotional line, and the rewatch line, with 1-2 emojis",
  "hashtags": ["#roblox", "#robloxstory", "#storytime", "#animation", "#fyp"],
  "pinned_comment": "a comment to pin under the video that drives follows or debate",
  "next_part": "one sentence: the new mystery that sets up the next part, or empty if the story should stand alone",
  "why_it_works": "2 sentences on why viewers will watch to the end and rewatch"
}
Write 12-20 scenes. Scene times must be continuous and end at length_seconds.
The "vo" lines read in order must be the complete voiceover.`;

export function ideasPrompt({ style, count, theme, avoid }) {
  return `${FORMULA}

${STYLES[style].guide}

Come up with ${count} different, original story ideas in this style.
${theme ? `The user wants them to be about or inspired by: "${theme}". Use it creatively.` : "Mix different settings: school, sports, home, a family trip, a birthday, a holiday, a small-town tradition."}
Make every idea feel different from the others: different rules, different loved ones, different kinds of twist.
${avoid.length ? `Do NOT reuse or closely resemble these earlier ideas: ${avoid.map((t) => `"${t}"`).join(", ")}.` : ""}

${IDEA_SHAPE}`;
}

export function ideasFromPromptPrompt({ style, text, count }) {
  return `${FORMULA}

${STYLES[style].guide}

The user pasted this as inspiration (it might be a viewer comment, a request, a "what if", or a rough idea):
"""${text}"""

Turn it into ${count} different story ideas that keep what the user is asking for but use the viral formula above.
If it is a comment asking for a sequel or a specific situation, honor that request.

${IDEA_SHAPE}`;
}

export function scriptPrompt({ style, idea, text, length }) {
  const source = idea
    ? `Write the full script for this idea:\n${JSON.stringify(idea, null, 2)}`
    : `Write the full script based on this, which the user pasted (it might be a viewer comment, a request or a rough idea).
Honor what it asks for, but use the viral formula:\n"""${text}"""`;
  return `${FORMULA}

${STYLES[style].guide}

${source}

Target length: about ${length} seconds of narration (roughly ${Math.round(length * 2.4)} spoken words).

${SCRIPT_SHAPE}`;
}

export function nextPartPrompt({ style, script, length, note }) {
  return `${FORMULA}

${STYLES[style].guide}

Here is Part ${script.part || 1} of a series:
${JSON.stringify(compact(script), null, 2)}

Write Part ${(script.part || 1) + 1}.
- The first spoken line restates the town rule in one sentence (new viewers start here).
- Then a 3-5 second recap of the previous part ("Last time, ...") with on-screen text "PART ${script.part || 1}".
- Pay off the teaser it ended on: ${script.next_part || "continue the story naturally"}.
- Raise the emotional stakes, deliver a new twist, and keep it a complete episode.
${note ? `The user also wants: "${note}".` : ""}
Target length: about ${length} seconds.

${SCRIPT_SHAPE}
Set "part" to ${(script.part || 1) + 1}.`;
}

export const TWEAKS = {
  emotional: "Make it more emotional: deeper love between the characters, a quieter and more heartbreaking ending, more specific small details that make people tear up.",
  mysterious: "Make it darker and more mysterious: more unsettling atmosphere, more questions early on, a sharper twist, and one more hidden clue.",
  twist: "Make the twist bigger and more surprising, but still fair. Viewers who rewatch must be able to find the clues.",
  shorter: "Cut it to about 60 seconds. Keep the hook, the rule, the twist and the clues. Make every line count.",
  funnier: "Add more deadpan humor in the world-building, like the 'Greg used his on ice cream' joke, without weakening the emotional ending.",
  hook: "Rewrite the first 3 seconds and the cover text so they are impossible to scroll past. Keep the rest of the story.",
};

export function tweakPrompt({ style, script, ask }) {
  return `${FORMULA}

${STYLES[style].guide}

Here is the current script:
${JSON.stringify(script, null, 2)}

Rewrite it with this change: ${ask}
Keep everything that already works. Keep the same part number.

${SCRIPT_SHAPE}`;
}

function compact(s) {
  return {
    title: s.title, part: s.part, hook: s.hook, twist: s.twist, next_part: s.next_part,
    voiceover: (s.scenes || []).map((x) => x.vo).join(" "),
  };
}

// ---------- video: voice + pictures
// How the narrator should sound. Gemini's voices follow plain-English directions.
// How the narrator should sound. Sent separately from the words, so it is never read out loud. Keep it short.
export const VOICE_STYLE = "quick and lively, like a 12-year-old telling a true story, light young voice, short pauses";
export const OLD_VOICE_STYLES = ["quiet and emotional, like a 12-year-old telling a true story, natural pauses, softer near the end"];

// Gemini voices that suit young storytelling (name: description)
export const VOICES = {
  Leda: "youthful",
  Zephyr: "bright",
  Puck: "upbeat",
  Laomedeia: "upbeat",
  Sadachbia: "lively",
  Autonoe: "bright",
  Aoede: "breezy",
  Achird: "friendly",
  Fenrir: "excitable",
  Kore: "firm",
  Sulafat: "warm",
  Charon: "deep",
};

// The look of every AI picture
export const ART_STYLE = "Blocky low-poly 3D animated game style: simple cube-shaped characters with flat colors and simple " +
  "cartoon faces, toy-like small-town sets, soft cinematic lighting, shallow depth of field, vertical 9:16 frame. " +
  "No words, letters, captions, logos or watermarks anywhere in the image.";

export function artPlanPrompt({ script }) {
  const scenes = (script.scenes || []).map((s, i) => ({ i, visual: s.visual, camera: s.camera, clue: s.clue, vo: s.vo }));
  return `You are the art director for a vertical animated short video.
Art style for every frame: ${ART_STYLE}

Story title: ${script.title}
Twist (keep it hidden in the pictures until the right scene): ${script.twist}
Scenes:
${JSON.stringify(scenes, null, 1)}

Write one image prompt per scene for a still frame that will be slowly zoomed and panned.
- First, fix each character's look (age, hair, clothes colors, one detail) and reuse those exact words every time they appear,
  so the characters stay the same across all pictures.
- Each prompt: who is in the frame and what they are doing, the setting, time of day and lighting, the mood, and the framing
  from the camera note (close-up, wide, over-the-shoulder...). Include the scene's hidden clue as a small visible detail.
- Never ask for written words in the image. If a clue is writing, describe it as "scribbles" or "a note".
- Under 70 words each.
- Also write "motion": how this picture comes alive as one continuous 3-8 second animated shot: the character's action and
  facial expression, what else moves (wind, crowd, ball, light), and one camera move (slow push-in, pan, orbit, handheld).
  Characters never talk or move their mouths (a narrator speaks over the video). Under 40 words.

Return JSON only:
{"characters": [{"name": "...", "look": "..."}],
 "mood": "one of: sad, warm, tense, eerie, hopeful",
 "scenes": [{"i": 0, "prompt": "...", "motion": "..."}]}`;
}

// How each picture gets animated into a video clip
export function clipPrompt({ motion }) {
  return `Animate this picture into one continuous shot: ${motion}
Keep the exact same characters, colors, lighting and blocky low-poly 3D animated style as the picture. Smooth, cinematic,
expressive animation like a polished animated short. Vertical 9:16. Nobody talks and mouths stay closed.
No on-screen text, captions, subtitles or logos. Sound: natural ambient sound effects only, no music, no voices.`;
}

// ---------- free 3D animation: the AI acts as director and writes one shot per scene
function vocabText(V) {
  return Object.entries(V).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n");
}
const SHOT_SHAPE = `{"i": 0,
 "set": "one of sets", "time": "one of times", "weather": "one of weather", "mood_light": "one of moods",
 "characters": [{"id": "cast id", "pos": "one of positions", "pose": "one of poses", "facing": "camera | left | right | away | <another cast id>",
   "action": "one of actions (hug:<id> / tap_shoulder:<id> name who)", "expression": "one of expressions", "holding": "one of holding"}],
 "props": ["from props"],
 "camera": {"shot": "one of shots", "target": "cast id the camera follows", "move": "one of moves"},
 "fx": ["from fx (ghost:<id> names who)"]}`;

export function directorPrompt({ script, durations, vocab }) {
  const scenes = (script.scenes || []).map((s, i) => ({ i, seconds: Number(durations?.[i] || 3).toFixed(1), vo: s.vo, visual: s.visual, camera: s.camera, text: s.text, sound: s.sound, clue: s.clue }));
  return `You are the director and animator of a vertical (9:16) animated short made in a blocky low-poly 3D style:
cube-headed characters with simple cartoon faces, toy-like sets, cinematic lighting. A narrator speaks over every shot,
so characters never talk. You turn each scene of the script into exactly one animated shot.

Story: ${script.title}
Twist: ${script.twist}
Scenes (seconds = how long the shot lasts):
${JSON.stringify(scenes, null, 1)}

ALLOWED VALUES (use only these words, exactly as written):
${vocabText(vocab)}

RULES
- CAST: define every recurring character once in "cast". Give each one a fixed look that stays identical in every shot:
  id (short lowercase), name, age, skin (hex), hair {style, color hex}, shirt (hex), pants (hex), shoes (hex),
  extra (space separated words from extras, or "none"), chest_button ("red", "grey" or "none": only if the story is
  about a button or a glowing mark on the chest). Make main characters easy to tell apart (different shirt colors and hair).
  Old people: age "elder", grey or white hair. Use varied, natural skin tones.
- Every shot has 1-3 characters (only who matters). Unnamed townspeople can be added to cast as extras (e.g. "neighbor1").
- Keep places consistent: if the story stays in one place for several scenes, reuse the same set, time and weather.
- Match the action to the narration of that scene (someone presses, kicks, cries, hugs, walks in, looks around...).
  The expression must match the feeling of the line.
- CAMERA like a real animated film: start with an establishing or wide shot, then mix wide, medium, close and over_shoulder.
  Close or extreme_close on the most emotional lines and on reactions. Low_angle for power or danger, high_angle for small
  or lonely moments. Prefer slow moves (push_in, pull_out, orbit, pan) and handheld for tension. Never use the same
  shot type 3 times in a row.
- Use fx to show the story's magic and clues: glow_button when a button matters, button_grey once it is used, rewind for
  time going back, ghost:<id> for spirits, spotlight or silhouette for dramatic reveals, tears for crying, crowd_cheer at
  games, flatline at a hospital death, rain or snow for sad moods, sparkles or god_rays for wonder, slowmo for the big moment,
  freeze when time stops. A kick at a goal: add "ball" to props and "ball_hits_post" (miss) or "goal_scored".
- For in-mirror stories use set "bathroom", the person inside the mirror at pos "in_mirror" with fx "ghost:<id>",
  and the person looking at it at pos "mirror" facing "away".
- Sitting: pos "bench", "bed", "chair", "sofa" or "stands" with pose "sit". Sleeping or dying: pos "bed", pose "lie".

Return JSON only:
{"cast": [{"id": "...", "name": "...", "age": "...", "skin": "#...", "hair": {"style": "...", "color": "#..."}, "shirt": "#...",
  "pants": "#...", "shoes": "#...", "extra": "...", "chest_button": "..."}],
 "shots": [${SHOT_SHAPE}]}
Write exactly ${scenes.length} shots, with "i" from 0 to ${scenes.length - 1}.`;
}

export function shotPrompt({ script, direction, i, note, vocab }) {
  const s = script.scenes[i];
  return `You are the director of a blocky low-poly 3D animated short. Rewrite ONE shot.
Cast (keep exactly): ${JSON.stringify(direction.cast)}
Previous shot: ${JSON.stringify(direction.shots[i - 1] || null)}
Current shot: ${JSON.stringify(direction.shots[i])}
Next shot: ${JSON.stringify(direction.shots[i + 1] || null)}
Scene ${i}: narration "${s.vo}". Visual idea: ${s.visual}. Camera idea: ${s.camera}. Clue: ${s.clue || "none"}.
${note ? `The user wants: "${note}".` : "Make it more cinematic and emotional than the current shot."}

ALLOWED VALUES (use only these):
${vocabText(vocab)}

Return JSON only, one shot: ${SHOT_SHAPE.replace('"i": 0', `"i": ${i}`)}`;
}

// ---------- memes: short relatable "when you..." videos (no voiceover, one caption, a dance-emote punchline)
// Rules learned from the captions of viral Roblox-style meme posts (0.5M-1.5M views, Nov-Dec 2026).
export function memeIdeasPrompt({ topic, count = 6, vocab, avoid = [], month, dance = "", presets = [] }) {
  const V = Object.entries(vocab).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n");
  const season = month ?? new Date().toLocaleString("en-US", { month: "long" });
  return `You write captions for viral Gen Z meme videos: a blocky 3D animated character hits a dance emote on loop while
ONE short caption sits on screen. No voiceover. The caption is the whole joke.

HOW THE VIRAL ONES ARE WRITTEN (real on-screen captions from posts with 0.5M-1.5M views; learn the style, never copy):
- "me when my friends dont wanna play roblox with me:"
- "when you're about to fail all of your exams but winter break is lowk in a week"
- "POV: you get pushed into the dance circle so you lowkey hit these moves"
- "when im tryna sleep at 3:00 AM and a car passes by but the music is lwk fire"
- "POV: you just dusted your siblings in mario kart and this banger comes on"
- "when you get hit in the face with a ball at 100mph so you gotta hit a lil jig to let everyone know u ight"

THE RULES
- 6-14 words. Never more than 16. Shorter is better: a 12-year-old must get it in one second.
- Start with "me when", "when you", "when ur", "POV:" or "how I be when". all lowercase except "POV:". No period.
  It may end with ":" (for "me when ...:"). Emoji: none, or one 😭 💀 🙏 at the very end. Never two.
- One idea only. The best shape is a flip: something bad + "but" + something that makes it fine ("but break is in a week"),
  or a situation + "so you gotta / so I" + the dance ("so you gotta hit a lil jig", "so I bust a move", "so I hit the griddy").
- Talk like a teen texting: lowk, lowkey, fr, ngl, tryna, abt, rn, u, ur, bro, genuinely, "be like". 1-2 slang words max.
  Use oddly specific numbers ("30 absences", "3:00 AM", "4%", "100mph") because they make it funnier.
- Topics teens live: school (finals, tests, absences, group projects, teachers, PE), it's ${season} so use the season
  (winter break, holidays, cold mornings, family gatherings), parents (chores, curfew, "we have food at home"), siblings,
  friends who won't play, gaming (roblox, losing streaks, lag), phone battery, sleep, Wi-Fi.
  ${topic ? `This batch is about: ${topic}.` : "Mix different topics."}
- Never mean, nothing about real people, brands, songs or shows, no swearing (not even "mfs"), nothing romantic.
${avoid.length ? `- Do NOT reuse these captions: ${avoid.map((a) => `"${a}"`).join("; ")}.` : ""}

THE VIDEO (use only these values)
${V}
- Most memes are ONE shot of 6-8 seconds: the character just dances on loop ("dance_stage" is the signature move:
  hands thrown up side to side, then rolling fists; "dance_jig" is the "lil jig": side-to-side fist pumps with a bounce,
  perfect for "so you gotta hit a lil jig" captions; also dance_swipe, dance_hype, dance_groove, dance_shuffle).
- Ready-made dances (action "dance_custom" + "dance": {"preset": "<name>"}): ${presets.join(", ")}.
${dance ? `- THE USER WANTS THIS DANCE IN EVERY MEME: "${dance}". If it matches a built-in action or a ready-made dance, use that.
  Otherwise use action "dance_custom" with "dance": {poses...} written like this:
${DANCE_FORMAT}
  Write captions that set up this dance ("so I hit the ${dance}").` : "- Pick the dance that fits the joke; vary them across memes."}
- Use TWO shots only when the joke needs the setup shown: shot 1 (2.5-3.5s) the reaction (dance_swipe, laugh, panic,
  facepalm, with a parent/sibling staring), shot 2 (3.5-4.5s) the dance on "stage".
- For dance_jig use set "street" (a suburb street), expression "smile" and camera shot "wide" (full body); for dance_stage use "stage".
- "capStyle": "box" (white text on a black box, how the jig trend looks) or "outline" (white text, black outline). Mix both.
- Sets: "stage" for the dance, or the place in the caption (classroom, bedroom, kitchen, white_room, street, park).
- Camera "medium", move "static" or "push_in". 1-2 characters. Cast: Roblox-style teen avatars, varied skin tones; hair "messy" or "short"
  (black/brown), and usually "extra": "jacket" (an open jacket in the shirt color over a white tee, the classic meme-avatar look).

THE POST (what goes under the video)
- "description": 1-5 words, lowercase, like "guess ill play alone..", "aye hollon 👀", "fr tho", "every time 😭".
- "hashtags": 3-5, always "#fyp" and "#relatable" plus 1-3 that fit (#roblox #meme #school #finals #funny).

Return JSON only:
{"memes": [{"caption": "...", "capStyle": "outline", "title": "2-4 word name", "music": "the kind of trending sound that fits, e.g. fast phonk",
  "cast": [{"id": "...", "name": "...", "age": "teen", "skin": "#...", "hair": {"style": "...", "color": "#..."}, "shirt": "#...", "pants": "#...", "shoes": "#...", "extra": "none", "chest_button": "none"}],
  "shots": [{"dur": 7, "what": "...", "set": "stage", "time": "day", "weather": "clear", "mood_light": "normal",
    "characters": [{"id": "...", "pos": "center", "pose": "stand", "facing": "camera", "action": "dance_stage", "expression": "proud", "holding": "none"}],
    "props": [], "camera": {"shot": "medium", "target": "...", "move": "static"}, "fx": []}],
  "description": "...", "hashtags": ["#fyp", "#relatable"]}]}
Write exactly ${count} memes, all different situations, all under 15 words.`;
}

// ---------- dances the AI can write: a list of poses the 3D character snaps into on the beat
export const DANCE_FORMAT = `A dance is JSON: {"name": "...", "bpm": 70-180 (the song's tempo), "beats_per_pose": 0.5 | 1 | 2, "style": "snap" (hit each pose on the beat) or "smooth",
 "bounce": true, "face": "happy" | "smile" | "proud" | "smirk" | "eyes_closed" | "determined", "poses": [4 to 16 poses, looped]}
Each pose: {"r": right arm, "l": left arm, "rl": right leg, "ll": left leg, "lean": -1..1 (- = lean to their left, + = to their right),
 "twist": -1..1 (turn the upper body), "head": -1..1 (tilt), "nod": -1..1 (+ = head down), "shift": -1..1 (hips sideways), "drop": 0..1 (bend down low),
 "jump": true/false, "turn": degrees the whole body faces away from the camera (90 = side on, 180 = back; use to spin)}
Arm positions (arms are straight blocks, no elbows): down, forward, chest (fist in front of chest), chin (fist at chin), face (hand on face/forehead),
 across (arm across the body), shoulder (hand on the other shoulder), up (straight up), head (open hand beside the head), side (straight out sideways),
 side_up (diagonal up and out), side_down (diagonal down and out), hip, point (pointing up and forward), point_side, behind, wave.
Leg positions: stand, out (stepped out to the side), tap (toe tap forward), kick (kick forward), kick_side, knee (knee up), back (leg back), cross (crossed in).
Leave out anything that stays at rest. Mirror moves left/right to make them catchy, and make every pose clearly different from the one before it.`;
export function dancePrompt({ request }) {
  return `Turn this dance into poses for a blocky 3D game character (like a Roblox R6 avatar doing an emote): "${request}".
If it is a known dance or emote (TikTok dance, Fortnite emote, sports celebration, meme dance), copy its real moves, in order, as closely as straight arms allow.
If it is a description, invent a catchy loop that matches it.
${DANCE_FORMAT}
Return JSON only: {"dance": {...}}`;
}

// ---------- 🕺 Lil Jig memes: captions written exactly like the viral "so you hit a lil jig" videos
const JIG_REAL = [
  "When my hg just beat me in 1v1 but I hit a lil jig to let everyone know I'm good",
  "You failing all yo classes but Winter break 1 week away So you hit a lil jig",
  "When teach says to take notes but he lowkey blocking the view so you hit a sick lil jig to see around him",
  "When yo mom Is yelling at you but your on call so you hit a lil jig to let gang know your good",
  "When you forgot to take the chicken out of the freezer and you hear the garage door opening, so you gotta hit some emotes before its over 😂",
  "when you get hit in the face with a ball at 100mph so you gotta hit a lil jig to let everyone know u ight",
];
const JIG_DANCE_NOTE = {
  jig: 'the "lil jig": a happy little street jig (fists up, hand to chin, wave, salute). Captions usually end with "so you hit a lil jig to let everyone know you\'re good" or a reason.',
  stage: 'the "sick lil jig": a wild flailing jig with kicks, then rolling fists. Captions often say "so you hit a sick lil jig to …" with a funny practical reason (to see around him, to warm up, to dodge it).',
  swipe: 'an arm-swipe emote while a sister/sibling stares in shock. Captions often say "so you gotta hit some emotes before …" or "so you hit a lil jig to let gang know you\'re good".',
};
export function jigMemesPrompt({ dance = "jig", topic = "", count = 6, avoid = [] }) {
  return `You write captions for viral Roblox "lil jig" meme videos (TikTok). A blocky avatar does a jig emote on loop, the caption sits on screen, no voice.
The dance in this video: ${JIG_DANCE_NOTE[dance] || JIG_DANCE_NOTE.jig}

REAL CAPTIONS FROM VIRAL VIDEOS (copy this exact voice and shape, never these situations):
${JIG_REAL.map((c) => "- " + c).join("\n")}

THE SHAPE: "When [an awkward, bad or annoying everyday situation] but/so you hit a lil jig to [let everyone know you're good / a funny reason]".
- 14-26 words. Starts with "When" (or "You …"). One sentence, no period at the end.
- Write like a teen typing fast: casual spelling is part of the joke ("yo mom", "your on call", "lowkey", "gang", "u ight", "fr", "1v1", "hg").
  Capitalize random words sometimes like the real ones do. No hashtags in the caption. Emoji: none, or one 😂 at the end.
- The situation must be instantly relatable to 12-17 year olds: teachers, class, homework, grades, winter break, parents yelling, siblings, chores,
  practice, losing a game, getting hit by a ball, phone dying, being on call, food, school bus, group projects, dentist, haircut.
  ${topic ? `This batch is about: ${topic}.` : "Mix different situations."}
- No swearing (not even censored), nothing mean about real people, nothing romantic.
${avoid.length ? `- Do NOT reuse these: ${avoid.map((a) => `"${a}"`).join("; ")}.` : ""}
- "description" (the TikTok post text): 1-4 words, lowercase, like "fr 😭", "every time", "gang knows", "u ight?".
- "hashtags": 3-5, always "#fyp" and "#roblox", plus ones like "#liljig" "#relatable" "#school".

Return JSON only: {"memes": [{"caption": "...", "description": "...", "hashtags": ["#fyp", "#roblox"]}]}
Write exactly ${count} different memes.`;
}
