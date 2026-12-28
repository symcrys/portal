# Verifying a change

Run before a pull request is handed over, and report the result in the pull request. After a failure,
re-run what failed.

## 1. Checks

    npm test
    npm run build

## 2. Operate the page in a browser

Build, serve `dist/`, and use what the change touches, as a user would:

- English and German, switching in both directions, also with `?lang=de`;
- light and dark;
- tablet (landscape and portrait) and phone width;
- with the keyboard;
- without JavaScript: all links reachable;
- the browser console stays free of errors, and nothing is loaded from another host.

## 3. Report

What was run, with the result; what was operated, with screenshots where the look changed; what was
not checked (for example real devices).
