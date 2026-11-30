
const express = require("express");
const path = require("path");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

const allowedCategories = [
    "Groceries",
    "Dining",
    "Transport",
    "Home",
    "Health",
    "Shopping",
    "Fun",
    "Bills",
    "Other"
];

app.use(express.json());

function validateExpense(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return "A valid expense object is required.";
    }

    const { name, category, amount, date } = data;

    if (typeof name !== "string" || !name.trim()) {
        return "Expense name is required.";
    }

    if (!allowedCategories.includes(category)) {
        return "Please provide a valid expense category.";
    }

    if (
        amount === "" ||
        amount === null ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
    ) {
        return "Amount must be a number greater than zero.";
    }

    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return "Please provide a valid date in YYYY-MM-DD format.";
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
        !Number.isFinite(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        return "Please provide a valid date in YYYY-MM-DD format.";
    }

    return null;
}

// Serve the existing frontend.
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "Project.html"));
});

app.get("/Project.js", (req, res) => {
    res.sendFile(path.join(__dirname, "Project.js"));
});

app.use("/css", express.static(path.join(__dirname, "css")));
app.use("/js", express.static(path.join(__dirname, "js")));

app.get("/spendelora-logo.png", (req, res) => {
    res.sendFile(path.join(__dirname, "Spendelora Logo.png"));
});

app.get("/favicon.svg", (req, res) => {
    res.sendFile(path.join(__dirname, "favicon.svg"));
});

// Health check.
app.get("/api/health", (req, res) => {
    res.json({ status: "OK", message: "Spendelora API is running." });
});

// Retrieve all expenses.
app.get("/api/expenses", (req, res) => {
    const expenses = db.prepare(`
        SELECT id, name, category, amount, date
        FROM expenses
        ORDER BY date DESC, id DESC
    `).all();

    res.json(expenses);
});

// Add an expense.
app.post("/api/expenses", (req, res) => {
    const error = validateExpense(req.body);

    if (error) {
        return res.status(400).json({ error });
    }

    const { name, category, amount, date } = req.body;

    const result = db.prepare(`
        INSERT INTO expenses (name, category, amount, date)
        VALUES (?, ?, ?, ?)
    `).run(name.trim(), category, Number(amount), date);

    const newExpense = db.prepare(
        "SELECT id, name, category, amount, date FROM expenses WHERE id = ?"
    ).get(result.lastInsertRowid);

    res.status(201).json(newExpense);
});

// Update an existing expense.
app.put("/api/expenses/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid expense ID." });
    }

    const error = validateExpense(req.body);

    if (error) {
        return res.status(400).json({ error });
    }

    const { name, category, amount, date } = req.body;

    const result = db.prepare(`
        UPDATE expenses
        SET name = ?, category = ?, amount = ?, date = ?
        WHERE id = ?
    `).run(name.trim(), category, Number(amount), date, id);

    if (result.changes === 0) {
        return res.status(404).json({ error: "Expense not found." });
    }

    const updatedExpense = db.prepare(
        "SELECT id, name, category, amount, date FROM expenses WHERE id = ?"
    ).get(id);

    res.json(updatedExpense);
});

// Delete an expense.
app.delete("/api/expenses/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid expense ID." });
    }

    const result = db.prepare(
        "DELETE FROM expenses WHERE id = ?"
    ).run(id);

    if (result.changes === 0) {
        return res.status(404).json({ error: "Expense not found." });
    }

    res.json({ message: "Expense deleted successfully." });
});

// Handle unknown API routes.
app.use("/api", (req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
});
// Handle invalid JSON and other server errors.
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            error: "Invalid JSON format. Please check your request body."
        });
    }

    console.error("Server error:", err);

    return res.status(500).json({
        error: "Internal server error."
    });
});

app.listen(PORT, () => {
    console.log(`Spendelora server running at http://localhost:${PORT}`);
});
