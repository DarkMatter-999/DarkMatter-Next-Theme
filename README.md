# DarkMatter Next

A dark, glassy WordPress block theme for a developer portfolio and blog: a full-screen hero, a project showcase, a blog with year-grouped archives, a command-palette search, and a single-post layout with a live table of contents. Everything is editable in the Site Editor; the design tokens live in `theme.json`.

![DarkMatter Next](screenshot.png)

**[Try it in WordPress Playground](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/DarkMatter-999/DarkMatter-Next-Theme/master/.github/blueprint.json)**: a throwaway WordPress in your browser with the theme active and demo content imported. Nothing to install; close the tab and it is gone.

| Home (projects) | Blog archive |
|---|---|
| ![Home page projects](docs/screenshots/home.png) | ![Blog archive](docs/screenshots/blog.png) |
| **Single post** | **Post with table of contents** |
| ![Single post](docs/screenshots/post.png) | ![Post with contents](docs/screenshots/post-contents.png) |
| **Search results** | **Search dialog (Ctrl + K)** |
| ![Search results](docs/screenshots/search.png) | ![Search dialog](docs/screenshots/search-dialog.png) |
| **Projects archive** | **Mobile (390px)** |
| ![Projects archive](docs/screenshots/projects.png) | ![Home page at 390px wide](docs/screenshots/mobile.png) |

## Requirements

- WordPress 7.1 or later (the theme uses the core Icon block and navigation overlay template parts)
- PHP 8.0 or later
- To work on the theme: Node.js 24 or later (`nvm use` reads `.nvmrc`), pnpm `12.20.0` and Composer

## What is in the theme

- **Templates:** front page, blog (posts page), archive, Projects category, single post, page, search results and 404, all as block markup in `templates/` and `parts/`.
- **Contents block:** a sticky "On this page" card that lists a post's `h2` headings and highlights the one being read. It is a dynamic block in `blocks/contents/`.
- **Search:** the header Search block opens a command-palette dialog (button or Ctrl/Cmd + K) with live results and All / Blog / Projects filters. The results page has matching filters, highlighted matches and a friendly empty state.
- **Archives:** the Blog archive groups posts by year with sticky year labels and a larger card for the latest post.
- **Navigation:** the core Navigation block, with a sliding pill for the current item.
- **Motion:** scroll-driven and load animations that respect `prefers-reduced-motion`.
- **Admin:** a Theme Settings page under Appearance. Its Glass effect section edits the glass surface values that the whole site uses, and its Static Interactivity section opts in to the theme's look for that plugin's search and comments.

### Content setup

- **Blog** is the posts page: every post, newest first.
- **Projects** are ordinary posts in a category with the slug `projects`. There is no custom post type.
- The search filters and the dialog use the same two rules: Blog means all posts, Projects means the `projects` category.

## Getting started

```bash
git clone <this repository> darkmatter-next
cd darkmatter-next
corepack enable
corepack prepare pnpm@12.20.0 --activate
pnpm install
composer install
pnpm build
```

Copy or symlink the folder to `wp-content/themes/` and activate it. Production uses the files in `assets/build/` and needs neither Node.js nor a running Vite server.

## Development

```bash
pnpm dev
```

Keep it running while you browse the site. PHP loads the source entries from Vite at `http://localhost:5173` while the ignored `assets/build/hot` marker is fresh (it is refreshed while the server runs and treated as stale after 15 seconds), and Vite provides CSS and JavaScript HMR. Without the marker PHP falls back to the built files.

Source entries are the top-level files in `assets/src/js/` and `assets/src/css/`. `include/classes/class-assets.php` maps `main.scss` and `main.ts` to their handles; add a mapping there when you add another entry.

### Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Vite dev server with HMR |
| `pnpm build` | Production build and manifest in `assets/build/` |
| `pnpm lint` | PHPCS, Biome, Stylelint and lint-staged |
| `pnpm typecheck` | TypeScript |
| `pnpm test:js -- --run` | Vitest unit tests |

Fix commands: `pnpm lint:js:fix`, `pnpm lint:css:fix`, `pnpm lint:php:fix`.

## How the theme is organised

- **`theme.json`** is the single source of truth for colours, gradients, fonts, font sizes, spacing, radii, shadows and layout sizes. Stylesheets read them as CSS variables through the `custom()`, `color()`, `space()` and `font-size()` SCSS helpers; there are no raw colours or sizes in SCSS.
- **`assets/src/css/`** is SCSS: one partial per area (`_header.scss`, `_archive.scss`, ...), shared mixins in `abstracts/` (glass surface, pill, variable-font styles, breakpoints) and `main.scss` as the entry.
- **`assets/src/js/`** is class-based TypeScript. Each behaviour is a `Component` in `components/` that enhances core block markup, and `main.ts` maps selectors to components. Pages work without JavaScript.
- **`include/classes/`** holds one singleton class per PHP feature (assets, block styles, contents, font preload, theme settings, icons, current-nav marking, search highlighting, year groups). `class-theme.php` only instantiates them.
- **`templates/`, `parts/`** are block markup. Header, footer, mobile menu and decorative sky are template parts declared in `theme.json`.
- **`blocks/contents/`** is the Contents block.
- **`assets/fonts/`** holds the self-hosted variable fonts (Bricolage Grotesque, Instrument Sans, Recursive); the first two are preloaded.
- **`tests/`** has the Vitest unit tests (`tests/unit/`).

## Quality checks

PHPCS (WordPress standard), Biome, Stylelint, `tsc` and Vitest all run clean. Pages score 0 axe violations at desktop and 390px widths, and 96 to 100 for Lighthouse performance with 100 for accessibility on the production build.
