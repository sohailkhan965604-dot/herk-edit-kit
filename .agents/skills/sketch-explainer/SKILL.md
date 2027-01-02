---
name: sketch-explainer
description: Turn the creator's script and recorded voice into a finished 16:9 stick-figure explainer film - black ink characters that draw themselves on a light grey page, bold condensed headlines that land word by word on the voice, one red accent, icons, charts, chapters. Claude makes everything else - scenes, animation, camera moves, sound effects and music from the creator's free CC0 library. Short or 10+ minutes; English, Hindi, Urdu or Hinglish. Use whenever the user sends a script, a voiceover or both for a teaching, tips, motivation, psychology, money, self-improvement or "how to" video, or says "sketch-explainer", "stick figure video", "whiteboard video", "English learning video jaisa", "script aur voice de raha hoon", "is style mein video banao", or asks to change the picture, camera or sound of such a film. Not for the blue-hoodie story films (toi-cinema), talking-head edits or vertical shorts.
---

# Sketch Explainer

The creator gives a **script and a voice**. You return one MP4: 1920x1080, 30 fps, H.264 + AAC. Everything is drawn in code, and every drawing, word and sound is tied to a spoken word, so a change is cheap.

## What the creator decided
What they say in the current chat wins over this list.
- **They send script and voice only.** Visuals, animation, camera, effects and music are your job. Do not ask setup questions; choose, and say what you chose.
- **The voice is final.** Never trim, stretch or replace it.
- **Render directly.** No approval step. Send the sound plan (which file, where, why) together with the finished film.
- **Sounds come from their CC0 library only**, and only where a moment needs one. Never generate music or effects in code. If a download fails, say so and leave it silent.
- Music sits low under the voice. Say in one line why the track fits the script and the voice.
- Borrow the reference's technique, not its content: never reuse its script, its site names or its example sentences.
- Reply briefly, in the language they write in.

## Read when needed
| File | For |
|---|---|
| `references/style.md` | before planning: the 9:48 reference measured, and how to turn a sentence into a picture |
| `references/api.md` | before writing `story.js`: every block and option |
| `library/cast.jpg`, `faces.jpg`, `hair-and-clothes.jpg`, `icons.jpg`, `blocks.jpg` | look at these once; they show everything that exists |
| `projects/demo_morning_hour/story.js` | ten finished scenes, one per common layout. Copy the closest |

## Workflow
1. **Setup, once per machine.** Copy this folder somewhere writable if it is read-only, then `bash scripts/setup.sh`.
2. **Voice.** Save the script as `projects/NAME/script.txt` (spoken words only; lines starting with `#` or in `[brackets]` are ignored), then `python3 scripts/align.py projects/NAME VOICE hi`. Use the language that is *spoken*: `hi`, `ur` or `en`. A Roman script is fine with a Hindi or Urdu voice. It prints each sentence with the second every word starts. A 10-minute voice takes about 90 s.
   - "weak match" means the wrong language code, or the voice departs from the script. Compare `heard` in `timings.json`, fix `script.txt` to what was really said, run again, and mention it.
   - Only a voice, no script: leave `script.txt` out, read `heard`, write it out corrected as `script.txt`, run again.
3. **Plan** in `projects/NAME/plan.md`: one line per scene (words it covers, the picture, the layout), the cast with fixed hair and clothes, one or two objects that return, chapters, music. For more than three minutes this is what keeps scene 80 consistent with scene 5.
4. **Write `story.js`.** Times are spoken words (`at:'phone'`), not seconds. For long films split scenes into files and `require` them.
5. **Check and look.** `node engine/render.js projects/NAME check` finds words that are not said there, overlaps, things off the page, empty and frozen stretches. Then `... sheet 2` draws a middle and an end frame of every scene: open the sheets and look at every one. Fix until `check` is clean.
6. **Build.** `bash scripts/build.sh projects/NAME` renders, mixes, and writes strips of the finished film. About 20 s of work per minute of film on four cores.
7. **Look at the strips**, then deliver the MP4 with the sound plan.

### Changes afterwards
| They want | Do |
|---|---|
| One scene different | edit it, `node engine/render.js projects/NAME patch FROM TO` (seconds), then `python3 scripts/mix.py projects/NAME` |
| Only the sound different | edit `sfx` / `music` / `levels`, run `check` (it rewrites the cue list), then `mix.py`. The picture is not touched |

## Sound
- An effect is an option on the thing that makes it: `icon('flask',{at:'small',sfx:'pop-medium-in'})`. Move the thing and the sound moves with it. A scene can also carry `sfx:[{name,at,g}]`.
- `python3 scripts/sound.py search pop` lists ready names with their best use; results with a `/` come from the full library and work as names too.
- 6-14 effects a minute (sounds under 0.9 s apart count as one), 1-3 in the first ten seconds. Good moments: the first drawing (a marker), a key object, a reveal, a chapter number, the right answer. Words and ordinary arrivals stay silent, or it turns to chatter.
- `levels:{fx:-7}` makes every effect equally audible, 7 dB under the voice. Use it when effects are hard to hear, and always when the creator wants no music (`music:[]`): then also give objects their own sound (lock, rain, phone, page, steps). If they ask for louder still, `{fx:1,fxpeak:1.5}` puts effects level with the voice.
- A film in parts: build each part as its own project with one shared file for cast, colours and levels, then join `out/picture.mp4` with `-c copy` and the two `out/mix.wav` in one encode.
- Music: 1 track for a short film; for a long one 3-5, changed at chapters, and one that returns. `library/music.json` has moods, which are judged from titles and measurements, not by listening. For teaching, `casual-afternoon`, `at-home`, `peaceful-days`, `hot-spring-town` and `now-thats-automation` are the calm, unobtrusive ones. A track loops with a crossfade if the section is longer.

## Quality gate
- [ ] `check` is clean and `mix.py` ends with "ready".
- [ ] You looked at the sheets and at the strips of the finished film.
- [ ] Frame at 2 s already shows a person and the question: it must hold without sound.
- [ ] No two neighbouring scenes share a layout; a character keeps hair and clothes through the film.
- [ ] Headlines are 2-5 words and never the whole sentence. One red thing per moment.
- [ ] Faces match the sentence (nobody smiles at a failure).

You can measure sound but not hear it. Say so in one line, and ask for the time of anything that sounds off.
