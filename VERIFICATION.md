# Release verification

Version 3.0.0, 1 December 2026.

Tested pull request: [#36](https://github.com/malika606/ascii-visual/pull/36), commit `dda1d49129d77e7085f3767b8507d051ade66fd5`.

The [verification run](https://github.com/malika606/ascii-visual/actions/runs/46708594145) and [Pages deployment](https://github.com/malika606/ascii-visual/actions/runs/46710275701) both passed.

| Check | Result |
|---|---|
| TypeScript | Passed |
| Unit tests | 56 passed, 0 failed |
| Production build | Passed |
| Chromium editor and hero | Passed |
| Responsive screenshots | Passed |
| Media and rendering regression tests | Passed |
| Production export audit | Passed |

The production audit checked 12 distinct PNGs against the preview pixel by pixel, four TXT exports, three still HTML exports and three animated GIF exports. It also checked that the public interface does not expose internal experiment tools and that the tested workflow makes no external requests.

The browser tests cover file uploads, crop, playback, export cancellation and available native video formats. Video recording depends on browser and device support. Physical iOS and Android devices have not been independently verified by these automated tests.

The [verification run](https://github.com/malika606/ascii-visual/actions/runs/46708594145) includes the `ascii-visual-browser-screenshots` artifact with actual screenshots, artwork and metrics. The artifact is retained until 1 March 2027. Earlier results are in [verification history](docs/verification-history.md).
