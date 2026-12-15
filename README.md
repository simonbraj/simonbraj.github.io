# Personal site

Static site (no build step). Edit `index.html` and `style.css`.

Preview locally: `python3 -m http.server 8000` then open http://localhost:8000

## Publish on GitHub Pages (personal account)
1. On https://github.com/simonbraj create a public repo named `simonbraj.github.io`.
2. `git remote add origin git@github.com:simonbraj/simonbraj.github.io.git` (use a personal SSH key / token, not a work login)
3. `git add . && git commit -m "Initial site" && git push -u origin main`
4. Repo Settings → Pages → Deploy from branch `main` / root.
5. Live at https://simonbraj.github.io — add it to LinkedIn (Contact info → Website, and Featured).
