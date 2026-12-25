# Sales Order Monitor

A small web app that helps a sales team follow sales orders across branches. It reads all its data from the assessment's read-only API.

**Live app:** https://adyratech.github.io/sales-order-monitor/

## What it does

- **Dashboard:** total orders, open orders, completed orders (invoiced + delivered), cancelled orders and total order value. It also shows orders by status and the newest orders.
- **Sales orders:** search, branch filter and status filter that work together, plus sorting and pages.
- **States:** loading, empty and error states, with a "Try again" button on errors.
- **Any screen size:** on phones, each table row becomes a card.
- **Shareable views:** the filters are in the page address, so a filtered view can be sent as a link.

## Technology

React, TypeScript and Vite. The only other packages used at run time are React Router and the IBM Plex Sans font. There is no backend and no database.

## Run it on your computer

You need Node.js 20.19 or newer.

```bash
npm install
cp .env.example .env.local   # then put the key in .env.local
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm test` | Runs the unit tests |
| `npm run typecheck` | Checks the TypeScript types |
| `npm run build` | Checks types and builds into `dist/` |
| `npm run preview` | Serves the built app |

## Environment variables

| Name | Needed | Meaning |
| --- | --- | --- |
| `VITE_ASSESSMENT_KEY` | Yes | The API key from the assessment brief |
| `VITE_API_BASE_URL` | No | API address. Defaults to the assessment API |
| `VITE_CURRENCY_LABEL` | No | Currency label, for example `RM`. Empty by default, because the API does not state a currency |

`.env.local` is git-ignored. The key is not in this repository.

**An honest limit:** this app runs fully in the browser, so the key is inside the built JavaScript and in each request. Anyone who opens the browser tools can see it. An environment variable keeps the key out of Git, but it does not make it secret. That is acceptable here because the key only reads fictional data. A real system would keep the key on a server.

## Deploy

### GitHub Pages (set up in this repository)

1. Go to **Settings → Secrets and variables → Actions** and add a secret named `VITE_ASSESSMENT_KEY`.
2. Go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main`, or run **Test and deploy** from the **Actions** tab.

### Vercel or Netlify

Import the repository, add `VITE_ASSESSMENT_KEY` as an environment variable, and deploy. The build command is `npm run build` and the output folder is `dist`. No rewrite rules are needed.

## More documents

- [Architecture and API notes](docs/ARCHITECTURE.md)
- [Testing](docs/TESTING.md)
- [AI-use disclosure](docs/AI-USE.md)
