import type { Locale } from './config'

/**
 * Starting texts for Site settings, per language. They are what the site shows for any of
 * these fields that is still empty — so a fresh database never renders a blank hero.
 * Wording follows docs/mrgyarmati-site-copy-en-hu.md.
 *
 * A value saved in Admin → Site settings always wins over the default here. To see an edit
 * to this file, the matching admin field must be empty (in that language).
 */
export const siteDefaults: Record<
  Locale,
  {
    /** Name order differs: Hungarian puts the family name first. */
    authorName: string
    tagline: string
    /** Default meta description for search engines and link previews. */
    description: string
    /** Short line under the wordmark in the footer. */
    footer: string
    /** Blank lines in `intro` become paragraph breaks. */
    home: { eyebrow: string; title: string; intro: string; portraitCaption: string }
    about: { heading: string; body: string[] }
    nav: { label: string; href: string }[]
  }
> = {
  hu: {
    authorName: 'Gyarmati Péter',
    tagline: 'Játékokat készítek, és megosztom, amit tanulok.',
    description:
      'Gyarmati Péter videói, cikkei és projektjei a játékfejlesztésről: amin dolgozom, amit tanulok, és a kísérletek, amelyek közben születnek.',
    footer: 'Játékfejlesztés, ötletek és kísérletek – ahogy készülnek.',
    home: {
      eyebrow: 'JÁTÉKFEJLESZTÉS · VIDEÓK · ÍRÁSOK · KÍSÉRLETEK',
      title: 'Játékokat készítek, és megosztom, amit tanulok.',
      intro:
        'A főállásom mellett játékokat készítek, saját projekteken dolgozom, és különböző eszközökkel kísérletezem. Videókon, cikkeken és projekteken keresztül osztom meg, min dolgozom, mit tanulok, és milyen tapasztalatokat szerzek közben – a sikereket és a kevésbé jól sikerült próbálkozásokat is.',
      portraitCaption: 'Valahol az építés és a hibakeresés között.',
    },
    about: {
      heading: 'Játékokat készítek, és közben tanulok.',
      body: [
        'Szia, Péter vagyok.',
        'A főállásom mellett saját játékokon dolgozom, új eszközöket próbálok ki, és szeretek utánajárni, hogyan működnek a dolgok a játékok mögött. A gameplay rendszerektől és a programozástól az animáción át a játéktervezésig sok minden érdekel.',
        'Különösen az foglalkoztat, hogyan lesz egy ötletből működő játék. Milyen döntések vezetnek el egy jó megoldáshoz? Hogyan állnak össze a különböző rendszerek? És mitől lesz egy-egy apró részlet igazán jó a játékos számára?',
        'Ezen az oldalon megosztom, amin éppen dolgozom, amit megtanultam, és azt is, amikor valami nem úgy sikerül, ahogy terveztem. A YouTube-on videókban mutatom be a kísérleteimet és a fejlesztés menetét, a blogon pedig részletesebben is kifejtem a gondolataimat. A projektek között megtalálod azokat a játékokat, prototípusokat és egyéb kísérleteket, amelyeken dolgozom.',
        'Nem minden ötletből lesz kész játék. Némelyikből egy működő projekt, másokból egy hasznos tapasztalat születik, amit a következő munkám során is felhasználhatok. Számomra ez is a játékfejlesztés része.',
      ],
    },
    nav: [
      { label: 'Blog', href: '/blog' },
      { label: 'Projektek', href: '/projects' },
      { label: 'Rólam', href: '/about' },
    ],
  },
  en: {
    authorName: 'Peter Gyarmati',
    tagline: 'I make games and share what I learn along the way.',
    description:
      "Videos, articles and projects about game development by Peter Gyarmati: what I'm working on, what I'm learning and the experiments along the way.",
    footer: 'Game development, ideas and experiments – as they happen.',
    home: {
      eyebrow: 'GAME DEVELOPMENT · VIDEOS · WRITING · EXPERIMENTS',
      title: 'I make games and share what I learn along the way.',
      intro:
        "Alongside my day job, I work on my own projects, try out different tools and explore how games work. Through videos, articles and projects, I share what I'm working on, what I'm learning and what doesn't always go to plan.",
      portraitCaption: 'Somewhere between building and debugging.',
    },
    about: {
      heading: "I make games, and I'm always learning something new.",
      body: [
        "Hi, I'm Peter.",
        "Alongside my day job, I work on my own games, try out new tools and explore how things work behind the scenes. I'm interested in everything from gameplay systems and programming to animation and game design.",
        'What I enjoy most is figuring out how an idea becomes a working game. What makes a system work? How do different parts fit together? And what turns a small detail into something that makes a game feel great?',
        "This website is where I share what I'm working on and what I learn along the way. On YouTube, I share videos about my experiments and development process. On the blog, I go into more detail about ideas, tools and things I've discovered. The projects section is where you can find the games and prototypes I'm working on.",
        "Not every idea becomes a finished game. Some turn into playable projects, others become useful experiments or lessons I take into the next project. That's part of making games, too.",
      ],
    },
    nav: [
      { label: 'Blog', href: '/blog' },
      { label: 'Projects', href: '/projects' },
      { label: 'About', href: '/about' },
    ],
  },
}
