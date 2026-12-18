# Snapsolve "From stuck to done": explainer

What: Snapsolve turns one photo of a homework exercise into the answer with every step explained.
The one idea: you're not stuck anymore, and you actually get the method.
For: US high-school and college students stuck on homework late at night. Seen muted, autoplaying on the landing page, under the hero.
Facts it may state (all checked against the live product):
- You take one photo of the exercise (hero drop zone, components/funnel/Uploader.tsx).
- It is solved in about 10 seconds (hero line "About 10 seconds"; live solves measured 8-21 s, typical ~10).
- The solving steps shown are the app's own: Reading your exercise, Spotting the subject, Picking the method, Working it out, Checking the answer (components/funnel/Solving.tsx).
- Every step is explained in plain words (SolutionView).
- "Explain again" rewrites a step in simpler words (SolutionView button label).
- "Practice a similar one" gives a similar exercise (SolutionView button label).
- Free to try, no card (hero line "Free to try · No card").
- The worked example 2x² − 5x − 3 = 0 is the app's own Algebra example (public/examples/algebra.jpg); its solution x = 3, x = −½ checked by hand.
The ask: Solve my homework (the site's one button), free to try, no card.
Look: Snapsolve's own "calm focus" (CLAUDE.md blueprint): paper #FAF8F3 and night #0B0B0F tones, ink #111, indigo #4F46E5, highlighter #FDE047, Plus Jakarta Sans 700 −0.04em, JetBrains Mono labels, Kalam handwriting, notebook cards with a red margin, scan frame.
Shape: 16:9 for computers, 1:1 for phones (both under the hero).
Camera: off.
Voice: none recorded yet (the film plays muted on the page); the clock is the script's draft timing. A real voice later only retimes it.
