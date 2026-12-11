# FLICKERSOFT splash

Load logo.js as a classic script. Start a counter at zero and increment it once per 60 Hz tick. Call `Flickersoft.step(t, anyButtonPressed, sound)` and advance to your title when it returns true. The sound callback receives "jingle" on frame 60.

Clear a 256 by 240 canvas to black and call `Flickersoft.draw(t, text, rect)` each render. Supply a 5 by 7 bitmap writer `text(string, x, y, paletteIndex, scale = 1)` and `rect(x, y, width, height, paletteIndex)`. Ink 1 is white. Indices 5, 7, 8, 10, 12, 14 and 16 form the rainbow. No game state or browser API is required.
