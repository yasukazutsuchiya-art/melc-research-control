# Security notes

- Search queries are transmitted to the configured external search provider.
- Do not include personal names, customer identifiers, internal document text, local paths, credentials, or secrets.
- Copy `private-terms.example.txt` to `private-terms.txt` and maintain local deny terms there. The real file is ignored by Git.
- The filters are defense in depth, not a formal data-loss-prevention guarantee.
- Logs, authentication files, and the real private-term list are intentionally excluded.
- Review the allowlisted primary-source domains before deployment.
