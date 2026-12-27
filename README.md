# Daymark

Daymark is a calm, responsive to-do list for planning tasks, tracking progress, and keeping an eye on your schedule.

## Features

- Add tasks with a date, time, and priority
- Edit, complete, and delete tasks
- Search and sort the dashboard task list
- Filter tasks by all, today, or upcoming
- View scheduled tasks in mini and monthly calendars
- Set daily summary and overdue reminder preferences
- Enable browser notifications while the page is open
- Export and restore task and settings backups as JSON
- Save tasks and settings in browser local storage

## Project files

- `index.html` — app structure and content
- `styles.css` — layout, colors, responsive styles, and animations
- `app.js` — task behavior, calendar rendering, settings, notifications, and backup handling
- `daymark_logo.jpg` — Daymark sunrise logo
- `Daymark.html` — alternate HTML entry page using the same CSS and JavaScript

## Run locally

Open `index.html` in a modern browser. No build step or package installation is required.

Tasks and settings are stored in the browser where Daymark is opened. They do not sync across browsers or devices. Google sign-in, profile photos, and Firebase cloud storage are not connected yet. Browser reminders require the page to remain open.

## Hosting

This is a static site and can be hosted on services such as Vercel. For automatic deployments, connect the repository to the hosting provider after pushing it to GitHub. Configure authentication and database security before enabling cloud accounts or task sync.
