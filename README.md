# Signora Dental AI website

## What it does

This is a marketing website for a dental practice receptionist. It explains non-clinical workflows such as appointment scheduling and call handoff. Practice staff can open a product demo request form. The repo does not contain the phone agent or calendar integration.

## How to use it

1. In the repository folder run `python -m http.server 8000 --bind 127.0.0.1`. On Windows, use `py` if needed.
2. Open [http://localhost:8000](http://localhost:8000) and choose the demo request button.
3. Fill out the practice fields using fictional data. On localhost the form is a preview and sends nothing.
4. On a hosted copy, the existing Google Apps Script connection does not expose a receipt to the browser. The site cannot confirm a request was recorded. Check the receiving system separately before relying on it, and never enter patient details.

No package installation is required.
