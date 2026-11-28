const STORAGE_KEY = "spendeloraExpenses";
const MONTHLY_BUDGET = 800;

const categoryBudgets = {
    Groceries: 250,
    Dining: 120
};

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

const sampleExpenses = [
    { id: 1, name: "Weekly market run", category: "Groceries", amount: 42.80, date: "2026-11-24" },
    { id: 2, name: "Ramen with friends", category: "Dining", amount: 14.50, date: "2026-11-23" },
    { id: 3, name: "Bus to campus", category: "Transport", amount: 2.75, date: "2026-11-23" },
    { id: 4, name: "Music streaming", category: "Fun", amount: 9.99, date: "2026-11-21" },
    { id: 5, name: "Phone plan", category: "Bills", amount: 65.00, date: "2026-11-19" }
];

let expenses;

try {
    const savedExpenses = localStorage.getItem(STORAGE_KEY);
    expenses = savedExpenses ? JSON.parse(savedExpenses) : sampleExpenses;
} catch (error) {
    console.error("Could not load saved expenses:", error);
    expenses = sampleExpenses;
}

function saveExpenses() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (error) {
        console.error("Could not save expenses:", error);
        alert("Your changes could not be saved in this browser.");
    }
}

function formatMoney(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}

function getMonthlyExpenses() {
    const now = new Date();

    return expenses.filter(expense => {
        const date = new Date(expense.date + "T12:00:00");
        return date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear();
    });
}

function getTotalSpent() {
    return getMonthlyExpenses().reduce(
        (total, expense) => total + expense.amount,
        0
    );
}

function getCategoryTotals() {
    const totals = {};

    getMonthlyExpenses().forEach(expense => {
        totals[expense.category] =
            (totals[expense.category] || 0) + expense.amount;
    });

    return totals;
}

function updateDashboard() {
    const monthlyExpenses = getMonthlyExpenses();
    const total = getTotalSpent();
    const remaining = MONTHLY_BUDGET - total;
    const categories = getCategoryTotals();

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

    const percentage = (total / MONTHLY_BUDGET) * 100;
    const progressFill = document.querySelector(".budget-fill");
    const progressTrack = document.querySelector(".budget-card .progress-track");

    if (progressFill) {
        progressFill.style.width = `${Math.min(percentage, 100)}%`;
    }

    if (progressTrack) {
        progressTrack.setAttribute("aria-valuenow", total);
        progressTrack.setAttribute(
            "aria-valuetext",
            `${formatMoney(total)} of ${formatMoney(MONTHLY_BUDGET)} used`
        );
    }

    const progressCaption = document.querySelector(".progress-caption");

    if (progressCaption) {
        progressCaption.children[0].textContent = `${percentage.toFixed(2)}% used`;
        progressCaption.children[1].textContent = `${formatMoney(remaining)} left`;
    }

    const budgetState = document.querySelector(".budget-state");

    if (budgetState) {
        budgetState.textContent = total > MONTHLY_BUDGET ? "Over budget" : "On track";
    }

    const latestDay = monthlyExpenses.length
        ? Math.max(...monthlyExpenses.map(expense => Number(expense.date.slice(8, 10))))
        : 1;

    const dailyAverage = total / latestDay;
    const statCards = document.querySelectorAll(".stat-card");

    if (statCards[0]) {
        statCards[0].querySelector("strong").textContent = formatMoney(dailyAverage);
    }

    const categoryEntries = Object.entries(categories).sort((a, b) => b[1] - a[1]);
    const topCategory = categoryEntries[0];

    if (statCards[1]) {
        statCards[1].querySelector("strong").textContent =
            topCategory ? topCategory[0] : "None";

        const percentageOfSpending = topCategory && total > 0
            ? (topCategory[1] / total) * 100
            : 0;

        statCards[1].querySelector("small").textContent =
            `${percentageOfSpending.toFixed(1)}% of spending`;
    }

    if (statCards[2]) {
        statCards[2].querySelector("strong").textContent = monthlyExpenses.length;
        statCards[2].querySelector("small").textContent = "little moments logged";
    }

    const insight = document.querySelector(".insight-card p");

    if (insight) {
        insight.innerHTML = topCategory
            ? `<strong>Little insight</strong><br>${topCategory[0]} is your top category this month.`
            : "<strong>Little insight</strong><br>No expenses recorded yet.";
    }

    const expenseCount = document.querySelector(".expenses-card .sample-label");

    if (expenseCount) {
        expenseCount.textContent = `${monthlyExpenses.length} entries`;
    }

    updateCategoryBreakdown(categories, total);
    updateCategoryBudgets(categories);
    updateDonutChart(categories, total);
    updateBarChart(total);
}

function updateCategoryBreakdown(categories, total) {
    const legend = document.querySelector(".legend");
    if (!legend) return;

    legend.innerHTML = "";

    Object.entries(categories)
        .sort((a, b) => b[1] - a[1])
        .forEach(([category, amount]) => {
            const percentage = total > 0 ? (amount / total) * 100 : 0;
            const item = document.createElement("li");
            const dot = document.createElement("span");

            dot.className = `legend-dot ${category.toLowerCase()}`;

            const text = document.createElement("span");
            text.textContent = category + " ";

            const small = document.createElement("small");
            small.textContent = `${formatMoney(amount)} · ${percentage.toFixed(1)}%`;

            text.appendChild(small);
            item.append(dot, text);
            legend.appendChild(item);
        });
}

