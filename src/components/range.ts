/** 把 [4, 6] 寫成「第 4～6 行」，[2, 2] 寫成「第 2 行」。 */
export function rangeText([start, end]: [number, number]): string {
  return start === end ? `第 ${start} 行` : `第 ${start}～${end} 行`;
}
