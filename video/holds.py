"""Muted film: no voice sets the pace, so hold on each result long enough to read it.
Adds a pause after the named words of the draft clock (words.json) and rewrites words.js.
Run after: python3 engine/words.py --draft script.txt --out words"""
import json
HOLD = {('stuck.', 1): 0.7, ('how.', 1): 0.6, ('words.', 1): 1.0, ('exercise.', 1): 0.7,
        ('seconds.', 1): 1.0, ('step.', 2): 0.5, ('simpler.', 1): 1.4, ('own.', 1): 1.0}
words = json.load(open('words.json'))
seen, shift, out = {}, 0.0, []
for w, s, e in words:
    seen[w] = seen.get(w, 0) + 1
    out.append([w, round(s + shift, 3), round(e + shift, 3)])
    shift += HOLD.get((w, seen[w]), 0)
json.dump(out, open('words.json', 'w'), indent=0)
open('words.js', 'w').write("/* The film's words: [word, start, end] in seconds (draft clock + holds.py). */\nwindow.WORDS = " + json.dumps(out) + ';\n')
print(f'{len(out)} words, last ends {out[-1][2]:.2f} s (+{shift:.1f} s of holds)')
