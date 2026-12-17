import { useState, useEffect } from "react";
import "./ExpenseTracker.css";

function ExpenseTracker() {
  // 1. Store expenses using React state
  const [expenses, setExpenses] = useState(() => {

  const savedExpenses = localStorage.getItem("expenses");
  
  
  return savedExpenses ? JSON.parse(savedExpenses) : [];
  
}
);

const [editingId, setEditingId] = useState(null);

useEffect(() => {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}, [expenses]);

  // 2. Store form input values
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState("");
  const [transactionType, setTransactionType] = useState("Expense");
  const [transactionFilter, setTransactionFilter] = useState("All");

  // 3. Store filtering and searching values
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("All");


  // 4. Store validation error
  const [error, setError] = useState("");

  // 5. Add a new expense
  
    const handleAddExpense = (e) => {
    e.preventDefault();

    if (!title.trim() || !amount || !date) {
        setError("Please fill in all the fields.");
        return;
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        setError("Please enter a valid amount greater than zero.");
        return;
    }

    const newExpense = {
        id: editingId || crypto.randomUUID(),
        title: title.trim(),
        amount: Number(amount),
        category,
        date,
        type: transactionType,
    };

    if (editingId) {
        // Update existing expense
        setExpenses((prevExpenses) =>
        prevExpenses.map((expense) =>
            expense.id === editingId ? newExpense : expense
        )
        );
    } else {
        // Add a new expense
        setExpenses((prevExpenses) => [
        ...prevExpenses,
        newExpense,
        ]);
    }

    // Reset form
    setTitle("");
    setAmount("");
    setCategory("Food");
    setDate("");
    setError("");
    setEditingId(null);
    };


        // 6. Delete an expense
        const handleDelete = (id) => {
            setExpenses((prevExpenses) =>
            prevExpenses.filter((expense) => expense.id !== id)
            );
        };

        const handleEdit = (expense) => {
            setEditingId(expense.id);
            setTitle(expense.title);
            setAmount(String(expense.amount));
            setCategory(expense.category);
            setDate(expense.date);
            setError("");
            setTransactionType(expense.type || "Expense");

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
            };

        const handleExport = () => {
            const headers = ["Title", "Type", "Category", "Date", "Amount"];

            const rows = expenses.map((expense) => [
                expense.title,
                expense.type || "Expense",
                expense.category,
                expense.date,
                expense.amount,
            ]);

            const csvContent = [
                headers.join(","),
                ...rows.map((row) => row.join(","))
            ].join("\n");

            const blob = new Blob([csvContent], {
                type: "text/csv;charset=utf-8;",
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "my-transactions.csv";
            link.click();

            URL.revokeObjectURL(url);
            };

        // 7. Calculate total expenses
        
        const totalIncome = expenses.reduce(
        (total, expense) =>
            expense.type === "Income"
            ? total + expense.amount
            : total,
        0
        );

        const totalExpenses = expenses.reduce(
        (total, expense) =>
            expense.type !== "Income"
            ? total + expense.amount
            : total,
        0
        );

        const balance = totalIncome - totalExpenses;



                const monthlyExpenses = expenses.reduce((total, expense) => {
                const matchesMonth =
                    selectedMonth === "All" ||
                    expense.date.startsWith(selectedMonth);

                return matchesMonth && expense.type !== "Income"
                    ? total + expense.amount
                    : total;
                }, 0);


                // 8. Filter and search expenses
                const filteredExpenses = expenses.filter((expense) => {
                const matchesType =
                        transactionFilter === "All" ||
                        (transactionFilter === "Expense"
                            ? expense.type !== "Income"
                            : expense.type === "Income");
                const matchesCategory =
                    filter === "All" || expense.category === filter;

                const matchesSearch = expense.title
                    .toLowerCase()
                    .includes(search.toLowerCase());

                const matchesMonth =
                    selectedMonth === "All" ||
                    expense.date.startsWith(selectedMonth);

                return matchesCategory && matchesSearch && matchesMonth && matchesType;
                });

  return (
    <div className="tracker">
      <header className="tracker-header">
        <div>
          <h1>Expense Tracker</h1>
          <p>Manage your money, one expense at a time.</p>
        </div>
      </header>

      {/* Summary */}
      <section className="summary">
        <div className="summary-card">
          <span>Total Expenses</span>
          <h2>₹{totalExpenses.toFixed(2)}</h2>
        </div>

        <div className="summary-card">
          <span>Total Transactions</span>
          <h2>{expenses.length}</h2>
        </div>


        <div className="summary-card">
        <span>
            {selectedMonth === "All"
            ? "All-Time Spending"
            : "Selected Month Spending"}
        </span>

        <h2>₹{monthlyExpenses.toFixed(2)}</h2>
        </div>


        <div className="summary-card">
        <span>Total Income</span>
        <h2 className="income-text">
            +₹{totalIncome.toFixed(2)}
        </h2>
        </div>

        <div className="summary-card">
        <span>Total Expenses</span>
        <h2 className="expense-text">
            -₹{totalExpenses.toFixed(2)}
        </h2>
        </div>

        <div className="summary-card">
        <span>Remaining Balance</span>
        <h2 className="balance-text">
            ₹{balance.toFixed(2)}
        </h2>
        </div>

        <div className="summary-card">
        <span>Total Transactions</span>
        <h2>{expenses.length}</h2>
        </div>


      </section>

      {/* Add Expense Form */}
      <section className="form-section">
        <h2>Add New Expense</h2>

        <div className="form-group">
            <label>Transaction Type</label>

            <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
            >
                <option value="Expense">Expense</option>
                <option value="Income">Income</option>
            </select>
        </div>

        <form onSubmit={handleAddExpense}>
          <div className="form-grid">
            <div className="form-group">
              <label>Expense Name</label>
              <input
                type="text"
                placeholder="e.g. Groceries"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>Food</option>
                <option>Travel</option>
                <option>Shopping</option>
                <option>Education</option>
                <option>Entertainment</option>
                <option>Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="error">{error}</p>}
            <button type="submit" className="add-button">
            {editingId ? "Update Expense" : "+ Add Expense"}
            </button>

            {editingId && (
            <button
                type="button"
                className="cancel-button"
                onClick={() => {
                setEditingId(null);
                setTitle("");
                setAmount("");
                setCategory("Food");
                setDate("");
                setError("");
                }}
            >
                Cancel
            </button>
            )}
            setTransactionType("Expense");
        </form>
      </section>

      {/* Expense List */}
      <section className="expenses-section">
        <h2>Recent Transactions</h2>
        <button
            onClick={() => {
                if (window.confirm("Are you sure you want to delete all transactions?")) {
                setExpenses([]);
                }
            }}
            className="clear-button"
            >
            Clear All
        </button>

        <button
            type="button"
            className="export-button"
            onClick={handleExport}
            disabled={expenses.length === 0}
            >
            Export CSV
        </button>

        <div className="filters">
          <input
            type="text"
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option>All</option>
            <option>Food</option>
            <option>Travel</option>
            <option>Shopping</option>
            <option>Education</option>
            <option>Entertainment</option>
            <option>Other</option>
          </select>

          <select
            value={transactionFilter}
            onChange={(e) => setTransactionFilter(e.target.value)}
            >
            <option value="All">All Transactions</option>
            <option value="Income">Income Only</option>
            <option value="Expense">Expenses Only</option>
          </select>

        </div>

        

        <input
            type="month"
            value={selectedMonth === "All" ? "" : selectedMonth}
            onChange={(e) =>
                setSelectedMonth(e.target.value || "All")
            }
            />

        <div className="expense-list">
          {filteredExpenses.length === 0 ? (
            <p className="empty-message">
              No transactions found. Add your first transaction!
            </p>
          ) : (
            filteredExpenses.map((expense) => (
              <div className="expense-item" key={expense.id}>
                <div>
                  <h3>{expense.title}</h3>
                  <p>
                    {expense.type || "Expense"} · {expense.category} · {expense.date}
                </p>
                </div>

                <div className="expense-actions">
                    <strong
                        className={
                            expense.type === "Income"
                            ? "income-text"
                            : "expense-text"
                        }
                        >
                        {expense.type === "Income" ? "+" : "−"}
                        ₹{expense.amount.toFixed(2)}
                    </strong>

                    <button
                        type="button"
                        className="edit-button"
                        onClick={() => handleEdit(expense)}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        className="delete-button"
                        onClick={() => handleDelete(expense.id)}
                    >
                        Delete
                    </button>
                    </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default ExpenseTracker;

