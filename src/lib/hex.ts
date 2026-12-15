/** A document offset as a debugger address: 462 → "0x01CE". */
export const hex = (n: number) => '0x' + n.toString(16).toUpperCase().padStart(4, '0');
