const API_URL = "/api/expenses";
const MONTHLY_BUDGET = 800;

const categoryBudgets = { Groceries: 250, Dining: 120 };

const categoryIcons = {
    Groceries: "◆",
    Dining: "✦",
    Transport: "→",
    Fun: "♫",
    Bills: "▤",
    Home: "⌂",
    Health: "✚",
    Shopping: "◇",
    Other: "•"
};

const categoryColors = {
    Groceries: "#e8a8b8",
    Dining: "#d8b9e8",
    Transport: "#a8c9d8",
    Fun: "#efc49e",
    Bills: "#b8a6d9",
    Home: "#b7cbb1",
    Health: "#e6b5a5",
    Shopping: "#d8c1a9",
    Other: "#c5c5c5"
};

const categories = Object.keys(categoryIcons);

let expenses = [];
let editingId = null;

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        throw new Error(data.error || "The request could not be completed.");
    }

    return data;
}

function formatMoney(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}

function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function validExpense(expense) {
    if (!expense || typeof expense !== "object") return false;

    if (!Number.isInteger(Number(expense.id)) || Number(expense.id) <= 0) {
        return false;
    }

    if (typeof expense.name !== "string" || !expense.name.trim()) {
        return false;
    }

    if (!categories.includes(expense.category)) {
        return false;
    }

    if (!Number.isFinite(Number(expense.amount)) || Number(expense.amount) <= 0) {
        return false;
    }

    if (typeof expense.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(expense.date)) {
        return false;
    }

    const parsedDate = new Date(`${expense.date}T00:00:00.000Z`);

    return Number.isFinite(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === expense.date;
}

async function loadExpenses() {
    const list = document.querySelector(".expense-list");

    if (list) {
        list.textContent = "Loading expenses...";
    }

    try {
        const data = await apiRequest(API_URL);

        if (!Array.isArray(data)) {
            throw new Error("The server returned an unexpected expense list.");
        }

        expenses = data.filter(validExpense).map(expense => ({
            ...expense,
            id: Number(expense.id),
            amount: Number(expense.amount)
        }));

        displayExpenses();
        updateDashboard();
    } catch (error) {
        expenses = [];
        displayExpenses();
        updateDashboard();
        showMessage(`Unable to load expenses: ${error.message}`, true);
    }
}

function getMonthlyExpenses() {
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    return expenses.filter(expense => expense.date.startsWith(month));
}

function getCategoryTotals(items) {
    return items.reduce((totals, expense) => {
        totals[expense.category] = (totals[expense.category] || 0) + Number(expense.amount);
        return totals;
    }, {});
}

function showMessage(message, isError = false) {
    const form = document.querySelector(".expense-form");
    if (!form) return;

    let output = form.querySelector(".form-error");

    if (!output) {
        output = document.createElement("p");
        output.className = "form-error";
        output.setAttribute("role", "status");
        form.appendChild(output);
    }

    output.textContent = message;
    output.style.color = isError ? "#b42318" : "var(--success)";
}

function setupFilters() {
    const list = document.querySelector(".expense-list");

    if (!list || document.querySelector(".expense-filters")) return;

    const filters = document.createElement("div");
    filters.className = "expense-filters";

    filters.innerHTML = `
        <input type="search" id="expenseSearch" placeholder="Search expenses..." aria-label="Search expenses">
        <select id="categoryFilter" aria-label="Filter by category">
            <option value="">All categories</option>
            ${categories.map(category => `<option value="${category}">${category}</option>`).join("")}
        </select>
        <input type="date" id="dateFilter" aria-label="Filter by date">
    `;

    list.parentNode.insertBefore(filters, list);
    filters.addEventListener("input", displayExpenses);
    filters.addEventListener("change", displayExpenses);
}

function displayExpenses() {
    const list = document.querySelector(".expense-list");
    if (!list) return;

    const search = document.querySelector("#expenseSearch")?.value.toLowerCase().trim() || "";
    const category = document.querySelector("#categoryFilter")?.value || "";
    const date = document.querySelector("#dateFilter")?.value || "";

    const filtered = [...expenses]
        .filter(expense => {
            const matchesSearch =
                expense.name.toLowerCase().includes(search) ||
                expense.category.toLowerCase().includes(search);

            return matchesSearch &&
                (!category || expense.category === category) &&
                (!date || expense.date === date);
        })
        .sort((a, b) => b.date.localeCompare(a.date));

    list.innerHTML = "";

    let previousDate = "";

    filtered.forEach(expense => {
        if (expense.date !== previousDate) {
            const dateLabel = document.createElement("p");
            dateLabel.className = "date-label";
            dateLabel.textContent = new Date(`${expense.date}T12:00:00`)
                .toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric"
                });

            list.appendChild(dateLabel);
            previousDate = expense.date;
        }

        const row = document.createElement("article");
        row.className = "expense-row";

        const icon = document.createElement("span");
        icon.className = `expense-icon ${expense.category.toLowerCase()}`;
        icon.textContent = categoryIcons[expense.category] || "•";
        icon.style.backgroundColor = categoryColors[expense.category] || "#c5c5c5";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = expense.name;

        const description = document.createElement("p");
        description.textContent = expense.category;

        details.append(name, description);

        const amount = document.createElement("strong");
        amount.className = "money";
        amount.textContent = formatMoney(expense.amount);

        const actions = document.createElement("div");
        actions.className = "expense-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.setAttribute("aria-label", `Edit ${expense.name}`);
        editButton.addEventListener("click", () => editExpense(expense.id));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete ${expense.name}`);
        deleteButton.addEventListener("click", () => deleteExpense(expense.id));

        actions.append(editButton, deleteButton);
        row.append(icon, details, amount, actions);
        list.appendChild(row);
    });

    if (!filtered.length) {
        const empty = document.createElement("p");
        empty.className = "empty-expenses";
        empty.textContent = expenses.length
            ? "No expenses match your search or filters."
            : "No expenses recorded yet. Add your first expense above!";

        list.appendChild(empty);
    }

    const count = document.querySelector(".expenses-card .sample-label");

    if (count) {
        count.textContent = `${filtered.length} ${filtered.length === 1 ? "entry" : "entries"}`;
    }
}

function updateDashboard() {
    const monthly = getMonthlyExpenses();
    const total = monthly.reduce((sum, expense) => sum + Number(expense.amount), 0);
    const remaining = MONTHLY_BUDGET - total;
    const categoriesTotal = getCategoryTotals(monthly);
    const entries = Object.entries(categoriesTotal).sort((a, b) => b[1] - a[1]);
    const topCategory = entries[0];
    const percentage = total / MONTHLY_BUDGET * 100;

    document.querySelectorAll(".total-card .month-total, .donut-center .money")
        .forEach(element => {
            element.textContent = formatMoney(total);
        });

    const budgetHeading = document.querySelector(".budget-card h2");

    if (budgetHeading) {
        const amounts = budgetHeading.querySelectorAll(".money");

        if (amounts[0]) amounts[0].textContent = formatMoney(total);
        if (amounts[1]) amounts[1].textContent = formatMoney(MONTHLY_BUDGET);
    }

    const progress = document.querySelector(".budget-fill");

    if (progress) {
        progress.style.width = `${Math.min(percentage, 100)}%`;
        progress.style.minWidth = total ? "12px" : "0";
    }

    const track = document.querySelector(".budget-card .progress-track");

    if (track) {
        track.setAttribute("aria-valuenow", total);
        track.setAttribute(
            "aria-valuetext",
            `${formatMoney(total)} of ${formatMoney(MONTHLY_BUDGET)} used`
        );
    }

    const caption = document.querySelector(".progress-caption");

    if (caption?.children.length >= 2) {
        caption.children[0].textContent = `${percentage.toFixed(1)}% used`;
        caption.children[1].textContent = `${formatMoney(remaining)} left`;
    }

    const state = document.querySelector(".budget-state");

    if (state) {
        state.textContent = total > MONTHLY_BUDGET ? "Over budget" : "On track";
    }

    const statCards = document.querySelectorAll(".stat-card");
    const day = new Date().getDate();

    if (statCards[0]) {
        const value = statCards[0].querySelector("strong");
        if (value) value.textContent = formatMoney(total / day);
    }

    if (statCards[1]) {
        const value = statCards[1].querySelector("strong");
        const small = statCards[1].querySelector("small");

        if (value) value.textContent = topCategory ? topCategory[0] : "None";

        if (small) {
            small.textContent = topCategory && total
                ? `${(topCategory[1] / total * 100).toFixed(1)}% of spending`
                : "No spending yet";
        }
    }

    if (statCards[2]) {
        const value = statCards[2].querySelector("strong");
        const small = statCards[2].querySelector("small");

        if (value) value.textContent = monthly.length;
        if (small) small.textContent = "expenses this month";
    }

    const insight = document.querySelector(".insight-card p");

    if (insight) {
        insight.textContent = topCategory
            ? `${topCategory[0]} is your top spending category this month.`
            : "No expenses recorded this month yet.";
    }

    updateCategoryBreakdown(categoriesTotal, total);
    updateCategoryBudgets(categoriesTotal);
    updateDonutChart(categoriesTotal, total);
    updateBarChart();
}

function updateCategoryBreakdown(totals, total) {
    const legend = document.querySelector(".legend");
    if (!legend) return;

    legend.innerHTML = "";

    Object.entries(totals)
        .sort((a, b) => b[1] - a[1])
        .forEach(([category, amount]) => {
            const item = document.createElement("li");

            const dot = document.createElement("span");
            dot.className = `legend-dot ${category.toLowerCase()}`;
            dot.style.backgroundColor = categoryColors[category] || "#c5c5c5";

            const label = document.createElement("span");
            label.textContent = category;

            const detail = document.createElement("small");
            detail.textContent = `${formatMoney(amount)} · ${(amount / total * 100).toFixed(1)}%`;

            label.appendChild(detail);
            item.append(dot, label);
            legend.appendChild(item);
        });

    if (!Object.keys(totals).length) {
        const empty = document.createElement("li");
        empty.textContent = "No spending to display";
        legend.appendChild(empty);
    }
}

function updateDonutChart(totals, total) {
    const donut = document.querySelector(".donut");
    if (!donut) return;

    if (!total) {
        donut.style.background = "#eeeeee";
        donut.setAttribute("aria-label", "No monthly spending");
        return;
    }

    let current = 0;

    const segments = Object.entries(totals).map(([category, amount]) => {
        const start = current;
        current += amount / total * 100;

        return `${categoryColors[category] || "#c5c5c5"} ${start}% ${current}%`;
    });

    donut.style.background = `conic-gradient(${segments.join(", ")})`;

    donut.setAttribute(
        "aria-label",
        Object.entries(totals)
            .map(([category, amount]) =>
                `${category}: ${(amount / total * 100).toFixed(1)}%`
            )
            .join(", ")
    );
}

function updateCategoryBudgets(totals) {
    document.querySelectorAll(".category-budget").forEach(row => {
        const label = row.querySelector("span");
        if (!label) return;

        const category = label.textContent.trim();
        const budget = categoryBudgets[category];

        if (!budget) return;

        const spent = totals[category] || 0;
        const amount = row.querySelector("strong");
        const fill = row.querySelector(".progress-fill");

        if (amount) {
            amount.textContent = `${formatMoney(spent)} of ${formatMoney(budget)}`;
        }

        if (fill) {
            fill.style.width = `${Math.min(spent / budget * 100, 100)}%`;
        }
    });
}

function updateBarChart() {
    const bars = [...document.querySelectorAll(".bar-item")];
    if (!bars.length) return;

    const now = new Date();
    const months = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

        const total = expenses
            .filter(expense => expense.date.startsWith(key))
            .reduce((sum, expense) => sum + Number(expense.amount), 0);

        months.push({
            total,
            label: date.toLocaleDateString("en-US", { month: "short" })
        });
    }

    const maximum = Math.max(...months.map(month => month.total), 1);

    bars.slice(-6).forEach((item, index) => {
        const month = months[index];
        const bar = item.querySelector(".bar");
        const value = item.querySelector(".bar-value");

        if (bar) {
            bar.style.setProperty("--bar-height", `${month.total / maximum * 100}%`);
        }

        if (value) value.textContent = formatMoney(month.total);

        item.classList.toggle("current", index === months.length - 1);
        item.setAttribute("aria-label", `${month.label}: ${formatMoney(month.total)}`);
    });
}

function editExpense(id) {
    const expense = expenses.find(item => String(item.id) === String(id));
    const form = document.querySelector(".expense-form");

    if (!expense || !form) return;

    form.elements.amount.value = expense.amount;
    form.elements.category.value = expense.category;
    form.elements.date.value = expense.date;
    form.elements.note.value = expense.name;

    editingId = expense.id;

    const button = form.querySelector('button[type="submit"]');

    if (button) {
        button.textContent = "Update expense";
    }

    let cancel = form.querySelector(".cancel-edit");

    if (!cancel) {
        cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "cancel-edit";
        cancel.textContent = "Cancel edit";

        button.insertAdjacentElement("afterend", cancel);
        cancel.addEventListener("click", resetForm);
    }
    const panel = form.closest("details");
    if (panel) panel.open = true;
    
    form.scrollIntoView({ behavior: "smooth", block: "center" });
}

function resetForm() {
    const form = document.querySelector(".expense-form");
    if (!form) return;

    form.reset();
    editingId = null;

    const button = form.querySelector('button[type="submit"]');

    if (button) {
        button.textContent = "Save expense";
    }

    form.querySelector(".cancel-edit")?.remove();

    const message = form.querySelector(".form-error");

    if (message) {
        message.textContent = "";
    }
}

async function deleteExpense(id) {
    const expense = expenses.find(item => String(item.id) === String(id));

    if (!expense || !confirm(`Delete "${expense.name}"?`)) return;

    try {
        await apiRequest(`${API_URL}/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

        if (String(editingId) === String(id)) {
            resetForm();
        }

        await loadExpenses();
        showMessage("Expense deleted successfully.");
    } catch (error) {
        showMessage(`Unable to delete expense: ${error.message}`, true);
    }
}

