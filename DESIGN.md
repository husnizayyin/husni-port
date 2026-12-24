# DESIGN.md — Husni Zayyin Ansori Portfolio (`husnizayn.com`)

## Design Read
Reading this as: Senior Full-Stack Software Engineer portfolio and technical writing hub for remote product teams and founders across Singapore, Indonesia, and global markets, in an architectural monochrome editorial style, dial **ENERGY 2 / RHYTHM 3 / MOTION 2**.

Dial: ENERGY 2 / RHYTHM 3 / MOTION 2

## Identity & Character
- **Voice**: Direct, technical, grounded in real production systems (Shopify OS 2.0, Next.js + Payload CMS v3, Flutter/React Native retail ERP, mining HRIS). No hype, no fabricated claims, no AI buzzwords.
- **Identity Motif**: Architectural 1px vertical framing rails (`max-w-[1200px] border-x border-[var(--p-rail)]`) paired with horizontal divider ticks (`SectionDividerTicks`) and monospace technical metadata.
- **Theme Strategy**: Dark default (`#0a0a0a`) suited to a software engineering and developer-tools portfolio, paired with a fully functional light mode (`#ffffff`) with AA-verified contrast in both modes.

## Color Palette (2 Neutrals + 1 Deliberate Accent)
- **Light Mode**:
  - Background (`--p-bg`): `#ffffff`
  - Foreground (`--p-fg`): `#0a0a0a`
  - Card / Surface (`--p-card-deep`, `--p-surface`): `#f5f5f5`
  - Muted text (`--p-muted`): `#595959` (7.00:1 on `#ffffff`, 6.42:1 on `#f5f5f5`)
  - Accent text (`--brand-text`): `#3f6212` (7.08:1 on `#ffffff`, 6.49:1 on `#f5f5f5`)
  - Accent fill (`--brand`): `#adfa1d` (used only with dark foreground `#0a0a0a` or as small non-text indicator)
- **Dark Mode**:
  - Background (`--p-bg`): `#0a0a0a`
  - Foreground (`--p-fg`): `#fafafa`
  - Card (`--p-card`): `#171717`, Deep (`--p-card-deep`): `#0d0d0d`, Surface (`--p-surface`): `#262626`
  - Muted text (`--p-muted`): `#a1a1a1` (7.66:1 on `#0a0a0a`)
  - Accent (`--brand`, `--brand-text`): `#adfa1d` (15.53:1 on `#0a0a0a`)

## Typography
- **Display & Headings (`h1`–`h3`)**: `Saans` (refined neo-grotesque, medium-weight `500`, `-0.02em` tracking) loaded locally via `next/font/local` for strong editorial display hierarchy.
- **Body & UI**: `Inter` (`400 / 500 / 600`, `normal` tracking) loaded via `next/font/google` for clean readability across long-form technical articles, descriptions, and controls.
- **Technical Metadata**: `Saans Mono` (with `IBM Plex Mono` fallback) for timestamps, stack tags, code metrics, and section labels.
- **Signature Accent**: `Reenie Beanie` reserved exclusively for the single closing quote in the footer.

## Surface, Glass, & Motion Rules
- **Glassmorphism dose cap (R-10)**: Reserved solely for the floating top navigation pill (`ui-glass`). All secondary floating controls (theme toggle, chat button, weather switcher, badges) use solid surfaces with crisp 1px borders.
- **Motion (MOTION 2)**: Purposeful transitions and interactive product snapshots (Cartivern slot picker, ISR pipeline replay, ERP branch sync). All non-essential motion stops under `prefers-reduced-motion: reduce`, and continuous hero role rotation provides a pause/play control.
- **Accessibility & Mobile**: Minimum 44x44px tap targets on interactive controls, global `:focus-visible` indicator (≥ 3:1 contrast), `Escape` to close dialogs/menus, and explicit `<label>` elements on all form inputs.
