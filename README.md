# Enze Dai

[Academic homepage](https://enzedai.github.io/) · [Publications](https://enzedai.github.io/research/) · [中文](https://enzedai.github.io/zh/)

This repository contains an English and Chinese static academic site. GitHub Pages serves the root of the main branch. Keep the generated pages and `.nojekyll` in the repository.

## Editing

Use Node.js 22 or later. Run `node _source/editor.mjs` or open `写作台.command` on macOS to start the local editor. Saving an entry updates Markdown and rebuilds the site locally.

- Edit the profile, papers, news and links in `_source/content/profile.mjs`.
- Store posts in `_source/content/blog/` and short notes in `_source/content/thoughts/`. Use a shared slug for translations, e.g. `reading.zh.md` and `reading.en.md`. A single language also works.
- Store images in `assets/img/` and paper PDFs in `assets/papers/`.
- After editing source files, run `node _source/build.mjs`. Optionally check local links with `python3 _source/check.py`.
- Review the changes, then commit the source and generated files together and push to main. Keep unpublished drafts and credentials out of the public repository.

## Visitor statistics

The counter estimates visits by country or region using IP geolocation. It stores aggregate counts without raw IPs or visitor identifiers. The browser groups page views within a 30-minute inactivity window. Some small island countries are excluded. Singapore is included. Clearing `visitEndpoint` and rebuilding disables the counter.

## Credits

The shield is from Monash University. The coastal illustration is based on the Twelve Apostles in Victoria, Australia. The map uses [Natural Earth](https://www.naturalearthdata.com/) data. Attribution and licensing information for the map, fonts and Markdown parser is bundled with the project.
