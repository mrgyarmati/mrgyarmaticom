/**
 * Fills an empty database with the sample content from the design reference
 * (Ember Hollow, Crate Expectations, Voxelfield and four posts) so every page has
 * something to render. It is placeholder content: replace or delete it in /admin.
 *
 *   pnpm seed
 *
 * The sample posts and projects are written in English only; the Hungarian site shows them
 * through the language fallback. Interface texts (site settings, menus, categories) are seeded
 * in both languages.
 *
 * Refuses to run if posts already exist. Never creates users — register the first
 * admin yourself at /admin.
 */
import type { Payload } from 'payload'

import config from '@payload-config'
import path from 'path'

import { siteDefaults } from '@/i18n/site-defaults'
import { getPayload } from 'payload'
import { fileURLToPath } from 'url'

const assets = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'assets')
const context = { disableRevalidate: true }

// ---- Lexical helpers -------------------------------------------------------

let blockId = 0
const base = { direction: 'ltr' as const, format: '' as const, indent: 0, version: 1 }

/** Text with `inline code` segments marked by backticks. */
const inline = (text: string) =>
  text
    .split(/(`[^`]+`)/g)
    .filter(Boolean)
    .map((part) => {
      const code = part.startsWith('`') && part.endsWith('`')
      return {
        type: 'text',
        text: code ? part.slice(1, -1) : part,
        format: code ? 16 : 0,
        detail: 0,
        mode: 'normal',
        style: '',
        version: 1,
      }
    })

const p = (text: string) => ({ type: 'paragraph', children: inline(text), textFormat: 0, ...base })
const h2 = (text: string) => ({ type: 'heading', tag: 'h2', children: inline(text), ...base })
const block = (blockType: string, fields: Record<string, unknown>) => ({
  type: 'block',
  version: 2,
  format: '',
  fields: { id: `seed-${++blockId}`, blockName: '', blockType, ...fields },
})
const doc = (...children: unknown[]) =>
  ({ root: { type: 'root', children, ...base } }) as unknown as {
    root: {
      type: string
      children: { type: string; version: number }[]
      direction: 'ltr'
      format: ''
      indent: number
      version: number
    }
  }

// ---- Seed ------------------------------------------------------------------

async function upload(payload: Payload, file: string, alt: string, caption?: string) {
  const media = await payload.create({
    collection: 'media',
    data: { alt, caption },
    filePath: path.join(assets, file),
    context,
    locale: 'en',
  })
  return media.id
}

async function seed() {
  const payload = await getPayload({ config })

  const existing = await payload.count({ collection: 'posts' })
  if (existing.totalDocs > 0) {
    payload.logger.warn('Posts already exist — seed skipped. It only runs on an empty database.')
    return
  }

  payload.logger.info('Seeding media…')
  const img = {
    wallJumps: await upload(payload, 'cover-wall-jumps.png', 'A lantern keeper mid-jump between two mossy cave walls'),
    normalMaps: await upload(payload, 'cover-normal-maps.png', 'Torchlight falling across stone bricks in a dark corridor'),
    cratePostmortem: await upload(payload, 'cover-crate-postmortem.png', 'A small warehouse robot among stacked wooden crates'),
    behaviorTrees: await upload(payload, 'cover-behavior-trees.png', 'Cave creatures patrolling a teal-lit cavern'),
    early: await upload(payload, 'gallery-early-build.png', 'Early build of Ember Hollow: the player falling past a ledge', 'Early build — no coyote time'),
    current: await upload(payload, 'gallery-current-build.png', 'Current build of Ember Hollow: the player clearing the same ledge', 'Current build — 150 ms window'),
    ember: await upload(payload, 'project-ember-hollow.png', 'Ember Hollow key art: a lantern keeper in a drowned kingdom'),
    crate: await upload(payload, 'project-crate-expectations.png', 'Crate Expectations: a warehouse puzzle seen from above'),
    voxel: await upload(payload, 'project-voxelfield.png', 'Voxelfield: procedurally generated green voxel hills'),
  }

  payload.logger.info('Seeding taxonomies…')
  const category: Record<string, number> = {}
  for (const [name, description, huName, huDescription] of [
    ['Devlog', 'Progress notes from whatever is currently being built.', 'Fejlesztői napló', 'Jegyzetek arról, ami éppen készül.'],
    ['Tutorial', 'Step-by-step write-ups with working code.', 'Útmutató', 'Lépésről lépésre, működő kóddal.'],
    ['Postmortem', 'What went right, what went wrong, and what it cost.', 'Utólagos elemzés', 'Mi ment jól, mi ment félre, és mibe került.'],
    ['Tech Art', 'Shaders, lighting and the art of faking it.', 'Tech art', 'Shaderek, fények és a trükközés művészete.'],
    ['News', 'Releases, updates and announcements.', 'Hírek', 'Megjelenések, frissítések és bejelentések.'],
  ]) {
    // The slug comes from the English name, so URLs are the same in both languages.
    const created = await payload.create({
      collection: 'categories',
      locale: 'en',
      data: { name, description, slug: '' },
      context,
    })
    await payload.update({
      collection: 'categories',
      id: created.id,
      locale: 'hu',
      data: { name: huName, description: huDescription },
      context,
    })
    category[name] = created.id
  }

  const tag: Record<string, number> = {}
  for (const name of ['Godot', 'Unity', 'C#', 'GDScript', 'Shaders', 'AI', 'Procedural generation']) {
    tag[name] = (await payload.create({ collection: 'tags', data: { name, slug: '' }, context })).id
  }

  payload.logger.info('Seeding projects…')
  const ember = await payload.create({
    collection: 'projects',
    context,
    locale: 'en',
    data: {
      title: 'Ember Hollow',
      slug: '',
      _status: 'published',
      stage: 'in-development',
      engine: 'Godot 4',
      platforms: ['PC', 'Switch'],
      order: 1,
      blurb:
        'A hand-drawn metroidvania about a lantern keeper relighting a drowned kingdom. Built in Godot, with every step documented in a public devlog series.',
      cover: img.ember,
      links: [
        { kind: 'steam', label: 'Steam wishlist', url: 'https://store.steampowered.com/' },
        { kind: 'itch', label: 'itch.io', url: 'https://itch.io/' },
      ],
      facts: [
        { value: 'Q1 2027', label: 'Demo target' },
        { value: 'PC + Switch', label: 'Platforms' },
      ],
    },
  })
  const crate = await payload.create({
    collection: 'projects',
    context,
    locale: 'en',
    data: {
      title: 'Crate Expectations',
      slug: '',
      _status: 'published',
      stage: 'released',
      engine: 'Unity',
      platforms: ['PC'],
      order: 2,
      blurb:
        'A sokoban about a disgruntled warehouse robot. Forty levels, one very tired robot, and a level editor that took longer than the game.',
      cover: img.crate,
      links: [
        { kind: 'steam', label: 'Steam', url: 'https://store.steampowered.com/' },
        { kind: 'itch', label: 'itch.io', url: 'https://itch.io/' },
      ],
    },
  })
  await payload.create({
    collection: 'projects',
    context,
    locale: 'en',
    data: {
      title: 'Voxelfield',
      slug: '',
      _status: 'published',
      stage: 'prototype',
      engine: 'C++ / OpenGL',
      order: 3,
      blurb:
        'A procedural voxel terrain renderer I poke at between bigger projects. Infinite hills, greedy meshing, questionable life choices.',
      cover: img.voxel,
      links: [{ kind: 'github', label: 'Source', url: 'https://github.com/' }],
    },
  })

  const series = await payload.create({
    collection: 'series',
    context,
    locale: 'en',
    data: {
      title: 'Building Ember Hollow',
      slug: '',
      description: 'A metroidvania, built in public, one system at a time.',
      cover: img.ember,
      plannedParts: 8,
    },
  })

  payload.logger.info('Seeding posts…')
  await payload.create({
    collection: 'posts',
    context,
    locale: 'en',
    data: {
      title: 'Behavior trees without the textbook tone',
      slug: '',
      _status: 'published',
      publishedAt: '2026-09-26T09:00:00.000Z',
      excerpt:
        "A practical intro using Ember Hollow's enemies. Selectors, sequences, and when a plain state machine wins.",
      coverImage: img.behaviorTrees,
      category: category.Tutorial,
      tags: [tag.Godot, tag.AI, tag.GDScript],
      project: ember.id,
      content: doc(
        p('Most behavior tree tutorials start with a diagram of a robot making coffee. This one starts with a bat that keeps flying into walls.'),
        h2('Selectors and sequences'),
        p('A selector tries its children until one succeeds; a sequence runs them until one fails. That is nearly the whole idea. Everything else is bookkeeping.'),
        block('code', {
          language: 'gdscript',
          filename: 'selector.gd',
          code: 'func tick(actor: Node) -> int:\n\tfor child in get_children():\n\t\tvar result: int = child.tick(actor)\n\t\tif result != FAILURE:\n\t\t\treturn result\n\treturn FAILURE',
        }),
        h2('When a state machine wins'),
        p('If an enemy has three states and they never overlap, write the `match` statement and go home. Trees earn their keep when behaviours need to interrupt each other.'),
        block('callout', {
          style: 'tip',
          title: 'Rule of thumb',
          body: 'Reach for a tree the second time you add a boolean to a state machine to remember what it was doing before.',
        }),
      ),
    },
  })

  await payload.create({
    collection: 'posts',
    context,
    locale: 'en',
    data: {
      title: 'Postmortem: shipping Crate Expectations in 9 weekends',
      slug: '',
      _status: 'published',
      publishedAt: '2026-10-10T09:00:00.000Z',
      excerpt: 'What went right, what went wrong, and why the level editor took longer than the game.',
      coverImage: img.cratePostmortem,
      category: category.Postmortem,
      tags: [tag.Unity, tag['C#']],
      project: crate.id,
      content: doc(
        p('Crate Expectations was meant to take four weekends. It took nine, and five of them went into a level editor that players never see.'),
        h2('What went right'),
        p('Scoping the game to one mechanic meant every level could be tested in under a minute. Forty levels shipped; about ninety were thrown away.'),
        h2('What went wrong'),
        p('The editor. Undo and redo were bolted on in weekend six, which is roughly five weekends too late.'),
        h2('What I would do again'),
        p('Ship the small thing. A finished sokoban taught me more about releasing a game than two years of prototypes.'),
      ),
    },
  })

  await payload.create({
    collection: 'posts',
    context,
    locale: 'en',
    data: {
      title: 'Lighting 2D sprites with normal maps in Godot',
      slug: '',
      _status: 'published',
      publishedAt: '2026-10-24T09:00:00.000Z',
      excerpt:
        "Flat sprites, fake depth. How Ember Hollow's torchlight works, and what it costs on integrated GPUs.",
      coverImage: img.normalMaps,
      category: category['Tech Art'],
      tags: [tag.Godot, tag.Shaders],
      project: ember.id,
      series: series.id,
      seriesPart: 2,
      content: doc(
        p('Ember Hollow is drawn flat, but the torchlight needs to wrap around bricks and roots as the player walks past. Normal maps do that without a single 3D mesh.'),
        h2('Painting the normals'),
        p('Each sprite gets a second texture where colour encodes the direction the surface faces. Godot reads it through a `CanvasTexture` and does the rest.'),
        h2('What it costs'),
        p('On a desktop GPU, nothing you would notice. On integrated graphics, every extra `PointLight2D` is another pass, so the game caps visible lights at six.'),
        block('callout', {
          style: 'warning',
          body: 'Shadows are the expensive part, not the normal maps. Turn shadows off on small decorative lights first.',
        }),
      ),
    },
  })

  await payload.create({
    collection: 'posts',
    context,
    locale: 'en',
    data: {
      title: 'Wall jumps, coyote time, and 200 ms of forgiveness',
      slug: '',
      _status: 'published',
      publishedAt: '2026-11-08T09:00:00.000Z',
      excerpt:
        'Playtesters said the jump felt unreliable. The fix took 200 milliseconds and one small lie.',
      coverImage: img.wallJumps,
      category: category.Devlog,
      tags: [tag.GDScript, tag.Godot],
      project: ember.id,
      series: series.id,
      seriesPart: 3,
      content: doc(
        p('Playtesters kept saying the jump in Ember Hollow felt unreliable. The animation was fine, the input code was fine, and yet every third jump off a ledge simply did not happen. This devlog is about the 200 milliseconds that fixed it.'),
        h2('Why jumps feel bad'),
        p("The bug is timing. Players press jump a few frames after walking off a ledge, when the character is already airborne. `is_on_floor()` returns false, the jump is ignored, and the player blames the game. The fix is a small lie — keep the floor under the player's feet a little longer than physics does."),
        h2('Wiring up the timer'),
        block('code', {
          language: 'gdscript',
          filename: 'player.gd',
          highlightLines: '10',
          code: 'const COYOTE_TIME := 0.15\nvar coyote_timer := 0.0\n\nfunc _physics_process(delta: float) -> void:\n\tcoyote_timer -= delta\n\n\tif is_on_floor():\n\t\tcoyote_timer = COYOTE_TIME\n\n\tif Input.is_action_just_pressed("jump") and coyote_timer > 0.0:\n\t\tvelocity.y = -JUMP_VELOCITY\n\t\tcoyote_timer = 0.0',
        }),
        block('callout', {
          style: 'version',
          title: 'Engine version',
          body: 'Tested on Godot 4.4. On 4.2 and earlier, buffered input fires one frame later.',
        }),
        h2('Tuning the numbers'),
        p('Coyote time is not the only forgiveness window. Ember Hollow now buffers jump input for 120 ms and keeps 150 ms of coyote time, which is generous by platformer standards. Anything above 200 ms started to feel like the game was playing itself.'),
        block('gallery', {
          images: [{ image: img.early }, { image: img.current }],
        }),
      ),
    },
  })

  payload.logger.info('Seeding globals…')
  await payload.updateGlobal({
    slug: 'site-settings',
    context,
    locale: 'en',
    data: {
      siteName: 'Mr. Gyarmati',
      tagline: 'games, built in public',
      description: 'Devlogs, tutorials and postmortems from a one-person game studio in London.',
      authorName: 'Peter Gyarmati',
      email: 'hello@mrgyarmati.com',
      socials: [
        { platform: 'github', url: 'https://github.com/mrgyarmati' },
        { platform: 'itch', url: 'https://mrgyarmati.itch.io/' },
        { platform: 'youtube', url: 'https://www.youtube.com/@mr.gyarmati' },
      ],
      home: {
        eyebrow: 'Devlogs / Tutorials / Postmortems',
        title: 'I make *small games* and write down how they get made.',
        intro:
          "I'm Peter Gyarmati, a one-person game studio. This is where I build games like Ember Hollow in public, with the code included.",
        portraitCaption: 'the developer, pictured mid-debug',
        featuredProject: ember.id,
      },
      about: {
        heading: 'One person, a few small games',
        bio: doc(
          p("I'm Peter, a game developer in London. I build small games on evenings and weekends and write up how each piece works — the parts that went well and the parts that did not."),
          p('This site is the notebook: devlogs for whatever is in progress, tutorials when something finally clicks, and a postmortem whenever a game ships.'),
        ),
        skills: [
          { group: 'Engines', items: ['Godot', 'Unity', 'Unreal'] },
          { group: 'Languages', items: ['GDScript', 'C#', 'C++', 'GLSL'] },
          { group: 'Topics', items: ['Gameplay feel', 'Shaders', 'Procedural generation', 'Tools'] },
        ],
      },
    },
  })

  await payload.updateGlobal({
    slug: 'navigation',
    context,
    locale: 'en',
    data: {
      header: [
        { label: 'Blog', href: '/blog' },
        { label: 'Projects', href: '/projects' },
        { label: 'About', href: '/about' },
      ],
      footer: [
        { label: 'Blog', href: '/blog' },
        { label: 'Projects', href: '/projects' },
        { label: 'Series', href: `/series/${series.slug}` },
        { label: 'About', href: '/about' },
      ],
    },
  })

  // Hungarian versions of the interface texts (the default language of the site).
  await payload.updateGlobal({
    slug: 'site-settings',
    context,
    locale: 'hu',
    data: {
      tagline: siteDefaults.hu.tagline,
      description: siteDefaults.hu.description,
      home: {
        ...siteDefaults.hu.home,
        intro:
          'Gyarmati Péter vagyok, egyszemélyes játékstúdió. Itt készülnek az olyan játékaim, mint az Ember Hollow, a nyilvánosság előtt, a kóddal együtt.',
      },
      about: {
        heading: siteDefaults.hu.about.heading,
        bio: doc(
          p('Péter vagyok, játékfejlesztő Londonban. Esténként és hétvégén kis játékokat készítek, és leírom, hogyan működik egy-egy részük — azt is, ami jól sikerült, és azt is, ami nem.'),
          p('Ez az oldal a jegyzetfüzetem: fejlesztői naplók arról, ami éppen készül, útmutatók, amikor valami végre összeáll, és utólagos elemzés, valahányszor megjelenik egy játék.'),
        ),
        skills: [
          { group: 'Motorok', items: ['Godot', 'Unity', 'Unreal'] },
          { group: 'Nyelvek', items: ['GDScript', 'C#', 'C++', 'GLSL'] },
          { group: 'Témák', items: ['Játékérzet', 'Shaderek', 'Procedurális generálás', 'Eszközök'] },
        ],
      },
    },
  })

  await payload.updateGlobal({
    slug: 'navigation',
    context,
    locale: 'hu',
    data: {
      header: siteDefaults.hu.nav,
      footer: [
        { label: 'Blog', href: '/blog' },
        { label: 'Projektek', href: '/projects' },
        { label: 'Sorozat', href: `/series/${series.slug}` },
        { label: 'Rólam', href: '/about' },
      ],
    },
  })

  payload.logger.info('Seed complete. Sample content only — edit or delete it in /admin.')
}

try {
  await seed()
  process.exit(0)
} catch (error) {
  console.error(error)
  process.exit(1)
}
