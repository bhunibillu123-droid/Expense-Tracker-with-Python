const form = document.getElementById("expenseForm");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("transactionDate");

const transactionList = document.getElementById("transactionList");
const emptyMessage = document.getElementById("emptyMessage");

let transactions = JSON.parse(
    localStorage.getItem("expenseTransactions") || "[]"
);

let pieChart;
let barChart;


// Currency formatting
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}


// Set current date
const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
});

document.getElementById("currentDate").textContent = today;

dateInput.value = new Date().toLocaleDateString("en-CA");


// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "expenseTransactions",
        JSON.stringify(transactions)
    );
}


// Add transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: Date.now() + Math.random(),
        description: description,
        amount: amount,
        type: typeInput.value,
        category: categoryInput.value,
        date: dateInput.value
    };

    transactions.push(transaction);

    saveTransactions();

    form.reset();
    dateInput.value = new Date().toLocaleDateString("en-CA");

    updateDashboard();

});


// Display transaction history
function displayTransactions() {

    transactionList.innerHTML = "";

    emptyMessage.style.display =
        transactions.length === 0 ? "block" : "none";

    transactions.forEach(function(transaction) {

        const row = document.createElement("tr");

        const dateCell = document.createElement("td");
        dateCell.textContent = transaction.date;

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = transaction.description;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category;

        const typeCell = document.createElement("td");
        typeCell.textContent = transaction.type;
        typeCell.className =
            transaction.type === "income"
                ? "income-text"
                : "expense-text";

        const amountCell = document.createElement("td");
        amountCell.textContent = formatCurrency(transaction.amount);
        amountCell.className = typeCell.className;

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        actionCell.appendChild(deleteButton);

        row.append(
            dateCell,
            descriptionCell,
            categoryCell,
            typeCell,
            amountCell,
            actionCell
        );

        transactionList.appendChild(row);

    });
}


// Calculate dashboard totals
function updateDashboard() {

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expenses;

    document.getElementById("income").textContent =
        formatCurrency(income);

    document.getElementById("expenses").textContent =
        formatCurrency(expenses);

    document.getElementById("balance").textContent =
        formatCurrency(balance);

    displayTransactions();

    updatePieChart();

    updateBarChart();

}


// Delete transaction
function deleteTransaction(id) {

    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(t => t.id !== id);

    saveTransactions();

    updateDashboard();

}


// Pie chart
function updatePieChart() {

    const categories = {};

    transactions
        .filter(t => t.type === "expense")
        .forEach(t => {

            categories[t.category] =
                (categories[t.category] || 0) + t.amount;

        });

    const labels = Object.keys(categories);
    const values = Object.values(categories);

    if (pieChart) {
        pieChart.destroy();
    }

    pieChart = new Chart(
        document.getElementById("pieChart"),
        {
            type: "doughnut",

            data: {
                labels: labels,

                datasets: [{
                    data: values,
                    backgroundColor: [
                        "#2563eb",
                        "#16a34a",
                        "#f59e0b",
                        "#dc2626",
                        "#9333ea",
                        "#0891b2",
                        "#64748b"
                    ],
                    borderWidth: 2
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );

}


// Monthly bar chart
function updateBarChart() {

    const monthlyData = {};

    transactions.forEach(t => {

        const month = t.date.slice(0, 7);

        if (!monthlyData[month]) {
            monthlyData[month] = {
                income: 0,
                expense: 0
            };
        }

        if (t.type === "income") {
            monthlyData[month].income += t.amount;
        } else {
            monthlyData[month].expense += t.amount;
        }

    });

    const months = Object.keys(monthlyData).sort();

    if (barChart) {
        barChart.destroy();
    }

    barChart = new Chart(
        document.getElementById("barChart"),
        {
            type: "bar",

            data: {
                labels: months,

                datasets: [
                    {
                        label: "Income",
                        data: months.map(m => monthlyData[m].income),
                        backgroundColor: "#16a34a"
                    },
                    {
                        label: "Expenses",
                        data: months.map(m => monthlyData[m].expense),
                        backgroundColor: "#dc2626"
                    }
                ]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        }
    );

}
// Initial dashboard
updateDashboard();