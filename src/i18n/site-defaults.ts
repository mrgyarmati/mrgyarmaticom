import type { Locale } from './config'

/**
 * Starting texts for Site settings, per language. They pre-fill the admin form and are what
 * the site shows for any of these fields that is still empty — so a fresh database never
 * renders a blank hero. Wording follows docs/mr-gyarmati-site-copy.md.
 *
 * A value saved in Admin → Site settings always wins over the default here. To see an edit
 * to this file, the matching admin field must be empty (in that language).
 */
export const siteDefaults: Record<
  Locale,
  {
    tagline: string
    description: string
    home: { eyebrow: string; title: string; intro: string; portraitCaption: string }
    about: { heading: string; body: string[] }
    nav: { label: string; href: string }[]
  }
> = {
  hu: {
    tagline: 'Játékokat készítek, és megosztom, amit tanulok.',
    description:
      'Játékfejlesztési videók, cikkek és kísérletek Gyarmati Pétertől. Oktatóanyagok, technikai elemzések, fejlesztési jegyzetek és indie játékprojektek.',
    home: {
      eyebrow: 'JÁTÉKFEJLESZTÉS · VIDEÓK · ÍRÁS · KÍSÉRLETEK',
      title: 'Játékokat készítek, és megosztom, amit tanulok.',
      intro:
        'Gyarmati Péter vagyok, játékfejlesztő és tartalomkészítő. A játékok készítésének folyamatát kutatom — a gameplay rendszerektől és eszközöktől a design döntéseken át a kreatív kísérletekig —, és videókban, cikkekben és projektekben osztom meg, amit közben tanulok.',
      portraitCaption: 'Péter, valahol az építés és a hibakeresés között.',
    },
    about: {
      heading: 'Játékfejlesztő, aki mindig kutat valamit.',
      body: [
        'Szia, Péter vagyok.',
        'Játékfejlesztő és tartalomkészítő vagyok, akit a videojátékok mögötti technológia, tervezés és mesterség érdekel. Szeretem kideríteni, hogyan működnek a dolgok: szétszedni az ötleteket, kipróbálni többféle megközelítést, és saját dolgokat építeni.',
        'A munkám nagy része a gameplay rendszerek, az Unreal Engine, a programozás, az animáció, az eszközök és a fejlesztési munkafolyamatok körül forog. Érdekel a játékkészítés tágabb, kreatív oldala is: hogyan állnak össze a mechanikák, hogyan formálják a tervezési döntések az élményt, és hogyan lesz apró részletektől jó érzés játszani valamivel.',
        'Ez az oldal ezeket az érdeklődéseket fogja össze. A YouTube-on oktatóanyagokat, fejlesztési videókat és technikai felfedezéseket osztok meg. A blogon lelassíthatok, részletesebben belemehetek a témákba, írhatok ötletekről, és leírhatom azokat a tanulságokat, amelyek többet érdemelnek pár percnyi képernyőidőnél. A projektek között játékokat, prototípusokat és kísérleteket gyűjtök.',
        'Nem kell mindenből kész játéknak lennie. Néhány ötletből játszható projekt lesz, másokból hasznos kísérlet vagy tanulság a következőhöz. Ez is a folyamat része.',
        'Nem azért vagyok itt, hogy úgy tegyek, mintha mindent tudnék. Azért vagyok itt, hogy készítsek dolgokat, jobban megértsem őket, és megosszam, amit közben tanulok.',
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
    home: {
      eyebrow: 'GAME DEVELOPMENT · VIDEOS · WRITING · EXPERIMENTS',
      title: 'Making Games. Sharing What I Learn.',
      intro:
        "I'm Peter Gyarmati, a game developer and content creator. I explore how games are made — from gameplay systems and tools to design decisions and creative experiments — and share what I learn through videos, articles and projects.",
      portraitCaption: 'Peter, somewhere between building and debugging.',
    },
    about: {
      heading: 'A Game Developer, Always Figuring Things Out.',
      body: [
        "Hi, I'm Peter.",
        "I'm a game developer and content creator interested in the technology, design and craft behind video games. I enjoy figuring out how things work, taking ideas apart, testing different approaches and building things of my own.",
        "A lot of my work revolves around gameplay systems, Unreal Engine, programming, animation, tools and development workflows. I'm also interested in the wider creative side of making games: how mechanics come together, how design decisions shape an experience and how small details can make a game feel right.",
        'This website brings those interests together. On YouTube, I share tutorials, development videos and technical explorations. On the blog, I can slow down, go into more detail, write about ideas and document lessons that deserve more than a few minutes on screen. In the projects section, I collect games, prototypes and experiments.',
        "Not everything has to become a finished game. Some ideas turn into playable projects; others become useful experiments or lessons for whatever comes next. That's part of the process.",
        "I'm not here to pretend I have everything figured out. I'm here to make things, understand them better and share what I learn along the way.",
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
