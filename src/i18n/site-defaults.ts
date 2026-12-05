import type { Locale } from './config'

/**
 * Starting texts for Site settings, per language. They are what the site shows for any of
 * these fields that is still empty — so a fresh database never renders a blank hero.
 * Wording follows docs/mr-gyarmati-site-copy-en-hu.md.
 *
 * A value saved in Admin → Site settings always wins over the default here. To see an edit
 * to this file, the matching admin field must be empty (in that language).
 */
export const siteDefaults: Record<
  Locale,
  {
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
    tagline: 'Játékokat készítek, és megosztom, amit tanulok.',
    description:
      'Peter Gyarmati játékfejlesztési videói, cikkei és projektjei. Oktatóanyagok, technikai mélyelemzések, fejlesztési jegyzetek és kreatív kísérletek.',
    footer: 'Játékfejlesztés, ötletek és kísérletek – megosztva az út során.',
    home: {
      eyebrow: 'JÁTÉKFEJLESZTÉS · VIDEÓK · ÍRÁSOK · KÍSÉRLETEK',
      title: 'Játékokat készítek, és megosztom, amit tanulok.',
      intro:
        'A főállásom mellett tanulom a játékfejlesztést: saját projekteken dolgozom, különböző eszközöket próbálok ki, és lépésről lépésre igyekszem megérteni, hogyan működnek a dolgok.\n\nVideókon, cikkeken és projekteken keresztül osztom meg ezt a folyamatot: mivel kísérletezem, mit tanulok, és mi az, ami nem mindig a tervek szerint alakul.',
      portraitCaption: 'Valahol az építés és a hibakeresés között.',
    },
    about: {
      heading: 'Játékfejlesztő, aki folyamatosan keresi a válaszokat.',
      body: [
        'Szia, Peter vagyok.',
        'A főállásom mellett tanulom a játékfejlesztést, szabadidőmben saját projekteken dolgozom, és közben felfedezem a videojátékok mögött álló technológiát, tervezést és alkotói folyamatokat. Szeretek utánajárni, hogyan működnek a dolgok, szétszedni az ötleteket, különböző megközelítéseket kipróbálni, és az alkotáson keresztül tanulni.',
        'Jelenleg olyan területeket tanulok és próbálok ki, mint a gameplay rendszerek, az Unreal Engine, a programozás, az animáció, a fejlesztőeszközök és a munkafolyamatok. A játékalkotás kreatív oldala is érdekel: hogyan állnak össze a mechanikák, miként formálják a tervezési döntések a játékélményt, és hogyan tehetik a legapróbb részletek is igazán működővé a játékot. Ezek olyan területek, amelyeket most fedezek fel és amelyekben tapasztalatot szerzek – nem olyan szakterületek, amelyekben már kész szakértőnek állítom be magam.',
        'Ez a weboldal fogja össze a tanulási és alkotói utamat. A YouTube-on kísérleteket, fejlesztési beszámolókat, oktatóanyagokat és olyan dolgokat osztok meg, amelyeknek éppen utánajárok. A blogon lassíthatok, részletesebben körbejárhatok egy ötletet, leírhatom a gondolataimat, és dokumentálhatom a folyamat során szerzett tapasztalatokat. A projektek között azokat a játékokat, prototípusokat és kísérleteket gyűjtöm össze, amelyeken dolgozom.',
        'Nem kell minden ötletből kész játéknak születnie. Némelyikből játszható projekt lesz, mások hasznos kísérletté vagy a következő munkához felhasználható tanulsággá válnak. Ez is a folyamat része.',
        'Még tanulok, és ennek fontos szerepe van abban, amiről ez az oldal szól. Nem szeretném szakértőnek beállítani magam, vagy úgy tenni, mintha mindenre tudnám a választ. Alkotni szeretnék, gyakorlással fejlődni, és megosztani azokat a hasznos dolgokat, amelyeket útközben felfedezek.',
        'Köszönöm, hogy benéztél.',
      ],
    },
    nav: [
      { label: 'Blog', href: '/blog' },
      { label: 'Projektek', href: '/projects' },
      { label: 'Rólam', href: '/about' },
    ],
  },
  en: {
    tagline: 'Making Games. Sharing What I Learn.',
    description:
      'Game development videos, articles and projects by Peter Gyarmati. Explore tutorials, technical deep dives, development notes and creative experiments.',
    footer: 'Game development, ideas and experiments — shared as I go.',
    home: {
      eyebrow: 'GAME DEVELOPMENT · VIDEOS · WRITING · EXPERIMENTS',
      title: 'Making Games. Sharing What I Learn.',
      intro:
        "Alongside my day job, I'm learning game development by building projects, exploring tools and figuring things out one step at a time.\n\nI share the process — what I'm trying, what I'm learning and what doesn't always go to plan — through videos, articles and projects.",
      portraitCaption: 'Somewhere between building and debugging.',
    },
    about: {
      heading: 'A Game Developer, Always Figuring Things Out.',
      body: [
        "Hi, I'm Peter.",
        "I'm learning game development alongside my day job, building projects in my own time and exploring the technology, design and craft behind video games. I enjoy figuring out how things work, taking ideas apart, testing different approaches and learning by making things.",
        "I'm currently learning and experimenting with areas such as gameplay systems, Unreal Engine, programming, animation, development tools and workflows. I'm also curious about the creative side of making games: how mechanics come together, how design decisions shape an experience and how small details can make a game feel right. These are areas I'm exploring and building experience in, not a list of things I claim to have mastered.",
        "This website brings that learning journey together. On YouTube, I share experiments, development updates, tutorials and things I'm figuring out. On the blog, I can slow down, explore an idea in more detail, write down my thoughts and document lessons from the process. In the projects section, I collect the games, prototypes and experiments I'm working on.",
        "Not everything has to become a finished game. Some ideas turn into playable projects; others become useful experiments or lessons for whatever comes next. That's part of the process.",
        "I'm still learning, and that's a big part of the point. I don't want to present myself as an expert or pretend I have everything figured out. I want to make things, get better through practice and share the useful things I discover along the way.",
        'Thanks for stopping by.',
      ],
    },
    nav: [
      { label: 'Blog', href: '/blog' },
      { label: 'Projects', href: '/projects' },
      { label: 'About', href: '/about' },
    ],
  },
}
