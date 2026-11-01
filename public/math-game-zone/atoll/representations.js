const numbers = (text) => (text.match(/\d+(?:\.\d+)?/g) || []).map(Number);
const round = (n) => Math.round(n * 100) / 100;
export function workedSteps(skill, text, answer, hint) {
  const n = numbers(text),
    a = n[0],
    b = n[1],
    c = n[2];
  let expression;
  switch (skill) {
    case "sides":
      if (n.length === 2) expression = `${a} + ${b}`;
      break;
    case "count":
    case "add":
    case "addLarge":
    case "decimalAdd":
    case "decimalMoney":
      expression = `${a} + ${b}`;
      break;
    case "subtract":
    case "budget":
      expression = `${a} − ${b}`;
      break;
    case "missing":
      expression = `${b} − ${a}`;
      break;
    case "multiply":
    case "decimalMultiply":
    case "coins":
    case "basket":
    case "area":
    case "distance":
      expression = `${a} × ${b}`;
      break;
    case "divide":
    case "share":
    case "unitPrice":
    case "missingSide":
    case "speed":
      expression = `${skill === "unitPrice" ? b : a} ÷ ${skill === "unitPrice" ? a : b}`;
      break;
    case "fraction":
      expression = `${c} ÷ ${b}`;
      break;
    case "perimeter":
      expression = `2 × (${a} + ${b})`;
      break;
    case "volume":
      expression = `${a} × ${b} × ${c}`;
      break;
    case "scale":
      expression = `${b} × ${c}`;
      break;
    case "rightAngles":
      expression = `${a} × 90`;
      break;
    case "triangle":
      expression = `180 − (${a} + ${b})`;
      break;
    case "percent":
      expression = `${b} × ${a} ÷ 100`;
      break;
    case "discount":
      expression = `${a} − (${a} × ${b} ÷ 100)`;
      break;
    case "profit":
    case "change":
      expression = `${b} − ${a}`;
      break;
    case "ratio":
      expression = `${b} × ${c}`;
      break;
    case "equation":
      expression = `(${c} − ${b}) ÷ ${a}`;
      break;
    case "skip":
      expression = `${c} + (${b} − ${a})`;
      break;
    case "grow":
      expression = `${c} × (${b} ÷ ${a})`;
      break;
    case "equalParts":
      expression = `${a} ÷ 2`;
      break;
    case "symmetry":
      if (text.startsWith("Two identical")) expression = `2 × ${a}`;
      break;
    case "place":
      expression = `${Math.floor(a / 10) % 10} tens × 10`;
      break;
    default:
      expression = null;
  }
  return [
    hint,
    expression
      ? `Substitute the values: ${expression} = ${round(answer)}.`
      : `Count the marked features in the diagram. The total is ${answer}.`,
    `Check the question’s units. The answer is ${answer}.`,
  ];
}
function svg(label, body) {
  return `<svg class="math-model" viewBox="0 0 320 110" role="img" aria-label="${label}"><rect width="320" height="110" rx="14" fill="#103c50"/>${body}</svg>`;
}
export function representation(skill, text, answer, variant = 0) {
  const n = numbers(text);
  if (skill === "sides" && n.length === 2) {
    return svg(
      "Two shapes: count both sets of sides",
      n
        .map((count, index) => {
          const cx = 95 + index * 130;
          const points = Array.from({ length: count }, (_, k) =>
            [
              cx + 36 * Math.cos((k * Math.PI * 2) / count - Math.PI / 2),
              55 + 36 * Math.sin((k * Math.PI * 2) / count - Math.PI / 2),
            ].join(","),
          ).join(" ");
          return `<polygon points="${points}" fill="#eaa18a" stroke="#fff0cf" stroke-width="3"/>`;
        })
        .join(""),
    );
  }
  if (["sides", "corners", "symmetry", "triangle"].includes(skill)) {
    let sides = text.includes("triangle")
      ? 3
      : text.includes("pentagon")
        ? 5
        : text.includes("hexagon")
          ? 6
          : text.includes("octagon")
            ? 8
            : 4;
    const pts = text.includes("rectangle") ? [[95,30],[225,30],[225,80],[95,80]] : Array.from({ length: sides }, (_, i) => {
      const a = (i * Math.PI * 2) / sides - Math.PI / 2;
      const rotation = sides === 4 ? Math.PI / 4 : 0;
      return [160 + 42 * Math.cos(a + rotation), 55 + 42 * Math.sin(a + rotation)];
    });
    const polygon = text.includes("rectangle")
      ? '<rect x="95" y="30" width="130" height="50" fill="#eaa18a" stroke="#fff0cf" stroke-width="3"/>'
      : `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="#eaa18a" stroke="#fff0cf" stroke-width="3"/>`;
    let diagram = polygon +
      pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fde68a"/>`).join("");
    if (skill === "symmetry") {
      const axes = text.includes("rectangle") ? 2 : sides;
      diagram = polygon + Array.from({length:axes}, (_,i) => {
        const angle = text.includes("rectangle") ? i*Math.PI/2 : i*Math.PI/axes - Math.PI/2;
        const dx = 44*Math.cos(angle), dy = 44*Math.sin(angle);
        return `<path d="M${160-dx} ${55-dy}L${160+dx} ${55+dy}" stroke="#fde68a" stroke-width="2" stroke-dasharray="4 3"/>`;
      }).join("");
      if (text.startsWith("Two identical")) diagram = `<g transform="translate(-17 14) scale(.75)">${diagram}</g><g transform="translate(97 14) scale(.75)">${diagram}</g>`;
    }
    return svg(
      `${sides}-sided shape diagram`,
      diagram,
    );
  }
  if (skill === "volume") {
    return svg("Tank with length, width and height", `<path d="M90 35L125 15H235V75L200 95H90Z M90 35H200V95 M200 35L235 15" fill="#73b1a1" stroke="#e8f8d0" stroke-width="2"/><text x="145" y="106" text-anchor="middle" fill="white">${n[0]} m</text><text x="240" y="55" fill="white">${n[1]} m</text><text x="145" y="28" fill="white">${n[2]} m</text>`);
  }
  if (["area", "perimeter", "missingSide"].includes(skill)) {
    return svg(
      "Dimensions of the reef tile",
      `<rect x="85" y="25" width="150" height="60" fill="#73b1a1" stroke="#e8f8d0" stroke-width="3"/><text x="160" y="18" text-anchor="middle" fill="white">${skill === "missingSide" ? "Length = ?" : n[0] + " m"}</text><text x="245" y="60" fill="white">${n[1]} m</text>${skill === "missingSide" ? `<text x="160" y="60" text-anchor="middle" fill="white">Area: ${n[0]} m²</text>` : ""}`,
    );
  }
  if (skill === "fraction") {
    const denom = n[1];
    return svg(
      `One of ${denom} equal parts of ${n[2]}`,
      Array.from(
        { length: denom },
        (_, i) =>
          `<rect x="${20 + (i * 280) / denom}" y="24" width="${280 / denom - 2}" height="42" fill="${i === 0 ? "#fcd34d" : "#5d9a9d"}" stroke="#e6fff5"/>`,
      ).join("") +
        `<text x="160" y="94" fill="white" text-anchor="middle">${n[2]} shared into ${denom} equal parts</text>`,
    );
  }
  if (["count", "add", "coins", "subtract"].includes(skill) && n[0] <= 18) {
    return svg(
      "Visual counters for the first group",
      Array.from(
        { length: n[0] },
        (_, i) =>
          `<circle cx="${30 + (i % 9) * 32}" cy="${35 + Math.floor(i / 9) * 35}" r="10" fill="${variant % 2 ? "#efab91" : "#fcd34d"}"/>`,
      ).join(""),
    );
  }
  const start = ["skip", "grow"].includes(skill) ? n[0] : 0,
    step =
      skill === "skip" ? n[1] - n[0] : Math.max(1, Math.ceil((n[0] || 5) / 4));
  return svg(
    "Number line support",
    `<path d="M25 55H295" stroke="#a2ded5" stroke-width="3"/>` +
      Array.from(
        { length: 5 },
        (_, i) =>
          `<path d="M${30 + i * 65} 48V63" stroke="#fcd34d" stroke-width="2"/><text x="${30 + i * 65}" y="87" text-anchor="middle" fill="white">${round(start + i * step)}</text>`,
      ).join(""),
  );
}
