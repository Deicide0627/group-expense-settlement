import test from "node:test";
import assert from "node:assert/strict";
import { settle } from "./split.mjs";

test("splits remainder cents deterministically", () => {
  assert.deepEqual(settle(["A", "B", "C"], [{payer:"A", cents:100, participants:["A","B","C"]}]), {
    balances:{A:66,B:-33,C:-33}, transfers:[{from:"B",to:"A",cents:33},{from:"C",to:"A",cents:33}]
  });
});
test("nets offsetting expenses and handles subsets", () => {
  const result = settle(["A","B","C"], [
    {payer:"A",cents:600,participants:["B","C"]},
    {payer:"B",cents:200,participants:["A","B"]}
  ]);
  assert.deepEqual(result.balances,{A:500,B:-200,C:-300});
  assert.equal(result.transfers.reduce((total, t) => total+t.cents,0),500);
});
test("settled group requires no transfers", () => {
  assert.deepEqual(settle(["A","B"],[]).transfers,[]);
});
test("rejects duplicate participant and fractional cents", () => {
  const people = ["A","B"];
  assert.throws(() => settle(people,[{payer:"A",cents:100,participants:["B","B"]}]));
  assert.throws(() => settle(people,[{payer:"A",cents:2.5,participants:["B"]}]));
});
