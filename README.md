# Your Project's Title...
Your project's description...

## Environments
- Preview: https://main--day-two-lab--cklein08.aem.page/
- Live: https://main--day-two-lab--cklein08.aem.live/

## Purrfectly Playful theme

Theme tokens and the responsive, default-content introduction live in `styles/styles.css`.
The introduction uses a first section with a heading and a picture in its own paragraph;
it stacks below 900px. Cards display in three columns from 700px.
Decorative paws, ears and motion live in `styles/lazy-styles.css`; animations and hover
movement only run when reduced motion is not requested. No authoring model changes are needed.
Fredoka (600) and Nunito (400/700) are self-hosted through the existing `styles/fonts.css`
loader, with their Open Font Licenses in `fonts/`. The starter font declarations remain
available as fallbacks.

The delayed `scripts/cat-extras.js` module loads its own stylesheet and adds an orange
pointer follower (fine pointers only), a hero-photo button that reveals a surprise after
five quick mouse or keyboard activations, and a night-mode toggle. The follower naps after
3.5 seconds of inactivity and stops scheduling frames when settled, hidden or disabled by
pointer/motion preferences. Reduced motion keeps the surprise message without its effects.
Night mode persists under the `purr-theme` localStorage key; blocked storage is reported
in the console and leaves the current page toggle functional.
Run `npm test` for focused interaction-state tests using Node's built-in runner.

## Documentation

Before using the aem-boilerplate, we recommend you to go through the documentation on https://www.aem.live/docs/ and more specifically:
1. [Developer Tutorial](https://www.aem.live/developer/tutorial)
2. [The Anatomy of a Project](https://www.aem.live/developer/anatomy-of-a-project)
3. [Web Performance](https://www.aem.live/developer/keeping-it-100)
4. [Markup, Sections, Blocks, and Auto Blocking](https://www.aem.live/developer/markup-sections-blocks)

## Installation

```sh
npm i
```

## Linting

```sh
npm run lint
```

## Local development

1. Create a new repository based on the `aem-boilerplate` template
1. Add the [AEM Code Sync GitHub App](https://github.com/apps/aem-code-sync) to the repository
1. Install the [AEM CLI](https://github.com/adobe/helix-cli): `npm install -g @adobe/aem-cli`
1. Start AEM Proxy: `aem up` (opens your browser at `http://localhost:3000`)
1. Open the `day-two-lab` directory in your favorite IDE and start coding :)
