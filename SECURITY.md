# Security

Only the latest version is supported.

## Reporting a vulnerability

Please do **not** open a public issue. Open a private report under
**Security → Report a vulnerability**
([how this works](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)).
Helpful are the affected version, browser and device, and the steps that show the problem.

## What the page assumes

- A static web page: no server code, no account, no cookies. The web host (Cloudflare) receives the
  usual request data; Network Error Logging of the zone lets browsers report failed requests to it.
- Stored in the browser, and only after a click: `symcrys-portal-lang` and `symcrys-portal-theme`.
- Nothing is loaded from third parties: no fonts, scripts or analytics.
- Values from the address and from storage are untrusted: only the known languages and themes are
  used.
