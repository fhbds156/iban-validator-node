// Fastest Bulk IBAN Checksum Validator in Node (make.fun bounty entry).
//
// One pass over the raw input bytes, line by line (each line end found with
// the native Buffer.indexOf), and no string is ever built for a line. A
// 256-entry table classifies every byte: 0..9 for a digit, 10..35 for a
// letter of either case, 36 for anything else, 37 for space. The first four
// non-space characters (the head) are kept aside and checked against
// [A-Z]{2}\d{2} up front, so a line whose head already fails is answered
// without scanning its body. Every body character then steps a running
// mod-97 remainder through a precomputed transition table,
// trans[rem*64 + v] = (rem*10 + v) mod 97 for a digit and
// (rem*100 + v) mod 97 for a letter, so the remainder stays below 97 and
// no division or BigInt appears in the loop; the first body character
// outside A-Z0-9, or a 35th character, settles the line as INVALID at once.
// Finally the held-back head (two letters and two check digits, six
// expanded digits) is appended to the body number: appending six digits
// multiplies by 10^6, and 10^6 mod 97 is 27.
//
// A line is VALID when, after removing spaces and upper-casing, it is
// 15..34 characters, matches /^[A-Z]{2}\d{2}[A-Z0-9]+$/, and the rearranged
// number is 1 mod 97. The answer is "<CC> VALID" / "<CC> INVALID" with CC
// the first two characters when both are A-Z, else "XX INVALID". Bytes of a
// multi-byte UTF-8 character are never A-Z or 0-9, so such a character
// fails the pattern (and the CC test when it comes first) exactly as a
// character-wise check would decide; length is only consulted for lines
// that are otherwise pattern-clean ASCII, where bytes equal characters.
//
// Graded runs read the single file in the input directory
// (MAKEFUN_INPUT_DIR, else /input) and write <id>.out in the output
// directory (MAKEFUN_OUTPUT_DIR, else /output). Passing two path arguments
// instead reads and writes those paths, which is how the entry is exercised
// locally against the kit examples.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

// norm[b]: b upper-cased when it is a-z, else b itself (used for the head).
const norm = new Uint8Array(256);
// code[b]: 0..9 digit value, 10..35 letter value (either case), 36 other,
// 37 space. LF never reaches this table: it bounds each line.
const code = new Uint8Array(256).fill(36);
for (let b = 0; b < 256; b++) norm[b] = b >= 97 && b <= 122 ? b - 32 : b;
for (let d = 0; d <= 9; d++) code[48 + d] = d;
for (let c = 0; c < 26; c++) {
  code[65 + c] = 10 + c;
  code[97 + c] = 10 + c;
}
code[32] = 37;
// trans[(rem << 6) + v]: remainder after appending a character of value v.
// The stride is 64 rather than 36 so the index is a shift and an add.
const trans = new Uint8Array(97 * 64);
for (let r = 0; r < 97; r++) {
  for (let v = 0; v < 36; v++) {
    trans[(r << 6) + v] = (r * (v < 10 ? 10 : 100) + v) % 97;
  }
}

const argIn = process.argv[2];
let buf;
let outPath;
if (argIn) {
  buf = readFileSync(argIn);
  outPath = process.argv[3];
} else {
  const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const name = readdirSync(inDir)[0];
  buf = readFileSync(inDir + '/' + name);
  outPath = outDir + '/' + name.slice(0, -3) + '.out';
}

const n = buf.length;
// Answers are at most 11 bytes per line; grow if a test of mostly empty
// lines ever needs more than this first allocation.
let out = Buffer.allocUnsafe(n * 2 + 1024);
let o = 0;

let start = 0;
while (start < n) {
  let end = buf.indexOf(10, start);
  if (end === -1) end = n;

  // Head phase: the first four non-space characters.
  let i = start;
  let pos = 0; // non-space characters seen on this line
  let c0 = 0;
  let c1 = 0;
  let c2 = 0;
  let c3 = 0;
  while (i < end && pos < 4) {
    const b = buf[i++];
    if (b !== 32) {
      const u = norm[b];
      if (pos === 0) c0 = u;
      else if (pos === 1) c1 = u;
      else if (pos === 2) c2 = u;
      else c3 = u;
      pos++;
    }
  }

  const ccOk = c0 >= 65 && c0 <= 90 && c1 >= 65 && c1 <= 90;
  let valid = false;
  if (ccOk && c2 >= 48 && c2 <= 57 && c3 >= 48 && c3 <= 57 && pos === 4) {
    // Body phase: step the remainder until the line ends, a character
    // outside A-Z0-9 appears, or a 35th character makes it too long.
    let rem = 0;
    let bad = 0;
    while (i < end && pos < 35) {
      const v = code[buf[i++]];
      if (v < 36) {
        rem = trans[(rem << 6) + v];
        pos++;
      } else if (v === 36) {
        bad = 1;
        break;
      }
      // v === 37 is a space: skipped.
    }
    if (!bad && pos >= 15 && pos <= 34) {
      // Append the head's six expanded digits to the body number.
      const head = (c0 - 55) * 10000 + (c1 - 55) * 100 + (c2 - 48) * 10 + (c3 - 48);
      valid = (rem * 27 + head) % 97 === 1;
    }
  }

  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2 + 1024);
    out.copy(bigger, 0, 0, o);
    out = bigger;
  }
  out[o++] = ccOk ? c0 : 88; // 'X'
  out[o++] = ccOk ? c1 : 88;
  out[o++] = 32; // ' '
  if (valid) {
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
  } else {
    out[o++] = 73; // I
    out[o++] = 78; // N
    out[o++] = 86; // V
    out[o++] = 65; // A
    out[o++] = 76; // L
    out[o++] = 73; // I
    out[o++] = 68; // D
  }
  out[o++] = 10;

  start = end + 1;
}

writeFileSync(outPath, out.subarray(0, o));
