/** Spreadsheet apps run cells that start with these characters as formulas. */
const FORMULA = /^[=+\-@\t\r]/;
const cell = (value: string) => `"${(FORMULA.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;
export const toCsv = (rows: string[][]) => "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n");
