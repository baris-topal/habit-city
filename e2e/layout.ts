import { expect, type Page } from '@playwright/test';

/** Lists what is off screen, covered, overlapping or cut off. Runs inside the page. */
function layoutProblems(): string[] {
  const problems: string[] = [];
  const nameOf = (element: Element) =>
    element.getAttribute('aria-label') || element.textContent?.trim().slice(0, 25) || element.className;
  // An open dialog or the notebook is all the player can use.
  const top = document.querySelector('[aria-modal=true]') ?? document;

  for (const control of top.querySelectorAll('button, input, .site-status')) {
    // These lists scroll, so some of their items are out of view.
    if (control.closest('.visually-hidden, .options, .cards, .notebook')) continue;
    const box = control.getBoundingClientRect();
    if (!box.width) continue;
    if (box.left < 0 || box.top < 0 || box.right > innerWidth + 0.5 || box.bottom > innerHeight + 0.5) {
      problems.push(`off screen: ${nameOf(control)}`);
      continue;
    }
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    if (hit && !control.contains(hit) && !hit.contains(control)) {
      problems.push(`covered: ${nameOf(control)} by ${nameOf(hit)}`);
    }
  }

  if (top === document) {
    const panels = [
      ...document.querySelectorAll('.site-top, .seasons, .tip, .site-bottom, .country-title, .cards, .corner-buttons button'),
    ].map((element) => ({ name: nameOf(element), box: element.getBoundingClientRect() }));
    panels.forEach((a, i) => {
      for (const b of panels.slice(i + 1)) {
        const apart =
          a.box.right <= b.box.left + 1 || b.box.right <= a.box.left + 1 ||
          a.box.bottom <= b.box.top + 1 || b.box.bottom <= a.box.top + 1;
        if (!apart) problems.push(`overlap: ${a.name} and ${b.name}`);
      }
    });
  }

  for (const card of document.querySelectorAll('.options button, .card')) {
    if (card.scrollHeight > card.clientHeight + 1) problems.push(`cut off: ${nameOf(card)}`);
  }
  if (document.documentElement.scrollWidth > innerWidth) problems.push('the page is wider than the screen');
  return problems;
}

export async function expectGoodLayout(page: Page, screen: string) {
  await expect.poll(() => page.evaluate(layoutProblems), { message: `layout of the ${screen}` }).toEqual([]);
}
