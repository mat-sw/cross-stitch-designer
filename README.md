# Cross-stitch designer

Design [cross-stitch](https://en.wikipedia.org/wiki/Cross-stitch) patterns in the browser: draw coloured
crosses on a grid, or turn a photo into a pattern, then download it as a PNG.

**Live app: <https://mat-sw.github.io/cross-stitch-designer/>**

![Screenshot of the app with a pattern made from a photo](docs/screenshot.jpg)

## What it does

- Draw and erase crosses on an aida grid; pick thread colour and width; undo with Ctrl/⌘+Z.
- Choose a paper size (A4–A6) or a custom canvas of up to 50 × 50 boxes (one box = 5 × 5 crosses).
- Import a photo and get a pattern: choose the grid size, see a live preview and the number of colours.
- Colour legend with cross counts; white, ecru or black fabric; Polish and English; light and dark theme.
- Works on desktop, tablet and phone.

## Privacy

Everything runs in your browser. Photos never leave your device, there is no backend, no tracking and no
network calls. `localStorage` keeps only your language, your theme and a download counter for the sponsor
reminder.

## Run it locally

Needs [Node.js](https://nodejs.org/) 18 or newer.

```sh
npm install
npm run dev       # dev server on http://localhost:3000
npm run build     # type-check and build to dist/
npm run preview   # serve dist/ on http://localhost:3000/cross-stitch-designer/
```

The production build uses the base path `/cross-stitch-designer/` (GitHub Pages); `npm run dev` serves from `/`.
Every push to `main` is deployed by [the workflow](.github/workflows/deploy.yml).

Built with React 18, TypeScript, Vite, Ant Design and i18next. Third-party licences:
[THIRD_PARTY_NOTICES.md](public/THIRD_PARTY_NOTICES.md).

## Po polsku

Projektant wzorów do haftu krzyżykowego, działający w całości w przeglądarce: rysujesz krzyżyki na siatce
albo zamieniasz zdjęcie we wzór, a potem pobierasz go jako PNG. Zdjęcia nie opuszczają Twojego urządzenia,
nie ma serwera ani śledzenia. Aplikacja online: <https://mat-sw.github.io/cross-stitch-designer/>.
Kod jest dostępny na licencji PolyForm Noncommercial (użycie niekomercyjne); wzory, które stworzysz, są Twoje,
także do użytku komercyjnego.

## Contributing

Issues and ideas are welcome. Code contributions are accepted under the terms in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

This project is **source-available** under the [PolyForm Noncommercial License 1.0.0](LICENSE).

- You may use, copy, modify and share the code for any **noncommercial** purpose: personal projects,
  hobby, study, research, schools, charities and public institutions.
- **Commercial use** of the code (for example building it into a paid product or a company's website or
  shop) needs a separate commercial license. To ask for one, message me on
  [LinkedIn](https://www.linkedin.com/in/mateusz-swiercz-43654230a/) or open an issue titled
  "Commercial license" (no details needed there, I will reply with a private contact).
- Sponsoring the project is a voluntary donation: thank you, but it does not grant a commercial license.
- **Patterns you create with the app are yours.** You may use, print, share and sell them however you
  like, including commercially. This permission is in addition to the license terms.
