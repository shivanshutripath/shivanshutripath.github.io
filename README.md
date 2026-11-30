# shivanshutripathi.com

Personal academic website for Shivanshu Tripathi, published at
<https://shivanshutripathi.com> from the `shivanshutripath.github.io`
repository. Plain HTML and CSS &mdash; no build step, no dependencies. Edit
the HTML files, commit, and GitHub Pages publishes the result.

## Files

```
index.html            About: bio, news, research summary, selected papers,
                      education, experience, awards
research.html         Projects, talks, professional service, tools
publications.html     Full publication list with type filters
contact.html          Email, address, profile links
404.html              Shown for unknown URLs
about.html            "More about me" placeholder, linked from the homepage
assets/css/style.css  All styling; design tokens are at the top
assets/js/boot.js     Runs first: applies a saved light theme and switches the
                      animations on (off for visitors who ask for less motion)
assets/js/main.js     Animations, light/dark switch, news expander,
                      publication filters, and the research project list
assets/fonts/         Bodoni Moda, Geist, and Geist Mono, with their licenses
assets/img/           Portrait and favicon
assets/img/papers/    One figure per paper, shown beside it
assets/img/logos/     Institution logos used in Education and Experience
assets/files/cv.pdf   Current CV
CNAME                 The site's domain, read by GitHub Pages
sitemap.xml           List of pages for search engines
robots.txt            Points search engines at the sitemap
.nojekyll             Tells GitHub Pages to serve the files as-is
```

## Preview locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Publish on GitHub Pages

Create a repository named exactly `shivanshutripath.github.io` (matching your
GitHub username). Leave it empty, then from this folder:

```bash
git init
git add .
git commit -m "Add personal website"
git branch -M main
git remote add origin https://github.com/shivanshutripath/shivanshutripath.github.io.git
git push -u origin main
```

In the repository, open **Settings &rarr; Pages** and set the source to
**Deploy from a branch**, branch `main`, folder `/ (root)`. The site goes live
within a minute or two.

## Domain

The site is served at <https://shivanshutripathi.com>. Three things make that
work:

- The `CNAME` file in this folder holds the domain. Do not delete it; without
  it GitHub Pages forgets the domain on the next push.
- The domain's DNS is at Cloudflare. The records are four `A` records for
  `@` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
  `185.199.111.153`) and one `CNAME` record for `www` pointing to
  `shivanshutripath.github.io`, all set to "Proxied".
- HTTPS comes from Cloudflare: "Always Use HTTPS" is on, and the SSL/TLS mode
  must stay on "Full" or "Flexible". "Full (strict)" would break the site,
  because GitHub holds no certificate of its own for the domain.
- In the repository, **Settings &rarr; Pages** shows the custom domain. Its
  **Enforce HTTPS** box stays unavailable while the records are proxied;
  that is expected.

The old address <https://shivanshutripath.github.io> redirects to the domain.
The project pages in separate repositories (`dapinn-hybrid-surrogates`,
`robotic_controller.github.io`) are served under the domain too, and their
old addresses redirect as well.

When a page is added, add it to `sitemap.xml`.

To publish later edits:

```bash
git add .
git commit -m "Update publications"
git push
```

## Keeping it current

- **New paper**: add an `<li class="pub" data-pub-type="conference">` block to
  the right year group in `publications.html`, with the next number in its
  `pub__num`. Use `journal`, `conference`, or `submitted` for `data-pub-type`
  so the filter buttons pick it up; the counts on the buttons update by
  themselves. If the year is new, copy an existing
  `<section ... data-pub-group>` block and change the year in its heading and
  in the matching `id` / `aria-labelledby` pair.
- **News item**: add an `<li>` at the top of the news list in `index.html`.
  Keep `datetime` in `YYYY-MM` form. The page shows the newest six and a
  button for the rest; change `data-news-limit` on the list to show more.
- **Selected paper on the homepage**: copy an `<li class="work grid">` block
  in `index.html`. It holds the figure link on the left and the paper details
  on the right.
