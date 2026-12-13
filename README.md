# Zhiyu Jiang Academic Website

[Live website](https://zhiyujiang1.github.io/) · Jekyll and Academic Pages on GitHub Pages

| Path | What to edit |
| --- | --- |
| `_config.yml` | Site URL, author profile, and publication categories |
| `_pages/` | Homepage metadata (`about.md`, `ja/index.md`, `zh/index.md`), CV, links, and section index pages |
| `_data/i18n/{en,ja,zh}.yml` | Homepage biography, labels, research descriptions and image alt text |
| `_data/sections/{en,ja,zh}.yml` | CV, academic section labels and translations for individual records |
| `_data/languages.yml`, `_data/research.yml` | Homepage routes and shared research images |
| `_data/navigation.yml` | Main navigation and localized labels |
| `_data/news.yml` | News in newest-first order. The three homepages show the latest three entries. Optional `summary_ja` and `summary_zh` fall back to `summary`. |
| `_publications/` | One Markdown file per paper. Use `preprints` or `manuscripts` as the category. |
| `_talks/`, `_awards/`, `_teaching/` | Individual talks, awards, and teaching records |
| `_layouts/`, `_includes/` | Page templates and shared markup |
| `_sass/`, `assets/css/main.scss` | Styles and the Sass entry point |
| `assets/js/` | JavaScript for the site, including the theme switcher |
| `images/`, `files/` | Site images and optional public downloads |

## Languages

English remains at the original paths. The Japanese and Simplified Chinese
pages in `_pages/ja/` and `_pages/zh/` use the same section templates as
English. Each page's `section` matches its directory in the URL.
Edit the Japanese name and pronunciation in `_includes/name-ja.html`.

Add each publication, presentation, award or course once. The shared detail
URL accepts `?lang=ja` or `?lang=zh`. JavaScript selects the corresponding
Jekyll-rendered translation. The original English view works without scripts.
Keep paper and talk titles as published. Add optional paper summaries under
`summaries` using the BibTeX key, courses using the document slug, and award
entries using the award slug. For news, add `text_ja` and `text_zh` for full
translations. Untranslated records retain their original text.

Keep existing front-matter `permalink` values when renaming source files so that
published URLs keep working. Add a new `files/` directory when the site needs
its first downloadable attachment.

GitHub Pages builds the site from `master`. The deployed site loads the checked-in
`assets/js/main.min.js`. To regenerate it after editing a source used by the
bundle, run `npm install` and `npm run build:js`.
