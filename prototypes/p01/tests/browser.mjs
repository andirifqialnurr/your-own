import { spawn } from 'node:child_process';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

export async function browser(executable, label) {
  if (!executable) throw new Error('Pass an installed Chromium headless executable. No installation is performed.');
  const artifacts = await mkdtemp(join(tmpdir(), `your-own-${label}-`));
  console.log(`Artifacts: ${artifacts}`);
  const child = spawn(executable, ['--remote-debugging-pipe', '--no-first-run', '--disable-background-networking', `--user-data-dir=${join(artifacts, 'profile')}`], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
  const errors = [];
  const pending = new Map();
  let sequence = 0;
  let buffer = '';
  let stderr = '';
  child.stderr.setEncoding('utf8');
  child.stderr.on('data', chunk => { stderr += chunk; });
  child.stdio[4].setEncoding('utf8');
  child.stdio[4].on('data', chunk => {
    buffer += chunk;
    let end;
    while ((end = buffer.indexOf('\0')) >= 0) {
      const message = JSON.parse(buffer.slice(0, end));
      buffer = buffer.slice(end + 1);
      if (message.id) pending.get(message.id)?.(message);
      if (message.method === 'Runtime.exceptionThrown' || (message.method === 'Log.entryAdded' && message.params.entry.level === 'error')) errors.push(message);
    }
  });
  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = ++sequence;
      const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 10000);
      pending.set(id, message => {
        clearTimeout(timeout);
        pending.delete(id);
        if (message.error) reject(new Error(JSON.stringify(message.error)));
        else resolve(message.result);
      });
      child.stdio[3].write(`${JSON.stringify({ id, method, params, sessionId })}\0`);
    });
  }
  async function attach(targetId) {
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    await call('Runtime.enable');
    await call('Log.enable');
    await call('Page.enable');
    const run = async expression => {
      const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    };
    const until = async expression => {
      for (let n = 0; n < 100; n++) {
        if (await run(expression)) return;
        await new Promise(resolve => setTimeout(resolve, 30));
      }
      throw new Error(`Not reached: ${expression}`);
    };
    return {
      run, until,
      check: async expression => assert.equal(await run(expression), true, expression),
      ready: () => until(`document.readyState === 'complete' && !document.body.hasAttribute('data-loading')`),
      navigate: url => call('Page.navigate', { url }),
      size: (width, height) => call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }),
      media: features => call('Emulation.setEmulatedMedia', { features }),
      movePointer: (x, y) => call('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }),
      click: async selector => {
        const point = await run(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); el.scrollIntoView({ block: 'center' }); const rect = el.getBoundingClientRect(); if (!rect.width || !rect.height) throw new Error('Control is not visible: ' + ${JSON.stringify(selector)}); return { x: rect.x + rect.width/2, y: rect.y + rect.height/2 }; })()`);
        await call('Input.dispatchMouseEvent', { ...point, type: 'mousePressed', button: 'left', clickCount: 1 });
        await call('Input.dispatchMouseEvent', { ...point, type: 'mouseReleased', button: 'left', clickCount: 1 });
      },
      set: (selector, value) => run(`{ const el = document.querySelector(${JSON.stringify(selector)}); el.value = ${JSON.stringify(value)}; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }`),
      key: async key => {
        const event = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: { Escape: 27, Tab: 9, Enter: 13, ' ': 32 }[key] };
        const text = key === 'Enter' ? '\r' : undefined;
        await call('Input.dispatchKeyEvent', { ...event, type: 'keyDown', text, unmodifiedText: text });
        await call('Input.dispatchKeyEvent', { ...event, type: 'keyUp' });
      },
      screenshot: async name => {
        const result = await call('Page.captureScreenshot');
        await writeFile(join(artifacts, `${name}.png`), Buffer.from(result.data, 'base64'));
      },
    };
  }
  return {
    artifacts, errors, send, attach,
    open: async url => {
      const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
      const page = await attach(targetId);
      await page.navigate(url);
      await page.ready();
      return page;
    },
    close: async () => {
      await writeFile(join(artifacts, 'browser-errors.json'), JSON.stringify(errors, null, 2));
      await writeFile(join(artifacts, 'browser-stderr.txt'), stderr);
      child.kill();
    },
  };
}
