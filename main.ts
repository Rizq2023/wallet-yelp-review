// A tired wallet files its Yelp review of the person who empties it.
// One line only: the star rating up front, then the evidence only the
// wallet was present for, then what the wallet has become since.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const review =
  "Two stars. He blew $38 on gas-station sunglasses, then guarded a coupon that expired in March like family silver. I'm not a wallet anymore. I'm a museum of discounts he missed.";

const LIMIT = 199;

if (review.length === 0 || review.length > LIMIT) {
  throw new Error(`review is ${review.length} chars, gate allows 1-${LIMIT}`);
}
if (review.includes("\n") || review.includes("\r")) {
  throw new Error("review must stay on a single line");
}
if (review.trim() !== review) {
  throw new Error("review carries stray outer whitespace");
}
if (/\s{2,}/.test(review)) {
  throw new Error("review carries doubled whitespace");
}

// Brief checks the sealed gate does not make: the review must open
// with its star rating, speak as the wallet in first person, and
// name one concrete amount only the wallet would remember.
if (!/^(One|Two|Three|Four|Five) stars\./.test(review)) {
  throw new Error("review must open with its star rating");
}
if (!/\bI'm\b/.test(review)) {
  throw new Error("wallet must speak in first person");
}
if (!/\$\d+/.test(review)) {
  throw new Error("review must name a concrete amount spent");
}
if (!review.endsWith(".")) {
  throw new Error("review must end on its closing sentence");
}

// The joke is an inversion, so both halves must survive any edit:
// real money thrown away on sunglasses, worthless coupon guarded
// like silver, and the closing line that reclassifies the wallet.
const evidence: Array<[string, string]> = [
  ["gas-station sunglasses", "the impulse buy"],
  ["coupon that expired in March", "the guarded worthless coupon"],
  ["like family silver", "the inverted care"],
  ["museum of discounts he missed", "the closing reclassification"],
];
for (const [phrase, role] of evidence) {
  if (!review.includes(phrase)) {
    throw new Error(`review lost ${role}: "${phrase}"`);
  }
}
if (review.indexOf("sunglasses") > review.indexOf("coupon")) {
  throw new Error("spending must come before the coupon it contrasts");
}

// The gate counts characters; report bytes too so an encoding
// surprise is visible instead of silently changing the entry.
const bytes = Buffer.byteLength(review, "utf8");
if (bytes !== review.length) {
  throw new Error(`review is ${bytes} bytes but ${review.length} chars`);
}
const words = review.split(/\s+/).filter(Boolean).length;

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", review, "utf8");

// Read back exactly what the judge will read; a silent mismatch
// between the checked text and the written text fails here.
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== review) {
  throw new Error("read-back does not match the checked review");
}
console.log(
  `wrote and verified ${review.length}/${LIMIT} chars, ${words} words`,
);
