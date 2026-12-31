/* The site map. Every menu, card and list on the site is drawn from this file.

   Add a topic page:  write src/<language>/<topic>.html (and its <topic>.ts), then
                      give its topic an `href` below.
   Add a language:    copy src/english/index.html into a new folder, then add a block below.
   A topic without an `href` is listed as "planned".

   tests/unit/site.test.ts checks this file against the rules in
   src/shell/site.ts and against the files that exist. */

export interface Topic {
  /** Unique within its language; also the name of the topic's icon, when it has one. */
  id: string;
  title: string;
  /** The title in the language itself, when that differs. */
  native?: string;
  desc: string;
  /** From the site's root. Absent while the page is planned. */
  href?: string;
}

export interface Language {
  /** The language tag: `en`, `ar`. Used as `lang` and matched against a page's `data-lang`. */
  code: string;
  name: string;
  native: string;
  /** The language's folder, with its trailing slash. */
  path: string;
  blurb: string;
  topics: Topic[];
}

export interface Site {
  name: string;
  tagline: string;
  intro: string;
  why: { title: string; text: string[] };
  /** The repository's address. Empty until it exists; when set, "Contribute" links appear. */
  repo: string;
  /** The home page shows its language search from this many languages. */
  searchFrom: number;
  languages: Language[];
}

export const SITE: Site = {
  name: 'Visual Grammar',
  tagline: 'Grammar you can see',
  intro: 'A graphical reference for the grammar of spoken languages: tenses, prepositions, quantity and conjunctions, drawn as timelines, diagrams and sketches.',
  why: {
    title: 'Why pictures',
    text: [
      'Some people have a graphical mind: a thing is easier to understand once it can be seen. A rule that takes a paragraph to describe can often be taken in at a glance when it is drawn. This project is made for those people, by one of them.',
      'It is a reference, not a course. It does not set out to teach a language. It shows how a language works, so that the picture is there when a question of usage comes up or a case needs studying.'
    ]
  },
  repo: '',
  searchFrom: 9,

  languages: [
    {
      code: 'en', name: 'English', native: 'English', path: 'english/',
      blurb: 'Tenses, prepositions, quantity and conjunctions are drawn.',
      topics: [
        { id: 'tenses', title: 'Tenses', href: 'english/tenses.html',
          desc: 'Twelve verb forms on one timeline: when the action starts, when it ends, and how each tense looks at it.' },
        { id: 'prepositions', title: 'Prepositions', href: 'english/prepositions.html',
          desc: 'In, on, at and the rest — place, movement and time as pictures.' },
        { id: 'quantity', title: 'Quantity', href: 'english/quantity.html',
          desc: 'Some, any, much, many, few, little — how much and how many.' },
        { id: 'conjunctions', title: 'Conjunctions', href: 'english/conjunctions.html',
          desc: 'And, but, because, although — how words and clauses join.' }
      ]
    },
    {
      code: 'ar', name: 'Arabic', native: 'العربية', path: 'arabic/',
      blurb: 'No pages yet. These are the topics planned first.',
      topics: [
        { id: 'tenses', title: 'Tenses', native: 'أزمنة الفعل',
          desc: 'Past, present and future on a timeline — how two verb forms and one small particle cover all three.' },
        { id: 'prepositions', title: 'Prepositions', native: 'حروف الجر',
          desc: 'In, on, to, from and the rest — place, movement and time as pictures.' },
        { id: 'quantity', title: 'Quantity', native: 'العدد والكمية',
          desc: 'Numbers and amounts — counting, number–noun agreement, and words like all, some, many, few.' },
        { id: 'conjunctions', title: 'Conjunctions', native: 'حروف العطف',
          desc: 'And, then, or, but — how words and clauses join, and what each one adds.' }
      ]
    }
  ]
};
