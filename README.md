# Iron District Gym Landing Page

Safhatech Product 02 is a reusable bilingual gym website in English and Arabic, with a right-to-left Arabic layout and a language switcher. Iron District is a fictional gym concept set in Beirut.

## Run locally

From this directory, with Node.js 22 LTS or newer:

```sh
npm ci
npm run dev
```

Use the local URL Vite prints. Run `npm test`, `npm run lint`, and `npm run build` before handover. Run `npm run preview` to view the production output locally. On Windows, Vite uses a project-specific temp cache to avoid the Desktop dependency-cache rename issue.

The app uses React, JavaScript, Vite, Tailwind CSS, and Lucide React. The static build is in `dist/`. It requires no environment variables or backend. A live host should use HTTPS for clipboard access. Hosting, Git publishing, and contact verification are separate from this product copy.

Use the [Customization Guide](./CUSTOMIZATION_GUIDE.md) for languages, the gym identity, theme, facilities, weekly hours, offers, photography, and contact settings. Approved design references are in the adjacent product-level `Design-References/` directory.

<details>
<summary>Photography sources and prompts</summary>

All 11 gym photos were generated individually with the built-in ImageGen tool and are stored as local WebP files in `src/assets/images/`.

```text
Landscape editorial sports photograph for the same premium industrial gym in Beirut. Subject: {subject}. Authentic movement, warm window sidelight, matte carbon black equipment, neutral athletic clothing, warm natural shadows, documentary realism, strong composition, full bleed. No writing, logos, signage or watermarks.
```

- `hero.webp` — two adult athletes, a woman in black training gear and a man, each safely deadlifting their own barbell in a sunlit industrial gym
- `strength.webp` — an athletic adult woman deadlifting a barbell in a rack with additional squat stations visible
- `cardio.webp` — rows of assault bikes and treadmills beside high factory windows, equipment arranged correctly
- `functional.webp` — adult athletes pushing a weighted sled along a green indoor turf lane
- `coaching.webp` — a personal trainer reviewing an adult client's technique beside a bench, friendly focused interaction
- `membership.webp` — adult athlete preparing a deadlift on a platform beneath a window, on the right of frame
- `intro.webp` — a trainer guiding an adult woman through a seated dumbbell exercise
- `weights.webp` — close-up of a neatly organized rack of black dumbbells
- `architecture.webp` — wide empty industrial gym interior with tall factory windows, exposed concrete and a warm sun patch
- `athletes.webp` — two adult gym members in workout clothes discussing their workout beside a squat rack
- `rowing.webp` — adult athlete training on an indoor rower with correct technique

</details>

## Design and motion

An industrial training poster. The hero photo wipes open, the slogan slams in line by line, and the red corner brackets lock on. A red ticker band runs the facility names from `src/data/facilities.js`. Sections are numbered with a red rule that extends into view. Facility, offer and gallery photos start in monochrome and turn to colour on hover. Offers have an angled corner cut. In the schedule, the active day gets a red bar and the live session pulses. Buttons use a red sweep. Everything is static when the visitor prefers reduced motion. In Arabic, the slam, wipe, sweep and ticker run in the mirrored direction, and the display font switches to Cairo.