- **Paper figure**: save it in `assets/img/papers/` as WebP, about 1200 px
  wide, on a white background. Give the `<img>` the class `fig fig--diagram`
  for a plot or drawing; the dark theme then inverts it and turns the hues
  back so the colours still match the paper. Use `fig fig--photo` for a
  photograph or a 3D render, which is shown unchanged. Set `width` and
  `height` to the file's real size and write an `alt` that says what the
  figure shows.
- **New project**: add an `<article class="project" id="...">` in
  `research.html` and a link to that `id` in the `.index` list beside it.
- **Research interests on the homepage**: the large moving lines under the
  introduction are the `.lanes` list in `index.html`; each links to a project
  `id` on the research page. Write each interest once; the script repeats it
  along its lane. The speeds are at the top of the "lanes" block in
  `assets/js/main.js`, and where each lane is lit is set per line in
  `assets/css/style.css`.
- **New affiliation**: add the logo to `assets/img/logos/`, then copy an
  existing `<li>` in the Education or Experience list in `index.html`. Every
  logo uses `class="cv__logo cv__logo--wide"`, a plate twice as wide as it is
  tall, so both lists line up; a square seal is centred in it. Plain
  `class="cv__logo"` gives a square plate instead. The two lists sit
  side by side and share their rows, so paired entries are the same height;
  if either list grows past three entries, raise `--cv-rows` on `.pair` in
  `assets/css/style.css` to the longer list's length.
- **Photo**: overwrite `assets/img/portrait.jpg`, cropped to 4:5 (the current
  one is 600&times;750, which covers the 240 px display box on retina
  screens). Save it without location data. `assets/img/favicon.png` is a square crop of the same photo.
- **Header and footer**: these are repeated in every page, so a change to the
  menu has to be made in all six HTML files.

## Logo sources

The logos in `assets/img/logos/` came from the institutions themselves or from
Wikipedia. They are trademarks of their owners, used here only to identify
where I studied and worked. The Department of Telecommunications entry uses
the emblem of its parent Ministry of Communications, since the department has
no separate mark.

The Education plates are wide versions. `ucr-wide.svg` is the university's
horizontal logo from Wikimedia Commons. `iitj-wide.png` and `nits-wide.png`
are not official artwork: I set each institute's seal beside its short name,
because neither publishes a wide logo that fits the plate. The plain seals
(`ucr.svg`, `iitj.svg`, `nits.png`) are kept alongside.

## Fonts

Headlines use Bodoni Moda, text uses Geist, and labels use Geist Mono. The
files in `assets/fonts/` come from the Fontsource packages and are served from
this site, so no visitor request goes to a font service. All three are under
the SIL Open Font License; the license texts sit next to the files.

## Figures

The figures in `assets/img/papers/` are taken from my own papers: the arXiv
sources, the Hybrid-time PINNs project page, and the Webots render from the
cooperative-learning project page. The two online-optimization figures are
schematics drawn for this site rather than plots from the papers; their
editable SVG files are in `assets/img/papers/source/`.

## Animations

All motion is switched by one class, `motion`, which `assets/js/boot.js` puts
on `<html>` unless the visitor's system asks for reduced motion. The styles
are under "Motion" at the end of `assets/css/style.css`, and the parts that
need a script (typed text, decoding titles, the glow that follows the
pointer) are separate blocks in `assets/js/main.js`. To type out a
line of text, add `data-typed` to its element. To turn everything off, delete
the line in `boot.js` that adds the class.

## Still to fill in

- Phone number and home address are omitted on purpose. The department address
  is used in `contact.html` instead.

## Changing the look

The palette, fonts, and spacing are CSS custom properties at the top of
`assets/css/style.css`. The site is dark by default; the button in the header
switches to the light palette defined under `:root[data-theme="light"]` and
remembers the visitor's choice. `--accent` controls the headlines, labels, and
highlights, so change it in both palettes to re-theme the site. `--zone-side`
and `--zone-main` set how wide the label column and the content column are.

After editing `style.css` or `main.js`, raise the `?v=` number on their links
in the HTML files so returning visitors get the new version.
