# me2420 website

Static Cloudflare Pages site for me2420.com.

Public files live in `site/`. A push to `main` publishes that folder. There is no build step and no GitHub Actions workflow.

`wrangler.toml` names the Pages project. It holds no token and no account id. The project name in this file matches the dashboard project `me2420-website`.

Do not add a `send_email` binding. On this Cloudflare account, Pages rejects that binding and the production deploy fails.

The support form opens the visitor’s email app to info@me2420.com. It does not send mail through Cloudflare.

Two public paths keep their original spelling so old links still open: `/fetured-lot-story` and `/expore-lot-story-list`.

The home page Apple button opens the TestFlight link used on the previous home page. The download pages open the public App Store listing.

Local check:

    python3 -m http.server 8080 -d site

That server does not remove `.html` from the address. Cloudflare Pages serves `site/download.html` at both `/download` and `/download.html`.
