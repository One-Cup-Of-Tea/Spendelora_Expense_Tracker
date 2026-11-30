const Database = require("better-sqlite3");
const path = require("path");

const dataDirectory = path.join(__dirname, "data");
require("fs").mkdirSync(dataDirectory, { recursive: true });

const db = new Database(path.join(dataDirectory, "spendelora.db"));

db.pragma("journal_mode = WAL");

db.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        amount REAL NOT NULL CHECK (amount > 0),
        date TEXT NOT NULL
    )
`);

const sampleExpenses = [
    ["Weekly market run", "Groceries", 42.80, "2026-11-24"],
    ["Ramen with friends", "Dining", 14.50, "2026-11-23"],
    ["Bus to campus", "Transport", 2.75, "2026-11-23"],
    ["Music streaming", "Fun", 9.99, "2026-11-21"],
    ["Phone plan", "Bills", 65.00, "2026-11-19"]
];

const expenseCount = db.prepare(
    "SELECT COUNT(*) AS count FROM expenses"
).get().count;

if (expenseCount === 0) {
    const insert = db.prepare(`
        INSERT INTO expenses (name, category, amount, date)
        VALUES (?, ?, ?, ?)
    `);

    const insertSamples = db.transaction((items) => {
        for (const item of items) {
            insert.run(...item);
        }
    });

    insertSamples(sampleExpenses);
}

module.exports = db;
