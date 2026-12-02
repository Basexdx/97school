# Seasonal login patch

This patch adds the seasonal login screen used by the local Genius 1.8.50
desktop build. It is intentionally loaded after the compiled Next.js bundle,
so the verified authentication implementation remains unchanged.

Files copied into `out/seasonal-login/`:

- `seasonal-login.css` — responsive glass layout and crossfade layers;
- `seasonal-login.js` — local date/time selection, role tabs and Canvas effects;
- `backgrounds/*.webp` — day/evening backgrounds for four seasons.

The teacher and student tabs currently share the same local authentication
form and open the same student application. This is deliberate for this
iteration.

