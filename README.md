<div align="center">
  <img src="file_00000000e650921182e4b4a954810a67.png" alt="Daymark sunrise logo" width="120">
  <h1>Daymark</h1>
  <p><strong>Make every day count.</strong></p>
  <p>A calm, responsive to-do list for planning tasks and keeping your day in view.</p>
</div>

## What you can do

- Capture tasks with a date, time, and priority
- Edit, complete, delete, and undo a recent deletion
- Search and sort tasks by date, priority, or title
- Filter tasks by all, today, and upcoming
- Review scheduled work in mini and monthly calendars
- Set daily summary and overdue reminder preferences
- Enable browser notifications while Daymark is open
- Export and restore tasks and settings with JSON backups

## Run Daymark

Open [`index.html`](index.html) in a modern browser. No build step or package installation is needed.

You can also open [`Daymark-standalone.html`](Daymark-standalone.html), a self-contained version with the CSS, JavaScript, and logo embedded.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Main app page |
| `styles.css` | App layout, theme, responsive styles, and animations |
| `app.js` | Tasks, calendars, settings, notifications, and backups |
| `daymark_logo.jpg` | Daymark sunrise logo |
| `Daymark-standalone.html` | All-in-one version of the app |

## Data and current limitations

Daymark currently stores tasks and settings in the browser's local storage. Data does not sync between browsers or devices. Google sign-in, profile photos, and Firebase cloud storage are not connected yet. Browser reminders work while the page is open; they do not run in the background after it closes.

## Hosting

Daymark is a static site and can be deployed to a static hosting provider such as Vercel. Before enabling Google sign-in or cloud task sync, configure authentication and database access rules for the production domain.
