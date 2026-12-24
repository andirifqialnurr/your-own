'use strict';

const posterRenderer = (() => {
  const palettes = {
    warm: {
      light: { paper: '#F8F7F4', ink: '#242320', quiet: '#686660', accent: '#B65332' },
      dark: { paper: '#151412', ink: '#F7F5F0', quiet: '#C5C0B7', accent: '#EF9B78' },
    },
    zinc: {
      light: { paper: '#F4F4F5', ink: '#18181B', quiet: '#52525B', accent: '#52525B' },
      dark: { paper: '#09090B', ink: '#FAFAFA', quiet: '#D4D4D8', accent: '#D4D4D8' },
    },
  };

  function text(snapshot) {
    const lines = ['Your Own', snapshot.heading, snapshot.period, `By ${snapshot.author}`, 'Sample data · Self-entered records'];
    for (const row of snapshot.rows) lines.push(`${row.label}: ${row.value}`);
    if (snapshot.basis) lines.push(snapshot.basis);
    if (snapshot.graphic) {
      lines.push('Dates of activity');
      for (const row of snapshot.graphic.rows) {
        lines.push(`${row.label}: ${snapshot.graphic.dates.filter((_, i) => row.active[i]).join(', ') || 'No entries'}`);
      }
    }
    if (snapshot.reflection) lines.push(`Reflection: ${snapshot.reflection}`);
    return lines.join('\n');
  }

  async function image(snapshot) {
    await globalThis.document.fonts.load('600 48px "DM Sans"');
    if (!globalThis.document.fonts.check('600 48px "DM Sans"')) throw new Error('DM Sans could not load. Reload the checkout and retry.');
    const canvas = globalThis.document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image rendering is unavailable in this browser.');
    const colors = palettes[snapshot.palette][snapshot.variant];
    ctx.fillStyle = colors.paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textBaseline = 'top';
    let y = 72;
    const left = 72;
    const width = 936;
    function font(size, weight = 600) { ctx.font = `${weight} ${size}px "DM Sans"`; }
    function wrapped(value, size, maxWidth) {
      font(size);
      const lines = [];
      let line = '';
      for (const word of String(value).split(/\s+/u)) {
        if (ctx.measureText(line ? `${line} ${word}` : word).width <= maxWidth) line = line ? `${line} ${word}` : word;
        else {
          if (line) lines.push(line);
          line = '';
          for (const char of word) {
            if (ctx.measureText(line + char).width > maxWidth) { lines.push(line); line = ''; }
            line += char;
          }
        }
      }
      if (line) lines.push(line);
      return lines;
    }
    function write(value, size, color = colors.ink, maxWidth = width, x = left, weight = 600) {
      const lines = wrapped(value, size, maxWidth);
      font(size, weight);
      ctx.fillStyle = color;
      for (const line of lines) { ctx.fillText(line, x, y); y += size * 1.2; }
    }
    function space(n) { y += n; }
    write('Your Own', 36);
    space(30);
    write(snapshot.period, 42, colors.accent);
    space(28);
    write(snapshot.heading, snapshot.kind === 'plan' ? 86 : 80);
    space(36);

    if (snapshot.kind === 'entry') {
      const [lead, ...rest] = snapshot.rows;
      const isTitle = ['Book title', 'Task title', 'Goal name'].includes(lead.label);
      write(lead.value, isTitle ? 72 : 144);
      write(lead.label, 40, colors.quiet);
      space(32);
      for (const row of rest) {
        write(row.label, 32, colors.quiet);
        space(6);
        write(row.value, row.label === 'Book title' ? 60 : 44);
        space(22);
      }
    } else {
      for (const row of snapshot.rows) {
        if (snapshot.kind === 'plan') {
          const top = y;
          write(row.label, 44, colors.ink, 620);
          const bottom = y;
          y = top;
          font(80);
          const valueWidth = ctx.measureText(row.value).width;
          if (valueWidth > 300) throw new Error('This percentage is too wide for the plan layout. Choose fewer allocations or another basis.');
          write(row.value, 80, colors.ink, 310, left + width - valueWidth);
          y = Math.max(y, bottom);
          space(36);
        } else {
          const sparse = snapshot.rows.length <= 2;
          write(row.label, sparse ? 42 : 34, colors.quiet);
          write(row.value, sparse ? 120 : 56);
          space(sparse ? 36 : 20);
        }
      }
    }
    if (snapshot.graphic) {
      const graphic = snapshot.graphic;
      space(8);
      const start = left + 240;
      const col = (width - 240) / graphic.dates.length;
      font(28, 400);
      ctx.fillStyle = colors.quiet;
      for (let i = 0; i < graphic.dates.length; i++) ctx.fillText(graphic.dates[i].slice(-2), start + i * col, y);
      y += 44;
      for (const row of graphic.rows) {
        font(32);
        ctx.fillStyle = colors.ink;
        ctx.fillText(row.label, left, y);
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        for (let i = 0; i < row.active.length; i++) if (row.active[i]) {
          ctx.beginPath();
          ctx.strokeStyle = colors.ink;
          ctx.moveTo(start + i * col + 8, y + 16);
          ctx.lineTo(start + i * col + 38, y + 16);
          ctx.stroke();
        }
        y += 48;
      }
    }
    if (snapshot.basis) { space(6); write(snapshot.basis, 32, colors.quiet, width, left, 400); }
    if (snapshot.reflection) {
      space(24);
      write(snapshot.reflection, 36, colors.ink, width, left, 400);
    }
    if (y > 1150) throw new Error('This composition is full. Choose fewer fields or shorten the reflection, then retry.');
    y = 1190;
    write(`By ${snapshot.author}`, 36);
    if (y > 1280) throw new Error('Shorten the author label, then retry.');
    y = 1280;
    write('Sample data · Private draft', 28, colors.quiet, width, left, 400);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('The image could not be prepared. Keep your selection and retry.');
    return blob;
  }
  return { image, text };
})();
