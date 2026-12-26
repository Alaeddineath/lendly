<p align="center"><img src="docs/banner.svg" alt="Lendly: remember who has your things" width="100%"></p>

# Lendly

A small app for the things and money that move between you and the people around you: the drill your neighbour borrowed, the book you lent a cousin, the 5 000 you owe a friend. Write it down in a few seconds, and Lendly tells you what is late, what is due soon, who has what, and how much is still owed either way.

No account, no server, no tracking. Everything stays in your browser and it works offline.

## Features

- **Both directions.** Record what you lend and what you borrow, things or money, with the date and an optional "back by" date (one tap for 3 days, a week, two weeks or a month).
- **What needs you now.** The home screen sorts everything by urgency: late or due today, due soon, later, and no date. A summary shows how many of your things are with others, what is with you, and what is owed in each currency.
- **Money paid back bit by bit.** Add repayments as they come, see what is left on a bar, and the loan closes by itself when it is fully paid. Fill in "all of it" or "half" in one tap, and remove a repayment entered by mistake.
- **Kind reminders.** A ready message in a gentle, friendly or firm tone (or, when you are the one who borrowed, "I'm bringing it back" or "can I keep it a bit longer?"), with the item, the date and what has already been paid. Share it to any messaging app or copy it. Lendly notes when you last reminded someone. One message can cover everything a person has of yours.
- **More time.** Move the date by a week, two weeks or a month, or clear it. Lendly counts how many times a date was moved.
- **People.** One page per person with what they have of yours, what you have of theirs, the money balance between you, how often things come back on time and how long they usually keep them. Rename a person everywhere at once.
- **Gentle nudges while you type.** Names you already used are suggested, a warning shows when that person still has something of yours, and the category is guessed from what you type in English, French or Arabic.
- **History.** Everything that came back, on time or late and by how many days, with search; the longest loan still open; a 12-month chart of things lent and returned; and what you lend most by category.
- **Calendar and spreadsheet.** Export open due dates as an `.ics` file with a reminder the day before, or everything as CSV.
- **Any currency.** Dinar, euro, dollar, pound, dirham, riyal and more. Amounts can be typed the way you write them: `1 500`, `1.500,50`, `2k` or with Arabic digits.
- **Undo.** Every change can be undone from the message that appears.
- **Your data, your files.** Save a full backup as JSON and restore it on another device.
- **Three languages.** English, French and Arabic, with right-to-left layout and Arabic plural forms. Reminder messages are written to read well whoever you send them to.
- **Light and dark.** Follows your device, or pick one.
- **Offline and installable.** A service worker caches the app; add it to your home screen and it opens like an app.

Want to look around first? On the first screen, tap **Try with examples**.

## Keyboard

| Key | Action |
| --- | --- |
| N | Lend or borrow something |
| H | Now (home) |
| P | People |
| S | History |
| / | Search |
| Z | Undo |
| Esc | Close a dialog |

## Run it

It's a static site with no build step and no dependencies.

```sh
npm start          # serves on http://localhost:8000
```

Or open `index.html` directly (the offline cache needs a server).

## Tests

```sh
npm test
```

The tests cover dates and typed amounts, checking what you enter, repayments, returns and reopening, due statuses and the urgency order, balances per person, history and monthly figures, category guessing, the calendar and CSV exports, loading saved data, the offline cache, and that every language has every string.

## How it's built

- `core.js`: dates, money, loans, repayments, statuses, people and history, with no access to the page so it can be tested in Node. Amounts are kept in whole cents so totals never drift.
- `i18n.js`: the English, French and Arabic text.
- `app.js`: the screens, dialogs and storage.
- `sw.js`: the offline cache.

## License

MIT
