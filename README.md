# Allen Moncey Varghese — portfolio

Static site (plain HTML, CSS and JavaScript, no build step) served by GitHub Pages at https://allenmoncey.github.io/.

- `index.html` — home: introduction, selected projects, latest news, contact
- `work.html`, `publications.html`, `hardware.html`, `news.html` — one page per section
- `about.html` — experience, education, skills, honors
- `resume.html` and `Allen_Moncey_Varghese_Resume.pdf` — resume (the PDF is printed from `resume.html`)
- One page per project: `sensor-codec`, `audio-autoencoder`, `meltio-robotics`, `tooth-inspection`, `digital-twin`, `machining-doe`, `seir-simulator`
- `links.js` — code repository URL for each project page; a "Code on GitHub" link appears on a page once its URL is set
- `demos.js` — the "Would you reject this tooth?" and network demos; `home.js` — sound player and home page wave
- `codec-demo.js` — the "Watch sound become numbers" demo; its pictures and rebuilt audio come from the public sensor-token-codec model run on `audio/cnc-sample-1.wav`
- `video/` — silent clips of the Meltio cell printing (robot page and home page card); `main.js` starts them when they scroll into view
- `style.css`, `main.js`, `favicon.svg`, `og-image.png`, `404.html`

Preview locally with `python -m http.server` and open http://localhost:8000.
