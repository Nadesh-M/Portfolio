# Nadesh M — AWS Cloud & Junior DevOps Engineer Portfolio

Personal portfolio website for **Nadesh M** (AWS Cloud Engineer | Junior DevOps Engineer), built with semantic HTML5, modern CSS3, and vanilla JavaScript.

## Project Structure

```text
C:\Portfolio\
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/
│   │   ├── flask-aws-architecture.svg
│   │   ├── s3-cloudfront-architecture.svg
│   │   └── excuse-ai-architecture.svg
│   └── resume.pdf
└── README.md
```

## Local Preview

```powershell
cd C:\Portfolio
python -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## GitHub Pages Deployment

1. **Initialize Git in `C:\Portfolio`:**
   ```powershell
   cd C:\Portfolio
   git init
   git add .
   git commit -m "Initial portfolio website for Nadesh M"
   ```

2. **Create a GitHub Repository:**
   - Go to https://github.com/new
   - Create a repository (for example, `portfolio` or `Nadesh-M.github.io` for a user site).
   - Do not initialize with a README or `.gitignore`.

3. **Push to GitHub:**
   ```powershell
   git branch -M main
   git remote add origin https://github.com/Nadesh-M/<your-repo-name>.git
   git push -u origin main
   ```

4. **Enable GitHub Pages:**
   - Open your repository on GitHub and go to **Settings > Pages**.
   - Under **Build and deployment**, set **Source** to **Deploy from a branch**.
   - Select **Branch: `main`** and **Folder: `/ (root)`**, then click **Save**.
   - Your site will be published at `https://nadesh-m.github.io/<your-repo-name>/` (or `https://nadesh-m.github.io/` if the repo is `Nadesh-M.github.io`).
