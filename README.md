# Visual Grammar

Grammar you can see.

A graphical reference for the grammar of spoken languages: tenses,
prepositions, quantity and conjunctions, drawn as timelines, diagrams
and sketches.

Some people have a graphical mind: a thing is easier to understand
once it can be seen. This project is made for them, by one of them. It
is a reference, not a course: it does not set out to teach a language.
It shows how a language works, so that the picture is there when a
question of usage comes up or a case needs studying.

## What is here

| Language | Topics |
|---|---|
| English | Tenses and prepositions are drawn. Quantity and conjunctions are planned. |
| Arabic (العربية) | All four are planned. |

Other languages are meant to come from people who know them.

## Open it

It is a static site: HTML, CSS and strict TypeScript, built into
plain files, with nothing loaded from anywhere else when it runs. It
needs Node 24 or later. From this folder:

```
npm ci --ignore-scripts
npm run preview
```

then open `http://127.0.0.1:8765/`. The second command builds the
site into `dist/` and serves it on this machine only; any static file
server can serve `dist/` instead. Once the site is served, a browser
can offer to install it as an app (not yet tried on a device), and
after one visit it reads with no connection.

## How it is put together

- `src/` is the source and `dist/` is the built site, which is never
  committed. `npm run build` makes one from the other.
- `src/index.html` is the home page; each language has a folder with
  its own `index.html` and, per topic, an HTML file and its script.
- `src/site-data.ts` is the site map: the languages and their topics.
  Every menu and card is drawn from it.
- `src/shell/` draws what surrounds a page: the top bar, the topics
  on the left, the page's own sections on the right, the theme and
  the colour tone. It is built into `assets/shell.js`.
- A topic is two files: `<topic>.html`, its markup and style, with
  one line that loads the shell, and `<topic>.ts`, its typed data and
  the code that draws it.
- The tools that build and test the site are pinned dev dependencies.
  None of their code reaches a reader's browser.

## Test it

```
npx playwright install chromium firefox webkit
npm test
```

The first line is needed once, for the browser tests. `npm test`
checks the types, lints, runs the unit, DOM, built-site and
repository tests with coverage, then opens the built site in three
browser engines. What each part holds, and what no test can show, is
in [.ai/testing.md](.ai/testing.md).

The plan, the design and the rules of work are in [.ai/](.ai/README.md).

## Contributing

Not open yet. How it will work is described in
[.ai/contributing.md](.ai/contributing.md).

## Licence

The scripts, styles, markup and tools are under the MIT licence, in
[LICENSE](LICENSE). The text and the drawings are under CC BY-SA 4.0,
in [LICENSE-CONTENT](LICENSE-CONTENT)
([decision #15](.ai/design-decisions.md)).
