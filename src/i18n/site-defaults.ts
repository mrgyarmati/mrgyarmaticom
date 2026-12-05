import type { Locale } from './config'

/**
 * Starting texts for Site settings, per language. They pre-fill the admin form and are what
 * the site shows for any of these fields that is still empty — so a fresh database never
 * renders a blank hero. Edit the real texts in Admin → Site settings.
 */
export const siteDefaults: Record<
  Locale,
  {
    tagline: string
    description: string
    home: { eyebrow: string; title: string; intro: string; portraitCaption: string }
    about: { heading: string }
    nav: { label: string; href: string }[]
  }
> = {
  hu: {
    tagline: 'játékok, nyilvánosan fejlesztve',
    description:
      'Fejlesztői naplók, útmutatók és utólagos elemzések egy londoni egyszemélyes játékstúdióból.',
    home: {
      eyebrow: 'Fejlesztői naplók / Útmutatók / Elemzések',
      title: '*Kis játékokat* készítek, és leírom, hogyan születnek.',
      intro:
        'Gyarmati Péter vagyok, egyszemélyes játékstúdió. Itt készülnek a játékaim a nyilvánosság előtt, a kóddal együtt.',
      portraitCaption: 'a fejlesztő, hibakeresés közben',
    },
    about: { heading: 'Egy ember, néhány kis játék' },
    nav: [
      { label: 'Blog', href: '/blog' },
      { label: 'Projektek', href: '/projects' },
      { label: 'Rólam', href: '/about' },
    ],
  },
  en: {
    tagline: 'games, built in public',
    description: 'Devlogs, tutorials and postmortems from a one-person game studio in London.',
    home: {
      eyebrow: 'Devlogs / Tutorials / Postmortems',
      title: 'I make *small games* and write down how they get made.',
      intro:
        "I'm Peter Gyarmati, a one-person game studio. This is where I build games in public, with the code included.",
      portraitCaption: 'the developer, pictured mid-debug',
    },
    about: { heading: 'One person, a few small games' },
    nav: [
      { label: 'Blog', href: '/blog' },
      { label: 'Projects', href: '/projects' },
      { label: 'About', href: '/about' },
    ],
  },
}
