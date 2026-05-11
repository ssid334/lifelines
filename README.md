# Lifeline Chart

An online tool to create a visual lifeline chart — a graph of your life's ups and downs over time.

Add events with a date, description, feelings, and a score from -10 to +10. The chart draws a smooth colored curve: **green** above the timeline (positive), **red** below (negative).

## How it works

- Pure static HTML/CSS/JS — no backend, no database, no tracking
- All data is stored in your browser's **localStorage** (never leaves your device)
- Export/import JSON backups to move data between browsers or devices

## Run locally

```bash
podman build -t lifeline-chart .
podman run -p 8080:80 lifeline-chart
```

Or serve the files with any static server:

```bash
python3 -m http.server 8080
```

## License

Copyright (c) 2026

This program is free software: you can redistribute it and/or modify
it under the terms of the **GNU Affero General Public License** as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

---

**Why AGPL v3?** This is a copyleft license. If you use this software
commercially — including running it as a public web service — you **must**
distribute the full source code of your version (including any changes)
under the same AGPL v3 license. This ensures the software stays open
for everyone. Commercial licenses are available from the author.
