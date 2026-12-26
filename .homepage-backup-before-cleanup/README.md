# Homepage snapshot before cleanup

These are exact copies of the six files immediately before the homepage redesign. They include all earlier local edits; this snapshot does not rely on a Git reset.

To undo the redesign, run from the project directory:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .homepage-backup-before-cleanup/restore.ps1
```

This replaces index.html, styles.css, news.js, bio-cv.html, NEWS.md, and tests/news.test.cjs with the saved copies. Later changes to those files would also be overwritten; copy them elsewhere first if needed. Other files are untouched. Hard-refresh the homepage after restoring.
