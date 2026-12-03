# Group Expense Settlement

A JavaScript tool for calculating who owes whom after group expenses. Run with Node.js 20+.

```sh
node split.mjs example.json
node --test
```

The fictional example combines a shared meal and a two-person expense. Amounts are integer cents (e.g. 100 = RM 1.00); fractional remainder cents are allocated to the first listed participants. The result reports net balances and a deterministic list of transfers. Positive balances are owed money and negative balances owe money. The algorithm settles every balance, without claiming to globally minimize the number of transactions. It calculates suggestions only and never transfers money.
