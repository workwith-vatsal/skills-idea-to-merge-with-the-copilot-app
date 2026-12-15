# Copilot instructions

Project context Copilot should apply to every session in this repository.

## Stack

- Framework: Astro (static output).
- Language: TypeScript.
- Styling: plain CSS in the base layout.

## Conventions

- Keep components small and focused.
- Prefer semantic HTML and accessible markup.
- Do not close, or add closing keywords for, the exercise walkthrough issue (issue #1) in any pull request. The exercise's GitHub Actions workflows manage that issue. When you open a pull request for app work, link only the specific app work-item issue you are implementing.

## Persistence and hydration rules

- Persist the user's bookmark array in `localStorage` under `monas-bookmarks`. Store each
  bookmark's original trimmed URL and locally generated `mona-` slug; browser storage is
  the source of truth across page reloads and browser restarts.
- Keep all browser API usage, including `localStorage`, URL validation, DOM updates, and
  clipboard access, inside the hydrated client-side `<script>` boundary of Astro components.
  The static build and frontmatter must not access browser-only APIs.