function setupExpenseForm() {
    const form = document.querySelector(".expense-form");
    if (!form) return;

    const amountInput = form.elements.amount;
    const categoryInput = form.elements.category;
    const dateInput = form.elements.date;
    const noteInput = form.elements.note;
    const button = form.querySelector('button[type="submit"]');

    if (!amountInput || !categoryInput || !dateInput || !noteInput || !button) {
        return;
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const amount = Number(amountInput.value);
        const category = categoryInput.value;
        const date = dateInput.value;
        const note = noteInput.value.trim();
        const today = localDateString();

        if (!amountInput.value.trim() || !Number.isFinite(amount) || amount <= 0) {
            showMessage("Enter an amount greater than zero.", true);
            amountInput.focus();
            return;
        }

        if (!categories.includes(category)) {
            showMessage("Please select a valid category.", true);
            categoryInput.focus();
            return;
        }

        if (
            !date ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            Number.isNaN(new Date(`${date}T12:00:00`).getTime())
        ) {
            showMessage("Please enter a valid date.", true);
            dateInput.focus();
            return;
        }

        if (date > today) {
            showMessage("The expense date cannot be in the future.", true);
            dateInput.focus();
            return;
        }

        const wasEditing = editingId !== null;

        const expense = {
            name: note || `${category} expense`,
            category,
            amount: Math.round(amount * 100) / 100,
            date
        };

        button.disabled = true;

        try {
            if (wasEditing) {
                await apiRequest(`${API_URL}/${encodeURIComponent(editingId)}`, {
                    method: "PUT",
                    body: JSON.stringify(expense)
                });
            } else {
                await apiRequest(API_URL, {
                    method: "POST",
                    body: JSON.stringify(expense)
                });
            }

            resetForm();
            await loadExpenses();

            showMessage(
                wasEditing
                    ? "Expense updated successfully."
                    : "Expense added successfully."
            );
        } catch (error) {
            showMessage(`Unable to save expense: ${error.message}`, true);
        } finally {
            button.disabled = false;
        }
    });

    dateInput.max = localDateString();
}

document.addEventListener("DOMContentLoaded", () => {
    setupFilters();
    setupExpenseForm();
    loadExpenses();
});