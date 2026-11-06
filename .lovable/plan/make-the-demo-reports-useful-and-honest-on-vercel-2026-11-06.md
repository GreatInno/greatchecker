# Make the demo reports useful and honest on Vercel

## User-facing changes
- Keep the existing upload/check workflow and separate AI and similarity PDFs.
- Make fallback results visibly identify themselves as heuristic demo results, with a clear limitation that they do not search Turnitin or the wider web.
- Remove unsupported AI paraphrase claims and unverified source-match language from reports.
- Make fallback similarity findings evidence-based: exact repeated sentences and explicitly labeled common-phrase references, with measured text overlap rather than invented percentages.

## Technical details
- Improve sentence-level heuristic analysis while preserving the existing authenticated check and optional AI provider path.
- Reuse the existing `mocked` result flag to tailor the check screen and PDF caveats.
- Add focused tests for actual-text sentence matching, repeated sentences, and safe reference labeling; run them and verify the report flow.