function updateDonutChart(categories, total) {
    const donut = document.querySelector(".donut");
    if (!donut) return;

    if (total === 0) {
        donut.style.background = "#eeeeee";
        return;
    }

    let currentPercentage = 0;
    const segments = [];

    Object.entries(categories).forEach(([category, amount]) => {
        const percentage = (amount / total) * 100;
        const nextPercentage = currentPercentage + percentage;
        const color = categoryColors[category] || "#c5c5c5";

        segments.push(`${color} ${currentPercentage}% ${nextPercentage}%`);
        currentPercentage = nextPercentage;
    });

    donut.style.background = `conic-gradient(${segments.join(", ")})`;

    donut.setAttribute(
        "aria-label",
        "Monthly spending by category: " +
        Object.entries(categories)
            .map(([category, amount]) =>
                `${category}: ${((amount / total) * 100).toFixed(1)}%`
            ).join(", ")
    );
}

function updateCategoryBudgets(categories) {
    document.querySelectorAll(".category-budget").forEach(row => {
        const categoryName = row.querySelector("span").textContent.trim();
        const budget = categoryBudgets[categoryName];

        if (!budget) return;

        const spent = categories[categoryName] || 0;
        const percentage = (spent / budget) * 100;
        const amountText = row.querySelector("strong");

        if (amountText) {
            amountText.innerHTML =
                `${formatMoney(spent)} <em>of ${formatMoney(budget)}</em>`;
        }

        const fill = row.querySelector(".progress-fill");

        if (fill) {
            fill.style.width = `${Math.min(percentage, 100)}%`;
        }
    });
}

function updateBarChart(total) {
    const currentBar = document.querySelector(".bar-item.current");
    if (!currentBar) return;

    currentBar.querySelector(".bar-value").textContent = formatMoney(total);

    const historicalValues = [95, 120, 82, 120, 60.20];
    const maximum = Math.max(total, ...historicalValues, 1);
    const height = (total / maximum) * 100;

    currentBar.querySelector(".bar").style.setProperty(
        "--bar-height",
        `${height}%`
    );
}

function displayExpenses() {
    const expenseList = document.querySelector(".expense-list");
    if (!expenseList) return;

    expenseList.innerHTML = "";

    const monthlyExpenses = getMonthlyExpenses()
        .sort((a, b) => b.date.localeCompare(a.date));

    let previousDate = "";

    monthlyExpenses.forEach(expense => {
        if (expense.date !== previousDate) {
            const dateLabel = document.createElement("p");
            dateLabel.className = "date-label";

            const date = new Date(expense.date + "T12:00:00");

            dateLabel.textContent = date.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric"
            });

            expenseList.appendChild(dateLabel);
            previousDate = expense.date;
        }

        const row = document.createElement("article");
        row.className = "expense-row";

        const icon = document.createElement("span");
        icon.className = `expense-icon ${expense.category.toLowerCase()}`;
        icon.textContent = categoryIcons[expense.category] || "•";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = expense.name;

        const category = document.createElement("p");
        category.textContent = expense.category;

        details.append(name, category);

        const amount = document.createElement("strong");
        amount.className = "money";
        amount.textContent = formatMoney(expense.amount);

        row.append(icon, details, amount);
        expenseList.appendChild(row);
    });

    if (monthlyExpenses.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No expenses recorded this month yet.";
        expenseList.appendChild(empty);
    }
}

function setupExpenseForm() {
    const expenseForm = document.querySelector(".expense-form");
    if (!expenseForm) return;

    const amountInput = expenseForm.querySelector(
        '.form-grid label:first-child input'
    );

    const categoryInput = expenseForm.querySelector(".form-grid select");
    const dateInput = expenseForm.querySelector('input[type="date"]');
    const noteInput = expenseForm.querySelector(".expense-form > label input");
    const saveButton = expenseForm.querySelector("button");

    if (!amountInput || !categoryInput || !dateInput || !noteInput || !saveButton) {
        return;
    }

    saveButton.disabled = false;
    saveButton.textContent = "Save expense";

    const errorMessage = document.createElement("p");
    errorMessage.className = "form-error";
    errorMessage.setAttribute("role", "alert");
    expenseForm.insertBefore(errorMessage, saveButton);

    saveButton.addEventListener("click", () => {
        const amount = Number(amountInput.value.replace(/[$,]/g, "").trim());
        const category = categoryInput.value;
        const date = dateInput.value;
        const note = noteInput.value.trim();

        if (!amountInput.value.trim() || !Number.isFinite(amount) || amount <= 0) {
            errorMessage.textContent = "Please enter a valid amount greater than zero.";
            return;
        }

        if (!category || category === "Choose a category") {
            errorMessage.textContent = "Please select a category.";
            return;
        }

        if (!date) {
            errorMessage.textContent = "Please select a date.";
            return;
        }

        if (new Date(date + "T12:00:00") > new Date()) {
            errorMessage.textContent = "The expense date cannot be in the future.";
            return;
        }

        const now = new Date();
        const currentMonth =
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

        if (date.slice(0, 7) !== currentMonth) {
            errorMessage.textContent = "Please choose a date in the current month.";
            return;
        }

        const newExpense = {
            id: Date.now(),
            name: note || category + " expense",
            category,
            amount,
            date
        };

        expenses.push(newExpense);
        saveExpenses();

        errorMessage.textContent = "";
        amountInput.value = "";
        noteInput.value = "";

        displayExpenses();
        updateDashboard();

        alert("Your expense was added successfully!");
    });
}

document.addEventListener("DOMContentLoaded", () => {
    displayExpenses();
    updateDashboard();
    setupExpenseForm();
});