# BookTrack — Library Manager

A beginner-friendly React + Vite frontend for the library lending use case.

## Requirements
- Node.js 20.19+ or 22.12+
- VS Code (recommended)
- Internet connection for the first dependency installation

## 1. Install Node.js
Download the LTS version from https://nodejs.org/ and install it.
Restart your terminal after installation.

Verify:
```bash
node -v
npm -v
```

## 2. Open this project in VS Code
Extract the ZIP file. In VS Code select **File → Open Folder** and choose `booktrack-library-app`.

Open the integrated terminal: **Terminal → New Terminal**.

## 3. Install dependencies
Run this from the project root (the folder containing package.json):
```bash
npm install
```

## 4. Start the development server
```bash
npm run dev
```
Vite prints a local URL, usually `http://localhost:5173/`. Ctrl+click it in the terminal or paste it into your browser.

Keep the terminal running while you use the app. To stop it, press `Ctrl + C`.

## 5. Try the application
- Use **Add a book** to add a new book to the catalogue.
- Use **Add student** in the Students section to register a student.
- Use **Issue a book** to select an available book, choose a student and set a return date.
- Use **Return** in the book table to mark a borrowed book as returned.
- Search and filter by Available, Borrowed and Overdue.

The app saves its demo data in your browser's LocalStorage. It stays in that browser on that laptop, but it is not shared with other devices or users.

## 6. Create a production build
```bash
npm run build
```
The production-ready output is written to the `dist` folder.

## Project structure
```text
booktrack-library-app/
├── index.html
├── package.json
├── README.md
└── src/
    ├── App.jsx       # Screens, state, issue/return logic
    ├── main.jsx      # React entry point
    └── styles.css    # Layout and responsive styling
```

## Beginner learning path
1. Start with `src/main.jsx` to understand how React loads the app.
2. Open `src/App.jsx`. Find `useState` — it stores the books, students and current screen.
3. Find `initialBooks` — these are sample records shown the first time.
4. Read `issueBook()` — it changes an available book into a borrowed book.
5. Read `returnBook()` — it makes the book available again.
6. Open `src/styles.css` to change colours, spacing and responsive layout.

## Important limitations of this first version
- This is a frontend prototype. Data is stored only in the browser's LocalStorage.
- There is no login, server, central database, barcode scanning, email/SMS reminders or multi-user sync.
- The sample dashboard starts with 8 sample books, not 400. Add your real catalogue or replace `initialBooks` with your data.
- Before real deployment, add a backend API, database, authentication, input validation and backups.
