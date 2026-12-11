/**
 * 只捲動 container 自己，讓 el 出現在看得見的地方。
 * 不用 scrollIntoView，因為那會連整個頁面一起捲（手機版會一直跳來跳去）。
 * container 本身不能捲動時（例如手機版）什麼都不做。
 */
export function scrollWithin(container: HTMLElement | null, el: Element | null | undefined): void {
  if (!container || !el) return;
  if (container.scrollHeight <= container.clientHeight + 1) return;
  const box = container.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  const pad = 8;
  if (rect.top < box.top + pad) {
    container.scrollTop += rect.top - box.top - pad;
  } else if (rect.bottom > box.bottom - pad) {
    container.scrollTop += rect.bottom - box.bottom + pad;
  }
}
