// Block digits made of straight strokes on a grid four wide and six high, for the preview picture.
const DIGITS = {
  0: "1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0|1,1.500 3,4.500", 1: "0.800,4.800 2,6 2,0|0.800,0 3.200,0", 2: "0,5 1,6 3,6 4,5 4,4 0,0 4,0", 3: "0,5 1,6 3,6 4,5 4,4 3,3 1.500,3|3,3 4,2 4,1 3,0 1,0 0,1", 4: "3,0 3,6 0,2 4,2", 5: "4,6 0,6 0,3.500 3,3.500 4,2.500 4,1 3,0 1,0 0,1", 6: "4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.500 3,3.500 0,3.500", 7: "0,6 4,6 1.500,0", 8: "1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3 1,3 0,2 0,1 1,0 3,0 4,1 4,2 3,3", 9: "0,1 1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,3.500 1,2.500 4,2.500",
  ".": "2,0 2,0",
};
// The strokes of a number, "high" tall, around x, y. y goes down.
export function strokes(text, x, y, high) {
  const k = high / 6, wide = (c) => (c === "." ? 1 : c === "1" ? 2.4 : 4), chars = [...text].filter((c) => DIGITS[c]), all = chars.reduce((a, c) => a + wide(c) + 1.7, -1.7), out = [];
  let at = -all / 2;
  for (const c of chars) { for (const line of DIGITS[c].split("|")) out.push(line.split(" ").map((v) => { const [a, b] = v.split(",").map(Number); return [x + (at + a - (4 - wide(c)) / 2) * k, y + (3 - b) * k]; })); at += wide(c) + 1.7; }
  return out;
}
