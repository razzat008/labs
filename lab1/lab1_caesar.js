// Lab 1: Caesar cipher with a bitwise key (JavaScript version of lab1_caesar.py).
// Every arithmetic step is a bitwise operation (&, ^, <<, ~, >>>): no +, - or %.
// `node lab1_caesar.js` prints a sample; index.html uses these functions interactively.

const KEY = 0b00000101; // key given in bits: 00000101 = 5


function bitAdd(a, b) {
  // a + b by carry propagation. `>>> 0` is how JS masks to an unsigned 32-bit
  // value (Python's `& MASK`); a carry out of bit 31 is dropped, so the sum
  // wraps at 2 ** 32 like the Python version.
  a >>>= 0;
  b >>>= 0;
  while (b) {
    const carry = (a & b) << 1;
    a = (a ^ b) >>> 0;
    b = carry >>> 0;
  }
  return a;
}


function bitSub(a, b) {
  // a - b, for a >= b: add the two's complement of b, which is (~b) + 1.
  return bitAdd(a, bitAdd((~b) >>> 0, 1));
}


const NEG26 = bitAdd((~26) >>> 0, 1); // two's complement of 26 = 2 ** 32 - 26


function mod26(x) {
  // Reduce a non-negative x to 0..25 by subtracting 26 until it fits.
  while (x >= 26) x = bitAdd(x, NEG26);
  return x;
}


function shiftChar(ch, key) {
  const code = ch.charCodeAt(0);
  const base = code >= 65 && code <= 90 ? 65 : code >= 97 && code <= 122 ? 97 : 0;
  if (base === 0) return { ch: ch, out: ch }; // not a letter: copied through unchanged
  const idx = bitSub(code, base); // A/a = 0 ... Z/z = 25
  const sum = bitAdd(idx, key);
  const mod = mod26(sum);
  return {
    ch: ch,
    base: base,
    idx: idx,
    key: key,
    sum: sum,
    mod: mod,
    out: String.fromCharCode(bitAdd(base, mod)),
  };
}


// encrypt() and decrypt() return { text, rows }: the result string, plus the
// shiftChar() record of every character (used by the interactive page).
function crypt(text, key, decrypting) {
  let k = mod26(key);
  if (decrypting && k !== 0) k = bitSub(26, k); // shift back by the additive inverse
  const rows = Array.from(text, (ch) => shiftChar(ch, k));
  return { text: rows.map((r) => r.out).join(""), rows: rows };
}


function encrypt(text, key) {
  return crypt(text, key, false);
}


function decrypt(text, key) {
  return crypt(text, key, true);
}


if (typeof window === "undefined") {
  // Not in a browser (e.g. `node lab1_caesar.js`): print the same sample as the Python version.
  const plain = "Information Security Labs";
  const cipher = encrypt(plain, KEY).text;
  console.log("key (binary)      :", KEY.toString(2).padStart(8, "0"), "=", KEY);
  console.log("plaintext          :", plain);
  console.log("ciphertext         :", cipher);
  console.log("decrypted          :", decrypt(cipher, KEY).text);
  console.log("round trip matches :", decrypt(cipher, KEY).text === plain);
}
