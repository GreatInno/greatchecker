# Great Media Checker

Great Media Checker is an independent document-review platform for students, researchers, educators and institutions. It provides writing-pattern indicators and repeated-text review to help people examine documents and understand passages that may need closer attention.

Great Media Checker is an independent product and is not affiliated with Turnitin or any other third-party detection service.

## Features

- Upload supported PDF, Word (.docx), plain-text and Markdown documents, or paste text.
- Review writing-pattern indicators and repeated passages within a submitted document.
- Inspect highlighted passages and explanations.
- View previous scans and download PDF reports.
- Manage accounts and application data through Supabase.
- Access individual and institutional workflows.

> **Important:** Automated writing indicators are not proof of AI authorship. The current repeated-text review identifies repetition within the submitted document; it does not search the internet, journals or commercial academic comparison databases for verified external matches. Always review findings in context.

## Technology stack

- React 19 and TypeScript
- TanStack Start and TanStack Router
- Vite
- Tailwind CSS
- Supabase authentication and data services
- Bun for dependency installation (the repository includes `bun.lock`)

## Run locally in Visual Studio Code

You can run the application on your own computer for development. This does not require Lovable.

### 1. Install the prerequisites

Install:

- **Visual Studio Code:** https://code.visualstudio.com/
- **Git:** https://git-scm.com/downloads
- **Node.js:** use a current Node.js LTS release.
- **Bun:** https://bun.sh/

After installation, restart VS Code. Open its terminal using **Terminal → New Terminal** and check that the tools are available:

```bash
node --version
git --version
bun --version
```

### 2. Download the project

In the VS Code terminal, run:

```bash
git clone https://github.com/GreatInno/greatchecker.git
cd greatchecker
code .
```

If the `code .` command is not available, open VS Code manually and select **File → Open Folder**, then choose the `greatchecker` folder.

### 3. Install project dependencies

From the project folder, run:

```bash
bun install --frozen-lockfile
```

Wait for installation to finish before continuing. The `bun.lock` file records the project's dependency versions.

### 4. Configure Supabase

The application uses Supabase for authentication and data services. The local development server runs on your computer, but sign-in, account data and other Supabase-backed features need an internet connection and a reachable Supabase project.

Create your local environment file by copying the example:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Windows Command Prompt:**

```cmd
copy .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Open the new `.env` file in VS Code and enter the values for your existing Supabase project. The template contains these variable names:

```env
SUPABASE_PROJECT_ID=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_URL=
VITE_SUPABASE_PROJECT_ID=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_SUPABASE_URL=
```

Use the project ID, project URL and **publishable key** from your Supabase project settings. The `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` values are used by the browser-side Supabase client. Keep the corresponding non-prefixed values aligned with the same project where your environment requires them.

**Security rules:**
- Never paste a Supabase `service_role` key, secret key, database password or other private credential into a `VITE_...` variable.
- Never commit your `.env` file. It is ignored by Git; only `.env.example` belongs in the repository.
- Do not replace the existing Supabase project if you want to keep using the current users and application data.

### 5. Start the development server

Run:

```bash
bun run dev
```

Open the local address printed in the terminal (normally):

```text
http://localhost:3000
```

Keep the terminal running while you use the application. To stop the server, press **Ctrl + C** in that terminal.

### 6. Build and check the project

Create a production build:

```bash
bun run build
```

Preview the production build locally:

```bash
bun run preview
```

Run the code linter:

```bash
bun run lint
```

## Useful development notes

- Edit the source files in VS Code. The development server normally refreshes the browser when you save changes.
- Do not delete or replace the existing Supabase configuration, migrations or authentication code unless you intend to change the backend.
- The `.env` file is local to your computer and should not be uploaded to GitHub.
- If you pull new changes from GitHub, run `bun install --frozen-lockfile` again when dependencies or the lockfile have changed.
- If the local server reports that a port is already in use, stop the other development server or use the alternate local URL printed in the terminal.

## Does it work without internet?

You can open and edit the source code in VS Code without internet. After dependencies have been installed, some development tasks may work locally, but the complete application is **not an offline-only application**: authentication, account information and Supabase-backed features require a network connection to the configured Supabase project. The first dependency installation also requires internet access.

## Repository

- GitHub: https://github.com/GreatInno/greatchecker
- Live application: https://greatmediachecker.vercel.app

## Support

For product support, use the support options available inside Great Media Checker.
