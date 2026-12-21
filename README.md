[README.md](https://github.com/user-attachments/files/36638011/README.md)
# Flora and Fauna Landscape Works L.L.C website

Static multi-page website (no build step). Pure HTML, CSS and JavaScript.

## Deploy
1. Push this folder to a GitHub repository.
2. In Vercel: Add New > Project > import the repo. Framework preset: **Other**. No build command, no output directory.
3. Add the domain `florafaunalandscape.ae` in Vercel (Settings > Domains) and add the DNS records Vercel shows in the Tasjeel DNS manager.
   Keep Tasjeel nameservers and only add the A / CNAME records, so email keeps working.

## Editing
- Contact details: search for `056 430 6270`, `info@florafaunalandscape.ae` and the address.
- Colours: `assets/css/style.css`, `:root` variables at the top.
- Projects: duplicate an `<article class="proj">` block in `projects.html` and replace the SVG illustration inside `.thumb` with an `<img>`.
