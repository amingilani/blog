# Blog TODO

Review of the repo as of 2026-12-02 (branch `feature/binary-search-content`).
Ordered roughly by priority within each section.

## 🔴 Fix first (security / broken output)

- [x] **Remove `polyfill.io` scripts.** The domain was hijacked in 2024 and served malware. It is loaded on
      *every page* from `layouts/partials/extend_head.html:18`, and again inline in
      `content/blog/setup-yet-another-blog.md`, `how-i-got-my-amateur-radio-license-canada.md` and
      `python-assert.md`. MathJax 3 doesn't need it; just delete the lines.
- [x] **Placeholder cover images ship as real `og:image` tags.** Posts with `cover.image: "<image path/url>"`
      render `<meta property="og:image" content="https://blog.gilani.me/%3Cimage%20path/url%3E">`
      (verified in a local build), so social previews break. Remove the whole `cover:` block where there's no image.
      Affected: all 3 cryptopals posts, `ham-radio-equations`, `how-i-got-my-amateur-radio-license-canada`,
      `setup-yet-another-blog`, `measuring-password-security`, `python-assert`.
- [x] **Netlify Hugo version is stale.** `netlify.toml` pins `HUGO_VERSION = "0.133.1"`, but PaperMod was updated
      (Jan 2026) and it builds locally on 0.167. Bump it, and set it once under `[build.environment]` instead of
      per-context (the `split1`/`next` contexts are probably dead too). Confirm a deploy preview builds.
- [x] **Dead font CDN.** `assets/css/extended/chat.css:134` loads fonts from `cdn.rawgit.com`, which shut down.
      Delete the `@font-face` block (the `.imessage` rule below overrides it with system fonts anyway).

## 🟠 Bugs and cleanup

### Config (`config.yml`)
- [ ] `author: Me` → real name (the posts use "Amin Shah Gilani"; set it here and drop it from each post).
- [ ] `keywords: [Blog, Portfolio, PaperMod]` and `description: "Amin Gilani's Blog"` are template defaults. Write real ones.
- [ ] `analytics.google.SiteVerificationTag: "XYZabc"` is a placeholder. Remove it or use the real tag.
- [ ] The `stackoverflow` social icon links to `https://stackoverflow.com`, not a profile. Fix or remove it.
- [ ] Twitter link: is it still used? Consider Mastodon/Bluesky/LinkedIn, plus `social.fediverse_creator`.
- [ ] `profileMode` has placeholder values ("This is subtitle", "my image"). It's disabled, so delete it or fill it in.
- [ ] Favicons and the label icon are hotlinked from `amin.gilani.me`. Copy them into `static/` so the blog works on its own.
- [ ] `ShowCodeCopyButtons: false`: turn it on, since there are now several code-heavy posts.

### Layouts
- [ ] `layouts/partials/templates/opengraph.html` overrides the theme's copy, and it now looks identical to upstream.
      Diff it against `themes/PaperMod/layouts/partials/templates/opengraph.html`; if nothing custom is left, delete the override.
