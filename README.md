# CodeType: Typing Test for Developers

Most typing tests use plain English. Programmers spend their day on `{}`, `=>`, `;` and `?.`, so CodeType measures your speed on real code in TypeScript, C#, SQL and Python.

**Live demo:** https://irtaza-codetype.vercel.app

## Features

- 10 hand-written snippets across 4 languages: a debounce helper, LINQ queries, window functions, dataclasses and more
- Live WPM, accuracy and timer; the clock starts on your first keystroke
- Indentation is filled in automatically after Enter, so you type code, not spaces
- Mistakes are highlighted; Backspace corrects them and Ctrl+Backspace deletes a whole word
- Results screen with mistakes, uncorrected errors and personal-best alerts
- Best WPM per language and your last runs are saved in localStorage
- Keyboard flow: `Esc` for a new snippet, `Enter` to continue after a run
- Works on mobile keyboards through an input-event fallback

## How scoring works

- **WPM** = correctly typed characters ÷ 5 ÷ minutes (auto-filled indentation is not counted)
- **Accuracy** = correct keystrokes ÷ total keystrokes

## Tech

- TypeScript in strict mode with no runtime dependencies
- Vite
- Incremental DOM updates: one `<span>` per character, and only changed spans are restyled on each keystroke
- Deployed on Vercel

## Run locally

```bash
npm install
npm run dev
npm run build
```

## License

MIT © Irtaza Nadeem
