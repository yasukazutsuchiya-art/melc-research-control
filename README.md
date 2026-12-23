# Melc Research Control

A field-tested prototype search-control and PDF-fetch layer for a local LLM research workflow built around Sync-Strata / DSH and RustXNG.

## Main improvements

- Keeps search queries short and limited to one topic.
- Removes guessed monetary values and percentages while retaining useful dates and part numbers.
- Limits searches per user turn and internal retries.
- Prefers official and primary sources.
- Rejects queries that appear to contain private or local information.
- Fetches approved official PDFs once per turn and supports follow-up extraction with `#page=N`.
- Blocks duplicate shell downloads of already fetched PDFs.

## Files

- `research-v4.mjs`: search control, ranking, privacy guards, and PDF fetch wrapper.
- `research-prompt-v2.mjs`: research behavior instructions.
- `pdf-v4.py`: bounded PDF text extraction using pdfminer.six.
- `common.mjs`: local path and logging helper; authentication code is excluded.
- `topics.txt`: public-topic patterns.
- `test-v4.mjs`: privacy, limit, ranking, and retry tests.
- `fetch-v4-test.mjs`: optional integration test.
- `private-terms.example.txt`: safe template only.

## Requirements

- A Sync-Strata / DSH build with the plugin APIs used by these modules.
- RustXNG registered as the `rustxng` search provider.
- Python 3 with `pdfminer.six`.
- Set `MELC_PYTHON` if Python is not available as `python` on PATH.
- For the PDF integration test, set `DSH_HTTP_PROVIDER_MODULE` to the file URL of the installed DSH HTTP provider module.
- Copy `private-terms.example.txt` to `private-terms.txt` and replace the examples locally.

## Checks

```powershell
node --check research-v4.mjs
node --check research-prompt-v2.mjs
node --check test-v4.mjs
node --check fetch-v4-test.mjs
node test-v4.mjs
```

The PDF integration test also needs network access and the local DSH HTTP provider module.

## Status and compatibility

This is a prototype extracted from one working local environment, not an official Sync-Strata component. DSH provider APIs and module layouts may change between releases.

## License

No license is asserted yet. Authorship and any upstream-derived portions should be reviewed before selecting a redistribution license.
