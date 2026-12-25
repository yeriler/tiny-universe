# A Little World About You ✿

Birthday microsite template built with plain HTML, CSS, and JavaScript. No framework or build step required.

## Open locally

1. Open this folder in VS Code.
2. Open `index.html` in a browser, or use the VS Code **Live Server** extension.
3. Edit the personal details in `js/content.js`.

## Personalize it

- Change `recipientName` and `senderName` in `js/content.js`.
- Replace the 8 entries in `gallery` with your own captions and matching image filenames.
- Put the image files inside `assets/images/`.
- Edit the 20 entries in `littleThings`.
- Rewrite `letter` in `js/content.js` with your own message. Use `\n\n` to create paragraph breaks.
- Optional music: add a file named `background.mp3` inside `assets/audio/`. Use music you have permission to use.

Suggested photo filenames: `foto-01.jpg` through `foto-08.jpg`. JPG, PNG, or WebP is fine as long as you update the corresponding `src` in `js/content.js`.

## Publish with GitHub Pages

Create a new GitHub repository, then from this project folder run:

```bash
git init
git add .
git commit -m "Create birthday website"
git branch -M main
git remote add origin https://github.com/USERNAME/a-little-world.git
git push -u origin main
```

Replace `USERNAME` with your GitHub username. Then open the repository on GitHub: **Settings → Pages → Deploy from a branch → main → /(root) → Save**. GitHub will show the published URL after deployment.

**Privacy note:** a GitHub Pages website is publicly accessible to anyone with its URL. Avoid putting private or sensitive photos, personal information, or conversations on it. Make sure the people shown in photos are comfortable with them being shared.
