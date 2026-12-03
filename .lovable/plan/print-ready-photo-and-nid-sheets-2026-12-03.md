# Print-ready photo and NID sheets

## User experience
- Match the supplied references with a clear two-step passport-photo workflow: edit images, then arrange copies on a measured print sheet.
- Keep front and back ID scans together, let staff choose how many complete card pairs to print, and preview the finished A4 sheet before printing or downloading.
- Keep automatic/manual cropping and the existing photo-edit tools unchanged.

## Implementation
- Extend the existing photo sheet controls and layout so the 300-DPI preview, paper size, copy arrangement, margins, spacing, centering, cut marks and print output stay consistent.
- Extend the existing ID scan print flow with front/back pair quantity, sheet layout controls, cut marks, A4 preview, exact-size printing and download.
- Add geometry tests for the ID sheet dimensions, paired sides and copy placement; verify both workflows in the running app at desktop and mobile widths.

## Technical details
- Reuse the current browser-only canvas rendering and millimetre geometry; do not upload private portrait or ID images.
- Preserve the existing route structure and print metadata; do not change unrelated tools or business data.
