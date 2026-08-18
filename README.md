# Clarity Check

Build an AI Content and Plagiarism Detector web application with a modern, clean dashboard.

1. File Upload & Processing Section

A drag-and-drop file upload zone supporting .pdf, .docx, .txt, and .md files, plus a large text area to paste text directly.

A word/character counter that updates in real time.

A clear "Analyze Document" button with a loading state/spinner during analysis.

2. Results & Report View

Overall Scores: Two primary gauges showing:

AI Detection Score (%)

Plagiarism Score (%)

Interactive Document Viewer: Display the submitted text with side-by-side or tabbed highlighting:

Highlight suspected AI-generated sentences in purple/blue.

Highlight potential plagiarized sentences in red/yellow.

Detailed Breakdown Cards:

A breakdown list of flagged AI sentences with confidence levels (e.g., High, Medium, Low).

A breakdown list of plagiarism matches, showing matched web/source URLs and similarity percentages.

3. Backend & API Integration Setup

Integrate Edge Functions (Supabase) to handle third-party API calls securely.

Include API connection wrappers for AI detection (e.g., Copyleaks, Winston AI, or OpenAI/GPTZero APIs) and Plagiarism APIs (e.g., Copyleaks, Unicheck, or Web Search scraping APIs).

Fall back to clear mock data with realistic highlights if API keys are not yet configured.

4. History & Exports

A "Past Scans" history tab to save previously analyzed documents.

An "Export PDF Report" button to download a summary report of the scan results. NAME IT GREAT Checker: api key:AQ.Ab8RN6JkSveYKlAMztyIfwoIukF5CTRFEJ151nAwpyLLxTuTDQ. GEMINI API KEY

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://report-my-content.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b9a6af64-f759-4f79-b430-8705b00a9cd2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
