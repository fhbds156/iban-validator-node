# iban-validator-node

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/fhbds156/iban-validator-node/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/fhbds156/iban-validator-node/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Fastest Bulk IBAN Checksum Validator in Node, entered on make.fun: validate
each line of a bulk input as an IBAN (ISO 13616 mod-97) and write
`<CC> VALID` or `<CC> INVALID` per line. One pass over the raw bytes —
spaces skipped, case folded through a table, the running remainder kept in
small integers, no BigInt and no per-line strings — so roughly a hundred
thousand lines validate in a few tens of milliseconds.

## Run it

```sh
node main.ts            # graded form: reads /input/<id>.in, writes /output/<id>.out
node main.ts in.txt out.txt   # local form: explicit paths
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
