# Great Media Checker

Great Media Checker is an independent document-analysis platform for similarity checking and AI-writing detection. It is not affiliated with Turnitin or any other detection service.

## Features

- Upload PDF, Word (.docx), plain-text, and Markdown documents, or paste text directly.
- Review AI-writing and similarity results with highlighted passages.
- View previous scans and download PDF reports.
- Manage accounts and application data with Supabase.

## Technology

- React, TypeScript, and TanStack Start
- Vite and Tailwind CSS
- Supabase authentication and data services

## Local development

Requirements: Node.js and Bun (or npm).

```sh
git clone https://github.com/GreatInno/greatchecker.git
cd greatchecker
bun install
bun run dev
```

Copy `.env.example` to `.env` and provide the Supabase project values before running the application.

## Environment variables

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID`

Set the same required values in your deployment provider's environment-variable settings. Never commit private API keys, service-role keys, or production secrets.

## Build

```sh
bun run build
bun run preview
```

## Support

Use the Human agent option in the application to contact Great Media Checker support.
