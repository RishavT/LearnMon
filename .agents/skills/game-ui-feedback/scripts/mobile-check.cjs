const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

function measure(page, selectors) {
  return page.evaluate((selectors) => {
    const { offsetLeft, offsetTop, width, height, scale } = window.visualViewport;
    const visual = { offsetLeft, offsetTop, width, height, scale };
    const keyboard = navigator.virtualKeyboard?.boundingRect;
    const targets = selectors.map((selector) => {
      const matches = document.querySelectorAll(selector);
      if (matches.length !== 1) return { selector, matches: matches.length };

      const element = matches[0];
      const { left, top, right, bottom, width, height } = element.getBoundingClientRect();
      const center = { x: (left + right) / 2, y: (top + bottom) / 2 };
      const centerInView = center.x >= offsetLeft && center.x < offsetLeft + visual.width
        && center.y >= offsetTop && center.y < offsetTop + visual.height;
      const hit = centerInView ? document.elementFromPoint(center.x, center.y) : null;
      const visible = width > 0 && height > 0
        && element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });

      return {
        selector,
        matches: 1,
        rect: { left, top, width, height },
        inView: visible && left >= offsetLeft && right <= offsetLeft + visual.width
          && top >= offsetTop && bottom <= offsetTop + visual.height,
        center,
        centerHit: visible && hit !== null && element.contains(hit),
        focused: document.activeElement === element,
      };
    });

    return {
      layout: { width: window.innerWidth, height: window.innerHeight },
      visual,
      scroll: { x: window.scrollX, y: window.scrollY },
      keyboardHeight: keyboard?.height ?? null,
      targets,
    };
  }, selectors);
}

async function act(page, action) {
  switch (action.type) {
    case 'viewport':
      await page.setViewportSize({ width: action.width, height: action.height });
      break;
    case 'fill':
      await page.locator(action.selector).fill(action.value);
      break;
    case 'scroll':
      await page.evaluate((top) => window.scrollBy({ top, behavior: 'instant' }), action.deltaY);
      break;
    case 'tap': {
      const { visual, targets: [target] } = await measure(page, [action.selector]);
      if (visual.scale !== 1 || visual.offsetLeft !== 0 || visual.offsetTop !== 0) {
        throw new Error('Tap coordinates require an unzoomed, unpanned viewport');
      }
      if (!target.centerHit) throw new Error(`Tap center is unavailable for ${action.selector}`);
      await page.touchscreen.tap(target.center.x, target.center.y);
      break;
    }
    default:
      throw new Error(`Unknown action type ${action.type}`);
  }
}

function check(target, expected = {}) {
  if (target.matches !== 1) return [`${target.selector} matched ${target.matches} elements`];
  const failures = [];
  for (const [key, value] of Object.entries(expected)) {
    if (key === 'minWidth' || key === 'minHeight') {
      const size = key === 'minWidth' ? target.rect.width : target.rect.height;
      if (!(size >= value)) failures.push(`${target.selector} ${key} ${value}, measured ${size}`);
    } else if (!['inView', 'centerHit', 'focused'].includes(key) || target[key] !== value) {
      failures.push(`${target.selector} ${key} expected ${value}, measured ${target[key]}`);
    }
  }
  return failures;
}

async function main() {
  const [flowFile, outDir] = process.argv.slice(2);
  if (!flowFile || !outDir) throw new Error('Usage: node mobile-check.cjs FLOW.json OUTPUT_DIR');
  const flow = JSON.parse(await fs.readFile(flowFile, 'utf8'));
  if (!flow.steps?.length) throw new Error('A flow needs at least one step');
  await fs.mkdir(outDir, { recursive: true });

  const executablePath = process.env.MOBILE_CHECK_CHROMIUM;
  const browser = await chromium.launch({ executablePath });
  try {
    const page = await browser.newPage({ viewport: flow.viewport, isMobile: true, hasTouch: true });
    page.setDefaultTimeout(5000);
    const report = {
      build: flow.build,
      setup: 'Desktop Chromium with emulated touch. Resizes are viewport changes.',
      chromium: browser.version(),
      initialViewport: page.viewportSize(),
      steps: [],
    };
    await page.goto(flow.url, { waitUntil: 'domcontentloaded' });

    for (const [index, step] of flow.steps.entries()) {
      const expectations = step.targets ?? [];
      const failures = [];
      let actionFailed = false;
      try {
        const next = step.appears && page.locator(step.appears);
        if (next && await next.isVisible()) throw new Error(`${step.appears} was already visible`);
        for (const action of step.actions ?? []) await act(page, action);
        if (next) await next.waitFor({ state: 'visible' });
      } catch (error) {
        failures.push(error.message);
        actionFailed = true;
      }

      const picture = `${String(index + 1).padStart(2, '0')}.png`;
      const state = await measure(page, expectations.map(({ selector }) => selector));
      for (const [index, target] of state.targets.entries()) {
        failures.push(...check(target, expectations[index].expect));
      }
      await page.screenshot({ path: path.join(outDir, picture) });
      report.steps.push({ name: step.name, picture, ...state, failures });
      if (actionFailed) break;
    }

    await fs.writeFile(path.join(outDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
    const count = report.steps.flatMap(({ failures }) => failures).length;
    console.log(`${report.steps.length} steps captured, ${count} failures. ${path.join(outDir, 'report.json')}`);
    if (count) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
