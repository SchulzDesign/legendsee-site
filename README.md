# Legendsee website

A static marketing page and email waitlist for the family-memory app. It lives in this folder so it stays separate from the Flutter app. Nothing here is deployed by the app repository.

Open it locally from this folder:

```bash
python3 -m http.server 8765
```

Then visit http://127.0.0.1:8765. Use a local server rather than opening the file directly, so the waitlist request can run.

## Change the name, domain, or colors

Edit `site.config.js`. That file is what the page applies.

- `brand` is the name on the page. It is `"Legendsee"` today. The product name to switch to is `"Legasee"`. The header and footer swap the matching outlined lockup.
- `domain` is the host in the footer, the canonical URL, and sharing tags.
- `colors` are the CSS variables for the Forest & Cream palette from Figma Design Exploration `bvzCo56MinnTHn52Pl90E2`.
- `supabaseUrl` and `supabaseKey` are the waitlist. See below.
- `waitlistEndpoint`, when set, sends signups somewhere else instead.

If you change `domain`, also change the single line in `CNAME` to the same host. Tab icons are `favicon.svg`, `favicon-32.png`, and `apple-touch-icon.png`. Lockups, the mark, and Open Graph images live in `brand/`.

The words “Legendsee” in `index.html` are the fallback for a browser with JavaScript turned off. With JavaScript on, `site.config.js` replaces them.

## Waitlist

The page posts each signup to Supabase with `fetch`. There is no Supabase client library.

`supabaseUrl` and `supabaseKey` in `site.config.js` are the project URL and the publishable key. The key is meant for the browser. The `waitlist` table accepts inserts and does not allow reads.

```http
POST ${supabaseUrl}/rest/v1/waitlist
apikey: <supabaseKey>
Content-Type: application/json
Prefer: return=minimal

{ "email": "person@example.com", "source": "landing" }
```

A response in the 200 range means the address was saved. HTTP 409, or Postgres code `23505`, means that address is already there. The page treats both as success and says “You’re already on the list.”

A hidden honeypot field is never sent. If it is filled in, the browser shows the confirmation and does not call Supabase. A submit in the first moment after the page loads is refused and can be tried again.

A person who has already joined on this browser sees the confirmation again. The flag is `legendsee.waitlist.joined` in localStorage. It does not store the email address.

To send signups somewhere else, set `waitlistEndpoint` to a full URL. The page posts the same JSON body there and does not send the Supabase key. Any 2xx is success, and 409 or `23505` is the duplicate message. Clear `waitlistEndpoint` to use Supabase again. `http://` is accepted only for `localhost` and `127.0.0.1`.

## Host on Grok Build

This is the host for the public page. The suggested address is `legendsee.grok.me`. Publish the `website/` folder as a public app, so anyone can open it. The waitlist posts to the Supabase project in `site.config.js`.

Custom domain:

1. In the publish sheet, open the **Domain** tab and add `www.legendsee.com`.
2. At Porkbun, create the CNAME the Domain tab shows. Host `www`, and use the target the sheet displays. Do not invent a target.

## Host on GitHub Pages from a standalone repo

Do this in a new repository, not this Flutter app. GitHub Pages on the free plan publishes public repositories. A Pro, Team, or Enterprise account can also publish a private one.

1. Create a new public GitHub repository. Leave it empty of the Flutter app.
2. Copy the contents of this `website/` folder into the root of that repository, so `index.html` is at the root.
3. Move `.github-pages-workflow.yml` to `.github/workflows/pages.yml`.
4. Commit and push the default branch. The workflow file listens to `main`. If the new repo uses another default branch, change `branches` in the workflow to match.
5. On GitHub, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
6. Under **Custom domain**, enter `legendsee.com` and save. Add the domain on GitHub before you point DNS at it. With an Actions workflow, GitHub keeps the custom domain in this setting. The `CNAME` file is still in the folder so a branch-based Pages source would publish the same host.
7. Add the DNS records in the next section at Porkbun.
8. Recommended: verify the domain so another GitHub project cannot claim it. In **Settings → Pages**, follow **Add a domain** / the verification prompt and create the TXT record GitHub shows. The host is `_github-pages-challenge-YOUR_GITHUB_USERNAME` and the value is the one GitHub displays. Do not invent that value.
9. Open the **Actions** tab and confirm **Deploy to GitHub Pages** succeeded. If the first run started before Pages was set to GitHub Actions, re-run it.
10. When **Enforce HTTPS** becomes available (it can take up to 24 hours, after the certificate is issued), turn it on.
11. Check https://legendsee.com and https://www.legendsee.com. With the records below and the custom domain set to the apex, `www` redirects to `legendsee.com`.

The workflow publishes the site files and leaves out this README and the workflow template.

## DNS at Porkbun for legendsee.com

GitHub’s current Pages addresses are below. Confirm them against [GitHub’s custom domain docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) before you save them, in case GitHub has changed an address.

In Porkbun: **Domain Management → legendsee.com → DNS**. The root host is a **blank Host field**. Do not type `@`.

Delete Porkbun’s parking records before you add these, or the certificate will not issue:

- ALIAS, A, or AAAA records with a blank Host
- a CNAME whose Host is `www`
- a wildcard (`*`) A, CNAME, or ALIAS

Then add one record per row. TTL can stay at Porkbun’s default (600). Replace `YOUR_GITHUB_USERNAME` with the GitHub user or organization that owns the Pages repository. Do not append the repository name. Do not point `www` at `legendsee.com`.

| Type | Host | Answer |
| --- | --- | --- |
| A | *(leave blank)* | `185.199.108.153` |
| A | *(leave blank)* | `185.199.109.153` |
| A | *(leave blank)* | `185.199.110.153` |
| A | *(leave blank)* | `185.199.111.153` |
| AAAA | *(leave blank)* | `2606:50c0:8000::153` |
| AAAA | *(leave blank)* | `2606:50c0:8001::153` |
| AAAA | *(leave blank)* | `2606:50c0:8002::153` |
| AAAA | *(leave blank)* | `2606:50c0:8003::153` |
| CNAME | `www` | `YOUR_GITHUB_USERNAME.github.io` |

Check from a terminal after DNS has had time to update:

```bash
dig legendsee.com +noall +answer -t A
dig legendsee.com +noall +answer -t AAAA
dig www.legendsee.com +nostats +nocomments +nocmd
```

The A and AAAA answers should be the eight addresses above. The `www` answer should be a CNAME to `YOUR_GITHUB_USERNAME.github.io`.

## Fonts

Fraunces and Source Sans 3 are subset for Latin and licensed under the SIL Open Font License. The license texts are `fonts/Fraunces-OFL.txt` and `fonts/SourceSans3-OFL.txt`.
