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

// ---------- memes: short relatable "When you..." videos (no voiceover, one caption, a dance-emote punchline)
export function memeIdeasPrompt({ topic, count = 6, vocab, avoid = [] }) {
  const V = Object.entries(vocab).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n");
  return `You write viral relatable POV memes for TikTok and Reels, animated with blocky low-poly 3D characters
(the style of popular Roblox-animation meme accounts, but original characters). Each meme is ONE caption on screen for
the whole video, plus a 6-9 second animation of 2 (sometimes 3) shots. No voiceover; it plays over a trending song.

WHAT MAKES THEM WORK (from a meme that took off):
"When you forgot to take the chicken out of the freezer and you hear the garage door opening, so you gotta hit some
emotes before its over 😂"
 shot 1 (3.5s): white_room, the kid laughing nervously into his hand while his sister stares, shocked
 shot 2 (4s): stage, the kid hits a hype dance emote like nothing matters
The caption sets up a tiny, extremely relatable moment of doom; the punchline is an absurd reaction (almost always
"so I gotta hit some emotes", dancing, flexing, or acting unbothered) that the animation shows.

RULES FOR THE CAPTION
- Starts with "When you", "When your", "POV:", "Me when" or "That moment when". 15-35 words, casual texting voice,
  lowercase is fine, no period at the end, ends with ONE emoji (😂, 💀, 😭 or 🙏).
- Relatable for 12-17 year olds: parents, chores, school, teachers, homework, siblings, group chats, phone battery,
  gaming, sports practice, family events, cousins, Wi-Fi, report cards, curfew.
- The joke is the reaction. Never mean, never about real people, brands or shows, no swearing, nothing romantic.
${topic ? `- Theme for this batch: ${topic}.` : ""}
${avoid.length ? `- Do NOT reuse these earlier captions: ${avoid.map((a) => `"${a}"`).join("; ")}.` : ""}

RULES FOR THE SHOTS (use only these values)
${V}
- Shot 1 shows the situation/reaction (white_room, a house set, classroom, kitchen...): laugh, panic, hands_on_head,
  shocked or scared faces, a parent or sibling staring. Shot 2 (and 3) is the punchline, usually on "stage" with a dance
  emote (dance_hype, dance_robot, dance_shuffle, dance_floss, dance_wave, dance_groove, dance_spin, dance_pop) or flex.
- Each shot: "dur" 2.5-5 seconds, 1-2 characters, camera "medium" or "close" (sometimes "wide"), move push_in, handheld,
  orbit or static. Total 6-9 seconds.
- "what": one short line describing the shot.
- Cast: 1-3 recurring characters with fixed looks (teens and adults, bright outfit colors, varied skin tones and hair).

Return JSON only:
{"memes": [{"caption": "...", "title": "2-4 word name", "music": "the kind of trending song that fits, e.g. upbeat meme phonk",
  "cast": [{"id": "...", "name": "...", "age": "teen", "skin": "#...", "hair": {"style": "...", "color": "#..."}, "shirt": "#...", "pants": "#...", "shoes": "#...", "extra": "none", "chest_button": "none"}],
  "shots": [{"dur": 3.5, "what": "...", "set": "...", "time": "day", "weather": "clear", "mood_light": "normal",
    "characters": [{"id": "...", "pos": "center", "pose": "stand", "facing": "camera", "action": "...", "expression": "...", "holding": "none"}],
    "props": [], "camera": {"shot": "medium", "target": "...", "move": "push_in"}, "fx": []}],
  "description": "TikTok description without hashtags, 1-2 short lines that add to the joke",
  "hashtags": ["#relatable", "..."]}]}
Write exactly ${count} memes, all different situations.`;
}
