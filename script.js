// ======== DOM Elements ========
const form = document.getElementById("transaction-form");
const incomeList = document.getElementById("income-list");
const expenseList = document.getElementById("expense-list");
const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceEl = document.getElementById("balance");
const resetAllBtn = document.getElementById("reset-all");
const startDateEl = document.getElementById("start-date");
const endDateEl = document.getElementById("end-date");
const filterBtn = document.getElementById("filter-btn");
const resetFilterBtn = document.getElementById("reset-filter");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// ======== Chart.js Setup ========
let expenseChart;
function updateChart() {
  const ctx = document.getElementById("expense-chart").getContext("2d");
  const categories = ["Food", "Transport", "Bills", "Entertainment", "Other"];
  const categoryTotals = categories.map(cat =>
    transactions
      .filter(t => t.type === "expense" && t.category === cat)
      .reduce((sum, t) => sum + Number(t.amount), 0)
  );

  if (expenseChart) expenseChart.destroy();

  expenseChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: categories,
      datasets: [
        {
          data: categoryTotals,
          backgroundColor: ["#f87171", "#facc15", "#60a5fa", "#34d399", "#a78bfa"],
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
        },
      },
    },
  });
}

// ======== Utility Functions ========
function saveToLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function updateTotals() {
  const income = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const expense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = income - expense;

  totalIncomeEl.textContent = `₹${income}`;
  totalExpenseEl.textContent = `₹${expense}`;
  balanceEl.textContent = `₹${balance}`;
}

function renderList(filtered = null) {
  const data = filtered || transactions;
  incomeList.innerHTML = "";
  expenseList.innerHTML = "";

  data.forEach((t, index) => {
    const li = document.createElement("li");
    li.classList.add(t.type);
    li.innerHTML = `
      <span>${t.title} - ₹${t.amount} (${t.category}) <br><small>${t.date}</small></span>
      <div>
        <button onclick="editTransaction(${index})">✏️</button>
        <button onclick="deleteTransaction(${index})">🗑️</button>
      </div>
    `;
    if (t.type === "income") {
      incomeList.appendChild(li);
    } else {
      expenseList.appendChild(li);
    }
  });

  updateTotals();
  updateChart();
}

// ======== CRUD Operations ========
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;
  const type = document.getElementById("type").value;

  if (!title || !amount || !category || !date || !type) return alert("Please fill all fields.");

  transactions.push({ title, amount: Number(amount), category, date, type });
  saveToLocalStorage();
  renderList();

  form.reset();
});

function deleteTransaction(index) {
  if (!confirm("Delete this transaction?")) return;
  transactions.splice(index, 1);
  saveToLocalStorage();
  renderList();
}

function editTransaction(index) {
  const t = transactions[index];
  document.getElementById("title").value = t.title;
  document.getElementById("amount").value = t.amount;
  document.getElementById("category").value = t.category;
  document.getElementById("date").value = t.date;
  document.getElementById("type").value = t.type;

  deleteTransaction(index);
}

// ======== Reset All ========
resetAllBtn.addEventListener("click", () => {
  if (!confirm("Are you sure you want to clear all data?")) return;
  transactions = [];
  saveToLocalStorage();
  renderList();
});

// ======== Filters ========
filterBtn.addEventListener("click", () => {
  const start = startDateEl.value ? new Date(startDateEl.value) : null;
  const end = endDateEl.value ? new Date(endDateEl.value) : null;

  if (!start && !end) return renderList();

  const filtered = transactions.filter(t => {
    const tDate = new Date(t.date);
    return (!start || tDate >= start) && (!end || tDate <= end);
  });

  renderList(filtered);
});

resetFilterBtn.addEventListener("click", () => {
  startDateEl.value = "";
  endDateEl.value = "";
  renderList();
});

// ======== Initialize ========
renderList();
