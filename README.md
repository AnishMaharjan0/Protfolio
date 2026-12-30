# Anish Maharjan | Semantic SEO Executive

A personal portfolio site for Anish Maharjan, a Semantic SEO Executive based in Kathmandu, Nepal.

Live at [anishmaharjan0.github.io/Protfolio](https://anishmaharjan0.github.io/Protfolio/).

## What's inside

- Hero with an interactive **Search performance** chart (toggle clicks, impressions and average position, hover any week for its value), animated key numbers and role summary
- About, capabilities, niche playbooks, proof reports, side-project tools, toolbox, process and contact
- Six proof reports (five Search Console, one Google Analytics 4) with switchable screenshots and a full-size lightbox, plus count-up result figures taken exactly from the reports
- Sample on-page audit demo in the tools section (clearly labelled as sample data, not a live crawl)
- Live Kathmandu (NPT) clock, scroll progress bar, pointer spotlight on cards, scroll-spy navigation
- JSON-LD structured data (`WebSite`, `ProfilePage`, `Person`), Open Graph and Twitter cards

## Files

- `index.html`: the whole site, one page with nine sections
- `styles.css`: light blue/cyan/indigo theme, layout and responsive rules
- `script.js`: navigation, scroll progress, scroll reveal, growth chart and metric toggles, count-up numbers, spotlight, accordions, screenshot galleries, lightbox, sample audit demo, local clock
- `images/`: Search Console and Google Analytics screenshots, with tool logos in `images/tools/` and the social card at `images/og-image.png`
- `robots.txt` and `sitemap.xml`: crawler access and sitemap
- `images/og-image.png`: 1200 x 630 social share card

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Notes

Client names, URLs and revenue figures are intentionally left out. The Search Console and Google Analytics screenshots are included as proof of the numbers, with property names cropped out.

The site is plain HTML, CSS and JavaScript with no build step, and respects `prefers-reduced-motion`.
