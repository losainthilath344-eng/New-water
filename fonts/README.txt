ONE Water — Custom font files
=================================

The site loads these fonts per language:

  • Lao     → Noto Sans Lao   (loaded automatically from Google Fonts — nothing to do)
  • English → Galvji          (built into macOS/iOS — works automatically on Apple devices)
  • Thai    → DB Heavent      (commercial font — YOU must add the files here)

-------------------------------------------------
TO ENABLE DB HEAVENT (Thai), put these files here:
-------------------------------------------------
  fonts/DBHeavent.woff2    ← recommended (smallest, fastest)
  fonts/DBHeavent.ttf      ← fallback

Until you add them, Thai text falls back to Manrope automatically (site still works).

Tip: convert a .ttf to .woff2 for free at https://cloudconvert.com/ttf-to-woff2

-------------------------------------------------
OPTIONAL — force Galvji on Windows/Android too:
-------------------------------------------------
On non-Apple devices Galvji isn't installed, so English falls back to Manrope.
If you have a licensed Galvji file, add:
  fonts/Galvji.woff2
  fonts/Galvji.ttf
