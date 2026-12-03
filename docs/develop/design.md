# Visual Design

[< Development guide](index.md)

Nayuta pairs compact, monospace interface elements with larger reading text.
Use restrained borders, muted metadata, and clear spacing to keep articles and
personal content prominent. Color accents identify links and interaction states.

The current visual reference is
[tokens.css](../../src/assets/styles/tokens.css), the
[theme stylesheets](../../src/assets/styles/themes/),
[frame.astro](../../src/layouts/frame.astro), and
[Prose.astro](../../src/layouts/components/Prose.astro).

## Themes

Select a bundled theme through `theme` in `src/config.ts`. Omit `theme` to use
`nayuta`.

| Theme           | Appearance                                                                           |
| --------------- | ------------------------------------------------------------------------------------ |
| `nayuta`        | Charcoal, blue accents, monospace text, and compact controls.                        |
| `nayuta-aqua`   | Deep blue, cyan accents, tight spacing, and small radii.                             |
| `midnight-blue` | Near-black navy, serif prose, and a `66ch` reading column with more paragraph space. |
| `oled-dark`     | Pure black, grayscale accents, near-square corners, and borderless cards.            |
| `sakura-pink`   | Dark plum, pink accents, sans-serif text, larger gaps, and rounded cards.            |

A custom file in `src/assets/styles/themes/` can override any shared token in
`:root` or inside a media query. `tokens.css` and `themes/nayuta.css` provide
the fallback for omitted properties. See the [custom theme example](../../README.md#themes).

## Color and Surfaces

| Token                                                   | Visual role                                 |
| ------------------------------------------------------- | ------------------------------------------- |
| `--ny-color-bg`                                         | Page background.                            |
| `--ny-color-surface`                                    | Cards and drawers.                          |
| `--ny-color-surface-container`                          | Controls and code backgrounds.              |
| `--ny-color-surface-elevated`                           | Raised surfaces and table headers.          |
| `--ny-color-text`                                       | Primary reading text and labels.            |
| `--ny-color-text-muted`                                 | Supporting descriptions and metadata.       |
| `--ny-color-text-subtle`                                | Low-emphasis labels and separators.         |
| `--ny-color-primary`                                    | Primary accent and selected fills.          |
| `--ny-color-primary-hover`, `--ny-color-primary-active` | Accent interaction states.                  |
| `--ny-color-primary-text`                               | Text on primary fills.                      |
| `--ny-color-danger`                                     | Red image-failure indicators.               |
| `--ny-color-border`                                     | Quiet boundaries and dividers.              |
| `--ny-color-outline`                                    | Link hover, focus, and highlighted details. |
| `--ny-color-shadow`                                     | Theme-specific shadow color.                |

The drawer mask and sticky header use `--ny-color-mask` and
`--ny-color-header-bg`, mixed from the page background at 80% and 85% opacity.
Retain sufficient contrast for reading, controls, and focus across all themes.
Use labels, shape, or position alongside color to communicate state.

## Typography

`--ny-font-ui`, `--ny-font-prose`, and `--ny-font-code` each default to
`--ny-font-mono`, the JetBrains Mono and Fira Code stack with system fallbacks.
Set the individual font tokens to customize each role. The numeric font-size
suffix is its position in the shared scale. Themes can change the values, and
the defaults use `rem` to respect the browser's root font size.

| Token               | Default     | Typical use                          | Previous `--ny-font-size-` suffix |
| ------------------- | ----------- | ------------------------------------ | --------------------------------- |
| `--ny-font-size-1`  | `0.625rem`  | Footer, compact badges               | `ui-micro`                        |
| `--ny-font-size-2`  | `0.6875rem` | Breadcrumbs, controls                | `ui-meta`                         |
| `--ny-font-size-3`  | `0.75rem`   | Sidebar labels                       | `ui-small`                        |
| `--ny-font-size-4`  | `0.8125rem` | Interface text, reading metadata     | `ui`, `meta`                      |
| `--ny-font-size-5`  | `0.875rem`  | Code blocks, captions, control icons | `prose-small`, `icon`             |
| `--ny-font-size-6`  | `1rem`      | Prose and summaries                  | `prose`                           |
| `--ny-font-size-7`  | `1.125rem`  | Prose `h3`                           | `subheading`                      |
| `--ny-font-size-8`  | `1.25rem`   | Profile name                         | `ui-title`                        |
| `--ny-font-size-9`  | `1.375rem`  | Prose `h2`, post-list titles         | `heading`                         |
| `--ny-font-size-10` | `1.5rem`    | Page titles up to 768px              | `title` at mobile widths          |
| `--ny-font-size-11` | `1.75rem`   | Page titles above 768px              | `title` at larger widths          |
| `--ny-font-size-12` | `2.5rem`    | Large display heading                | `display`                         |

Use `--ny-badge-font-size` and `--ny-tag-font-size` to tune badges and tags
independently of the shared size scale.

The corresponding line-height tokens are `--ny-line-height-prose`,
`--ny-line-height-title`, `--ny-line-height-heading`, `--ny-line-height-compact`,
and `--ny-line-height-ui`. Interface letter spacing is `-0.01em`.
The special `.post-heading-huge` treatment uses `--ny-font-size-12`
(`2.5rem`), uppercase text, and a tight `1.1` line height.

Adjust weight with `--ny-font-weight-normal`, `--ny-font-weight-medium`,
`--ny-font-weight-semibold`, `--ny-font-weight-bold`, and `--ny-font-weight-black`.
`--ny-prose-paragraph-gap` controls the default `1.125em` paragraph margin.
Level-two headings use 32px above, 12px below, and a thin bottom divider. Level-three
headings use 24px above and 8px below. Inline links, emphasis, and code retain
the surrounding text size.

## Spacing and Shape

`--ny-space-unit` defaults to `4px`. `--ny-space-1` through `--ny-space-10`
multiply it by their suffix, and tokens such as `--ny-space-1-5` provide
in-between sizes. Themes can adjust the whole scale or set a specific value.
Radius tokens run from `--ny-radius-xs` through `--ny-radius-xl` with defaults
of 2, 4, 8, 12, and 16px. Cards and reading images generally use `--ny-radius-md`.

`--ny-border-width`, `--ny-border-style`, and `--ny-color-border` define
standard dividers and edges. The wider `--ny-border-accent-width` and
`--ny-border-strong-width` apply to quotes and callouts. Cards use
`--ny-card-border-width` and `--ny-card-shadow`. `--ny-card-hover-shadow`
controls hover elevation, and `--ny-focus-width` controls explicit focus rings.
Buttons and inputs share `--ny-control-min-height`, which defaults to `28px`.

## Responsive Composition

The frame has a flexible main column, an optional 250px left column
(`--ny-layout-left-width`), and an optional 200px right column
(`--ny-layout-right-width`). Outer inline padding is `clamp(24px, 5vw, 64px)`,
block padding is `clamp(28px, 6vh, 56px)`, and column gaps are
`clamp(24px, 4vw, 48px)`.

`--ny-layout-page-max-width` is 1920px; the frame adds gaps and outer padding to
its container limit. `--ny-layout-main-max-width` defaults to `1670px`.
`--ny-layout-main-with-right-max-width` defaults to `1470px` when both columns
are visible. `--ny-prose-max-width` can provide a narrower measure inside the
main region. `--ny-layout-mobile-padding-inline` and
`--ny-layout-mobile-padding-block` control mobile page margins.

| Viewport width | Composition with drawer enhancement enabled                                                                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Above 1120px   | Left and optional right columns flank the main region; breadcrumbs appear above the body.                                                                                             |
| 769–1120px     | Left column remains visible; right content moves to a drawer opened by the floating control. A 48px sticky header holds breadcrumbs.                                                  |
| Up to 768px    | Single column with 24px block / 20px inline padding and 24px row gaps. Left widgets use the menu drawer; the profile stays above the body. The footer appears below the main content. |

At small widths the profile keeps its vertical arrangement. Right drawers exist
only when the page has right-side content. Without JavaScript, sidebar content
remains in the page flow. The frame uses literal 1120px and 768px media queries;
the friends template also has a local 640px adjustment.

Drawers use `--ny-layout-drawer-width` (300px by default) and leave at least
32px of viewport space. A
translucent, blurred backdrop separates them from the page. The floating context
control respects bottom and right safe-area insets.

## Reading Elements and Controls

- Links use text color with an underline in prose, changing to the outline color
  on hover. Secondary navigation can omit underlines until hover or focus.
- Blockquotes use an accent left border, muted italic text, and a lightly tinted
  background. Nested quotes remain visually distinct.
- Images stay within the reading region and retain their aspect ratio. Captions
  are smaller, muted, centered, and italic.
- Post-list summaries place 16:9 covers to the left of text content above 1120px
  (clamped to `180–280px`) and stack full-width above content at `1120px` and
  below; summaries without covers span the full column width.
- Post copyright cards sit after article prose in a quiet bordered surface with
  compact UI text. Their metadata and links must wrap on narrow viewports.
- Tables and code blocks scroll horizontally within their own region. Table
  headers use an elevated surface; code uses a container surface and quiet border.
- Pagination is left-aligned, compact text: `[prev] 1 [2] 3 [next]`. Only the
  current number is bracketed and bold. Avoid filled page-number buttons.
  Narrow selectors retain available previous/next links; without JavaScript,
  controls can wrap. Empty or single-page lists have no selector.
- Search uses the archive's post summaries and pagination, with no separate result
  card design. Highlighted title or excerpt text uses `<mark>` with
  `--ny-color-primary` and `--ny-color-primary-text`. Long queries and excerpts
  wrap within the reading column. The sidebar search widget is a single compact
  input with an accessible label and the shared input focus treatment.
- Draft labels use the plain `[draft]` treatment, and drawer close controls use
  `[Close]`. These controls share the theme's understated bracket notation.
- Icons use Font Awesome 6 or SVGs that inherit text color. Keep icons aligned
  with labels and retain a visible focus indicator on interactive elements.

Use the typography sample at `/posts/typography-test`, post summaries, the friends
page, and `/demo` as visual references. Compare wide desktop, the 1120px and 768px
transitions, and a narrow phone viewport when adjusting shared styles.

## Image Loading and Viewer

Image placeholders use the surface-container color mixed with the current primary
color. The mix cycles from 8% to 22% and back over two seconds with `ease-in-out`.
After full decoding, the image fades from zero to full opacity over 180ms with
`ease-in`. Error states stop the pulse and center a 32px crossed-circle SVG using
`--ny-color-danger`. Reduced-motion preferences disable both animations.

The PhotoSwipe viewer is scoped under `.pswp--nayuta`. Its opaque background color
comes from `--ny-color-bg`, with opacity applied by the library. Controls use the
UI font with transparent backgrounds and no borders. White text uses `difference`
blending on the entire top bar (including the counter) and each navigation button
to invert the pixels underneath, including images during zoom and pan. Hover adds
an underline; focus rings use the same adaptive color. Keep `[Original]`, `[Zoom]`,
`[Close]`, `[Prev]`, and `[Next]` labels consistent with the theme's bracket notation.
Mobile controls have a minimum 44px height. Captions wrap and scroll within their allotted region;
controls and captions respect safe-area insets. The viewer reserves space above
and below the image so controls do not cover it.