- [ ] Deprecation warnings at build time: `.Language.LanguageCode` (in the override above and in the theme's RSS) and
      `.Language.LanguageDirection` (theme `baseof.html`). Use `.Locale` / `.Direction` in our override; the
      theme ones will go away with a theme update.
- [ ] `extend_head.html` loads MathJax on every page. Load it only when the front matter has `math: true`.
- [ ] Posts that embed their own `<script id="MathJax-script">` load MathJax twice (one `tex-mml-chtml`, one
      `tex-svg`). Remove the inline copies.

### Repo hygiene
- [ ] `.hugo_build.lock` is tracked: `git rm --cached` it and add it to `.gitignore`.
- [ ] Add `.DS_Store` to the root `.gitignore` (there's one at the repo root).
- [ ] Add a short README: how to run (`hugo server -D`), how to build animations, how to update the theme submodule.

### Content front matter
- [ ] `measuring-password-security.md` (draft) has the wrong title ("Generating a Secure Passphrase", which duplicates
      another post) and the wrong description (copied from the hex→base64 post).
- [ ] `generative-ai-for-developers/index.md` (draft): the tags are copied from the Clares post, the description is empty,
      the date is copied, and the cover path `/images/generated-ai-for-developers/...` doesn't exist. The image is
      in the page bundle at `img/human-robot-arm-clasp.webp`, so use `image: img/human-robot-arm-clasp.webp` with `relative: true`.
- [ ] `binary-search.md`: the date is `2024-05-20`, but it was written in 2026. It also lacks the author/description/showToc
      fields the other posts use, and it's the only post with `categories`.
- [ ] Tag casing is inconsistent ("amateur radio" / "Amateur radio" / "Amateur Radio"), which makes duplicate tag
      pages. Pick lowercase everywhere.
- [ ] Cryptopals titles differ ("Cryptopals 1 of Set 1" vs "Crypto Pals 2 of Set 1"). Unify them and add a `series: ["Cryptopals"]`.
      Do the same for the Secure Passwords posts.
- [ ] Every post repeats ~20 lines of boilerplate front matter that just restates defaults. Move the defaults to `config.yml`
      `params` and trim the posts.
- [ ] Update `archetypes/default.md` to match the trimmed convention (title, date, draft, tags, description, math).
- [ ] `generating-a-secure-passphrase.md:101`: `http://archive.today/...` → `https://`.
- [ ] Every post has `searchHidden: true`, but there's no search page. Either add search (see below) or drop the field.

### Motion Canvas animations
- [ ] The `motioncanvas` shortcode passes `?scene=<name>`, but `animations/src/index.ts` ignores it and always plays the
      whole project. That's fine with one scene, but it will break with a second. Either read the param and pick the
      scene, or build one player entry per scene.
- [ ] The shortcode iframe has no `title` (accessibility) and no `loading="lazy"`. Use `{{ "animations/index.html" | relURL }}`
      instead of a hardcoded absolute path.
- [ ] `scripts/build_animations.sh` uses `$(pwd)`, so it only works from the repo root. Resolve paths from the script's own location
      (`$(dirname "$0")/..`), and use `npm ci` instead of `npm install`.
- [ ] The built output in `static/animations/` is committed by hand and can drift from the source. Either build it in Netlify
      (`command = "./scripts/build_animations.sh && hugo ..."`) or add a CI check that the rebuild is clean.
- [ ] Remove the unused `animations/src/scenes/example.tsx`, the `@motion-canvas/ffmpeg` dependency (only needed for
      rendering video locally), and the `// @ts-ignore` in `index.ts` (type the element instead).
- [ ] Vite 4 is old. Check which Vite version Motion Canvas currently supports and upgrade.
- [ ] `binary-search.tsx` uses `JetBrains Mono`, which isn't loaded, so it falls back to a default font.

## 🟢 Improvements

### Binary search post and animation
- [ ] The animation should show what the text describes: `left` / `mid` / `right` pointer labels under the cells, index
      numbers, and the target value ("searching for 23").
- [ ] Make the walkthrough list the actual steps from the animation: mid=4 (16 < 23 → left=5), mid=7 (56 > 23 → right=6),
      mid=5 (23 found).
- [ ] The conclusion mentions avoiding overflow, but the code uses `(left + right) / 2`. Show `left + (right - left) // 2` and explain it.
- [ ] Add an iterative Python version next to the recursive one, plus a short "common bugs" section (off-by-one, `<` vs `<=`).
- [ ] Add a second scene showing an unsuccessful search (target not found → `-1`).
- [ ] Consider an interactive version where the reader picks the target.
- [ ] The animation's dark background (`#141414`) clashes with the light theme. Make it match, or give the embed a light variant.

### Site features
- [ ] Enable PaperMod search (`outputs.home: [HTML, RSS, JSON]` + a `content/search.md` with `layout: search`).
- [ ] Add an archives page (`content/archives.md`, `layout: archives`) and put Archives/Search in the menu.
- [ ] Add an About page, or a profile-mode home.
- [ ] Turn on `showtoc` site-wide for long posts.
- [ ] Comments: Giscus (GitHub Discussions) fits a GitHub-hosted blog.
- [ ] Privacy-friendly analytics (Plausible, GoatCounter, or Cloudflare Web Analytics) if you want any numbers.

### Performance
- [ ] Images in `static/images/` are large PNGs (`kitten-playing-dice.png` 1.6 MB, `dice-paper-pen.png` 1.4 MB,
      `ham-radio-boat-canadian.png` 892 KB). Move them into page bundles and use Hugo image processing
      (`.Resize` / WebP) or a render-image hook for responsive `srcset`.
- [ ] Run a Lighthouse pass on the binary search post (iframe + MathJax + player JS).

### Tooling and workflow
- [x] Add a GitHub Action that builds on PRs and deploys on `main` (`.github/workflows/deploy.yml`). The animations build is still to add if that branch returns.
- [ ] Add a link checker (`lychee` or `htmltest`) to catch dead external links. Older posts link to many external resources.
- [ ] Add markdownlint / Prettier for content consistency.
- [ ] Renovate or Dependabot for the theme submodule and `animations/` npm deps.
- [ ] Pin the Hugo version locally too (`.tool-versions`, a Nix flake, or a note in the README), since local is nixpkgs 0.167.

## 💡 Ideas to try
- [ ] Finish or retire the drafts: `python-assert` (136 words), `measuring-password-security`, `generative-ai-for-developers`.
- [ ] Continue the Cryptopals series (challenge 4 onward). It's a good fit for Motion Canvas (XOR / frequency analysis visuals).
- [ ] More animated algorithm posts using the same pipeline: two pointers, sorting, BFS/DFS, B-tree lookup.
- [ ] Animate the ham radio equations (Ohm's law, resonance, wavelength) as interactive widgets.
- [ ] Per-post OG images generated with Hugo image filters (title on a template), since most posts have no cover.
- [ ] Add a "last updated" date (`ShowLastMod`) now that `enableGitInfo` is on in production.

## ✍️ Import "writing elsewhere"

Republish articles from other sites here, crediting the original. PaperMod supports this out of the box:

```yaml
canonicalURL: "https://www.toptal.com/..."   # emits <link rel="canonical"> pointing at the original
ShowCanonicalLink: true                      # shows "Originally published at toptal.com" under the title
date: <original publish date>                # keep the original date, not the import date
```

- Keep the original publication date and add a short note at the top, e.g. *"Originally published on Toptal in 2019."*
- Toptal owns the articles you wrote for them. Check their republishing terms first. If full reposts aren't allowed,
  post a summary or excerpt with the canonical link.
- Bring images into the post's page bundle rather than hotlinking.
- Remove each one from the "Writing elsewhere" list on the About page (`content/about.md`) once it's imported, or link to the local copy.

Articles:
- [ ] Toptal: Effective CI/CD deployment pipeline: https://www.toptal.com/devops/effective-ci-cd-deployment-pipeline
- [ ] Toptal: Rails service objects: https://www.toptal.com/ruby-on-rails/rails-service-objects-tutorial
- [ ] Toptal: Security best practices for remote teams: https://www.toptal.com/remote/best-security-practices-for-remote-teams
- [ ] Toptal: Unlimited-scale hosting with GitHub Pages and Cloudflare: https://www.toptal.com/github/unlimited-scale-web-hosting-github-pages-cloudflare
- [ ] HackerNoon: Please use Git: https://hackernoon.com/please-use-git-da3bea7d1234
- [ ] HackerNoon: Passwords are dead: https://hackernoon.com/passwords-are-dead-its-the-future-e3e95affd9a6
      (overlaps with the Secure Passwords series. Consider merging it into that series instead)
- [ ] HackerNoon: Using custom slugs for Rails URLs: https://hackernoon.com/using-custom-slugs-for-rails-urls-500eb3f58f3c
- [ ] Also on the old Toptal resume: an SDR tutorial and a Lightning Network explainer. Find their URLs.
