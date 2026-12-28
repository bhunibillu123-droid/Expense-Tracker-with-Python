import csv
import os
from datetime import date

FILE_NAME = "expenses.csv"

# Load and migrate previous data
def load_transactions():
    transactions = []

    if not os.path.exists(FILE_NAME):
        return transactions

    with open(FILE_NAME, "r", newline="") as file:
        reader = csv.DictReader(file)

        for row in reader:
            if "type" in row:
                transactions.append(row)
            else:
                # Convert old CSV records
                transactions.append({
                    "date": str(date.today()),
                    "type": "Expense",
                    "name": row["name"],
                    "amount": row["amount"],
                    "category": row["category"]
                })

    return transactions


# Save transactions
def save_transactions():
    fields = ["date", "type", "name", "amount", "category"]

    with open(FILE_NAME, "w", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=fields)
        writer.writeheader()
        writer.writerows(transactions)


transactions = load_transactions()

# Save migrated data in the new format
save_transactions()


# Add income or expense
def add_transaction(transaction_type):
    name = input("Enter description: ")

    try:
        amount = float(input("Enter amount: "))

        if amount <= 0:
            print("Amount must be greater than zero!")
            return

    except ValueError:
        print("Enter a valid number!")
        return

    category = input("Enter category: ")

    transaction = {
        "date": str(date.today()),
        "type": transaction_type,
        "name": name,
        "amount": str(amount),
        "category": category
    }

    transactions.append(transaction)
    save_transactions()

    print(transaction_type, "added successfully!")


# View transaction history
def view_transactions():
    if not transactions:
        print("No transactions found!")
        return

    print("\n--- TRANSACTION HISTORY ---")

    for item in transactions:
        print(
            item["date"],
            "|", item["type"],
            "|", item["name"],
            "| Rs.", item["amount"],
            "|", item["category"]
        )


# Calculate financial summary
def show_balance():
    income = sum(
        float(t["amount"])
        for t in transactions
        if t["type"] == "Income"
    )

    expenses = sum(
        float(t["amount"])
        for t in transactions
        if t["type"] == "Expense"
    )

    balance = income - expenses

    print("\n--- FINANCIAL SUMMARY ---")
    print("Total Income:   Rs.", income)
    print("Total Expenses: Rs.", expenses)
    print("Remaining Balance: Rs.", balance)


# Category-wise expense report
def category_report():
    categories = {}

    for item in transactions:
        if item["type"] == "Expense":
            category = item["category"]
            amount = float(item["amount"])

            categories[category] = (
                categories.get(category, 0) + amount
            )

    print("\n--- CATEGORY REPORT ---")

    if not categories:
        print("No expenses available!")
        return

    for category, amount in categories.items():
        print(category, ":", "Rs.", amount)


# Main application
while True:

    print("\n===== SMART EXPENSE TRACKER =====")
    print("1. Add Income")
    print("2. Add Expense")
    print("3. View Transactions")
    print("4. Financial Summary")
    print("5. Category Report")
    print("6. Exit")

    choice = input("Choose an option: ")

    if choice == "1":
        add_transaction("Income")

    elif choice == "2":
        add_transaction("Expense")

    elif choice == "3":
        view_transactions()

    elif choice == "4":
        show_balance()

    elif choice == "5":
        category_report()

    elif choice == "6":
        print("Thank you for using Smart Expense Tracker!")
        break

    else:
        print("Invalid choice!")