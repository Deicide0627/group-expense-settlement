# Group Expense Settlement

## Interactive web demo (no account required)

Serve this directory with `python -m http.server 8080 --bind 127.0.0.1` and
open http://127.0.0.1:8080. Load the fictional demo or add members and
expenses, choose who shares each bill, and inspect balances and transfers.
Remove an expense to recalculate. The page uses the same settlement module
as the Node.js CLI. Inputs stay in memory in your browser and reset when
the page reloads. The static page and core module can be hosted together.

When a suggested repayment has been completed outside the app, click
**Mark as paid** next to that specific transfer. The outstanding balance
recalculates for both people and the payment appears under Repayment history.
Click **Undo** to remove an incorrectly recorded payment. The CLI also accepts
an optional `repayments` array in its JSON input, with `from`, `to` and integer
`cents` for completed transfers. Repayments are records of actual payments,
so editing expenses afterward can create new outstanding balances.

A JavaScript tool for calculating who owes whom after group expenses. Run with Node.js 20+.

```sh
node split.mjs example.json
node --test
```

The fictional example combines a shared meal and a two-person expense. Amounts are integer cents (e.g. 100 = RM 1.00); fractional remainder cents are allocated to the first listed participants. The result reports net balances and a deterministic list of transfers. Positive balances are owed money and negative balances owe money. The algorithm settles every balance, without claiming to globally minimize the number of transactions. It calculates suggestions only and never transfers money.
