PennyPlan web app (PWA), part of the v2 rebuild. See `CLAUDE.md` for how this repo relates to the API, and the git tag `v1-final` for the old v1 code.

Originally bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

This project uses **pnpm**. The version is pinned in `package.json` via the
`packageManager` field, so pnpm will use the right version automatically.

 
If you don't have pnpm yet:

```bash
npm install -g pnpm
# or, with Corepack (bundled with Node)
corepack enable pnpm
```

Install dependencies and start the dev server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3987](http://localhost:3987) with your browser to see the result.

> Note: `pnpm` blocks dependency build scripts by default. The packages that need
> theirs (Prisma, sharp, esbuild, tesseract.js, unrs-resolver) are allowlisted in
> `pnpm-workspace.yaml` under `onlyBuiltDependencies`. If you add a dependency with a
> postinstall step, run `pnpm approve-builds` and commit the updated allowlist.

### Scheduled scripts

The notification and maintenance jobs in `scripts/` run on GitHub Actions
(`.github/workflows/schedule.yml`) and can be run locally too:

```bash
pnpm run send-push-notifications
pnpm run notify-fast-spending
pnpm run check-completed-budgets
```

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
