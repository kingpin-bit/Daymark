<div align="center">
  <img src="daymark_logo_high_resolution.png" alt="Daymark sunrise logo" width="120">
  <h1>Daymark</h1>
  <p><strong>Make every day count.</strong></p>
  <p>A calm, responsive to-do list for planning tasks and keeping your day in view.</p>
</div>

## Features at a glance

### Your account, your way
- **Google sign-in:** Get started with your existing Google account.
- **Email sign-in:** Register or log in with an email address and password.
- **Stay signed in:** Your session is remembered until you choose to sign out.
- **Personal profile:** See your account name, email address, and Google profile photo.

### Plan your day
- **Capture tasks:** Add a task with a date, time, and priority.
- **Stay organised:** Edit tasks, mark them complete, or delete them.
- **Find things quickly:** Search, sort, and filter tasks by date or status.
- **See what's ahead:** Use the calendar views to review your schedule.

### Keep track of your progress
- **Daily overview:** See pending, due-today, and completed task counts.
- **Helpful reminders:** Set daily summaries and overdue task reminders.
- **Browser notifications:** Enable notifications while Daymark is open.
- **Back up your data:** Export tasks and settings, then restore them from a JSON backup.

## Sign-in options

Daymark uses **Firebase Authentication** and currently supports:

1. **Continue with Google** — sign in with an existing Google account.
2. **Email and password** — create an account or sign in with your registered email address and password.

After successful sign-in, Daymark displays the account name and email address, and uses the Google profile photo when one is available. Your authentication session is retained by Firebase across browser visits; use **Sign out** in the account menu to end the session.

## Run Daymark locally

Because the app uses JavaScript modules and Firebase, run it through a local web server rather than opening the HTML file directly.

For example, in VS Code:

1. Open the project folder.
2. Start the **Live Server** extension.
3. Visit the local address shown by Live Server, such as `http://127.0.0.1:5500/index.html`.

## Firebase setup

To use authentication with your own Firebase project:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Register a web app and place its web-app configuration in `firebase.js`.
3. In **Authentication → Sign-in method**, enable **Google** and **Email/Password**.
4. In **Authentication → Settings → Authorized domains**, add the domains where Daymark will run, including `localhost` or `127.0.0.1` for local development as appropriate, and your production domain.
5. Save the configuration and reload Daymark.

Only use the Firebase **web app configuration** in the frontend. Never commit service-account private keys, admin SDK credentials, or other private secrets to this repository.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Main app page and sign-in interface |
| `styles.css` | App layout, theme, responsive styles, and animations |
| `app.js` | Tasks, calendars, settings, notifications, account display, and app interactions |
| `auth.js` | Firebase email/password sign-in, Google sign-in, registration, and sign-out functions |
| `firebase.js` | Firebase app and service initialization |
| `daymark_logo_high_resolution.png` | Daymark sunrise logo |
| `Daymark-standalone.html` | Self-contained version of the app |
| `package.json` | Project package metadata |

## Data and current limitations

Authentication is handled by Firebase. **Tasks and app settings are currently stored in the browser's local storage**, so they do not automatically sync between browsers or devices and are not yet linked to each signed-in user's Firebase account. Signing in does not, by itself, provide cloud backup or cross-device task synchronisation.

Browser reminders and notifications work while the app is open and permitted by the browser; they are not guaranteed to run after the page or browser is closed.

## Hosting

Daymark is a static web app and can be deployed to a static hosting provider such as Vercel or GitHub Pages. Before deploying, add the production domain to Firebase Authentication's authorized domains. Keep Firebase security rules and any future database access rules appropriately restricted before adding cloud task synchronisation.
