// Amounts are integer cents. Remainder cents go to participants in listed order.
export function settle(people, expenses, repayments = []) {
  if (!Array.isArray(people) || people.length < 2 || new Set(people).size !== people.length ||
      people.some(name => typeof name !== "string" || !name.trim())) {
    throw new Error("Specify at least two unique participant names.");
  }
  if (!Array.isArray(expenses)) throw new Error("Expected an expense list.");
  if (!Array.isArray(repayments)) throw new Error("Expected a repayment list.");
  const balances = new Map(people.map(name => [name, 0]));
  let total = 0;
  for (const { payer, cents, participants } of expenses) {
    if (!balances.has(payer) || !Number.isSafeInteger(cents) || cents <= 0 ||
        !Array.isArray(participants) || participants.length === 0 ||
        new Set(participants).size !== participants.length || participants.some(p => !balances.has(p))) {
      throw new Error("Invalid expense or participants.");
    }
    total += cents;
    if (!Number.isSafeInteger(total)) throw new Error("Total exceeds integer precision.");
    balances.set(payer, balances.get(payer) + cents);
    const share = Math.floor(cents / participants.length);
    const remainder = cents % participants.length;
    participants.forEach((person, index) => {
      balances.set(person, balances.get(person) - share - Number(index < remainder));
    });
  }
  for (const { from, to, cents } of repayments) {
    if (!balances.has(from) || !balances.has(to) || from === to ||
        !Number.isSafeInteger(cents) || cents <= 0) {
      throw new Error("Invalid repayment.");
    }
    total += cents;
    if (!Number.isSafeInteger(total)) throw new Error("Total exceeds integer precision.");
    balances.set(from, balances.get(from) + cents);
    balances.set(to, balances.get(to) - cents);
  }
  const debtors = [...balances].filter(([, amount]) => amount < 0);
  const creditors = [...balances].filter(([, amount]) => amount > 0);
  const transfers = [];
  let d = 0, c = 0;
  while (d < debtors.length && c < creditors.length) {
    const cents = Math.min(-debtors[d][1], creditors[c][1]);
    transfers.push({ from: debtors[d][0], to: creditors[c][0], cents });
    debtors[d][1] += cents;
    creditors[c][1] -= cents;
    if (debtors[d][1] === 0) d++;
    if (creditors[c][1] === 0) c++;
  }
  return { balances: Object.fromEntries(balances), transfers };
}

export function recordRepayment(people, expenses, repayments, transfer) {
  const current = settle(people, expenses, repayments);
  if (!current.transfers.some(item => item.from === transfer.from &&
      item.to === transfer.to && item.cents === transfer.cents)) {
    throw new Error("This outstanding transfer has changed or is already settled.");
  }
  const updated = [...repayments, { ...transfer }];
  settle(people, expenses, updated);
  return updated;
}

export function parseRinggit(value) {
  const match = /^([0-9]+)(?:\.([0-9]{1,2}))?$/.exec(String(value).trim());
  if (!match) throw new Error("Enter a positive amount with at most two decimal places.");
  const cents = Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0"));
  if (!Number.isSafeInteger(cents) || cents <= 0) throw new Error("Amount is out of range.");
  return cents;
}
