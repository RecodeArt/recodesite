---
type: text
title: Bally BASIC
position: 1
artworks: ["yb5-sun", "yb5-variations-on-the-box-theme", "yb5-arrows"]
# button shown on each artwork page, opening the matching program in the emulator
artwork_links_label: "Run this program in the Bally BASIC emulator"
artwork_links:
  yb5-sun: /tools/bally-basic?program=sun
  yb5-variations-on-the-box-theme: /tools/bally-basic?program=box-theme
  yb5-arrows: /tools/bally-basic?program=arrows
---
These pictures were programmed in BASIC on the Bally Arcade, a home video game console of the late 1970s, with its BASIC cartridge. They are presented in the article "PIX-ART" by Frank Dietrich and Zsuzsanna Molnar (Yearbook vol.5, p.4-13).

The screen had 160 × 88 pixels and two colors, and the language knew only integers. Most pictures come from the pen modes of `LINE` and `BOX`. In mode 3, drawing over a lit pixel switches it off, so overlapping lines and boxes cancel each other out and create the patterns.

The [Bally BASIC emulator](/tools/bally-basic), written from the article, runs the programs it contains. Some listings printed in the magazine contain errors, so the emulator gives only their corrected version, with each correction explained. Programs that the article only describes (such as *Variations on the Box Theme* and *Arrows*) are reconstructions.
