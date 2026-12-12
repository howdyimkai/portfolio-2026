# Cal quiz hero, the bigger view (decided 2026-12-12 from /proto/quiz-view)

Why: the live Tallo quiz is no longer public, so "Take the real quiz" (an outside link) had nowhere
to go. The button is now "See it full size" and enlarges the tap-through demo.

## Picked: Grow
- The demo lifts off the page and grows from its own frame to fill the window, frame and all.
- 320ms in, 220ms back, cubic-bezier(0.32, 0.72, 0, 1). Reduced motion only fades.
- Scrim rgb(33 30 26 / 0.78). Close: the X, Escape, or a click on the scrim.
- Same step as the small demo, in both directions.
- Desktop screens use the `-large` copies (full 3406px exports); phone screens have no larger source.

## Rejected
- Full screen (only the screen, on dark, with "1 of 5"): biggest, but read as a separate viewer.
- Walkthrough (five thumbnails beside one screen, Back and Next): shows everything without guessing,
  but the smallest screen and less playful.

## Not checked
Safari and a real phone.
