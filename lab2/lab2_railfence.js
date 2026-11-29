// Lab 2: Rail fence cipher with rows = 2 (JavaScript version of lab2_railfence.py).
// `node lab2_railfence.js` prints a sample; index.html uses these functions interactively.

const ROWS = 2;


// Rail index of every position of the zig-zag, e.g. [0, 1, 0, 1, ...] for rows = 2.
function zigzag(n, rows) {
  const pattern = [];
  let rail = 0;
  let step = 1;
  for (let i = 0; i < n; i++) {
    pattern.push(rail);
    if (rail === 0) step = 1;
    else if (rail === rows - 1) step = -1;
    rail += step;
  }
  return pattern;
}


// encrypt() and decrypt() both return { text, pattern, rails }:
//   text    the result string
//   pattern rail index of every plaintext position (zigzag() above)
//   rails   the ciphertext cut into its rows, rails[r] = characters of row r
// so the page can draw the fence for either direction.
function encrypt(text, rows) {
  const chars = Array.from(text);
  const pattern = zigzag(chars.length, rows);
  const rails = Array.from({ length: rows }, () => []);
  chars.forEach((ch, i) => rails[pattern[i]].push(ch));
  return { text: rails.flat().join(""), pattern: pattern, rails: rails.map((r) => r.join("")) };
}


function decrypt(text, rows) {
  const chars = Array.from(text);
  const pattern = zigzag(chars.length, rows);
  // The ciphertext is the rows joined one after the other, so cut it back into rows.
  const rails = [];
  let i = 0;
  for (let r = 0; r < rows; r++) {
    const count = pattern.filter((p) => p === r).length;
    rails.push(chars.slice(i, i + count));
    i += count;
  }
  // Walk the zig-zag again, taking the next character from each row in turn.
  const used = Array(rows).fill(0);
  const plain = pattern.map((r) => rails[r][used[r]++]);
  return { text: plain.join(""), pattern: pattern, rails: rails.map((r) => r.join("")) };
}


if (typeof window === "undefined") {
  // Not in a browser (e.g. `node lab2_railfence.js`): print the same sample as the Python version.
  const plain = "INFORMATION SECURITY LABS";
  const cipher = encrypt(plain, ROWS).text;
  console.log("rows               :", ROWS);
  console.log("plaintext          :", plain);
  console.log("ciphertext         :", cipher);
  console.log("decrypted          :", decrypt(cipher, ROWS).text);
  console.log("round trip matches :", decrypt(cipher, ROWS).text === plain);
}
