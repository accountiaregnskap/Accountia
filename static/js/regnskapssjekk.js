(() => {
  'use strict';
  const node = id => document.getElementById('check-' + id);
  const panel = node('panel');
  const fields = [0, 1].map(c => Array.from(panel.querySelectorAll('[data-column="' + c + '"]')));
  const formatter = new Intl.NumberFormat('nb-NO', { maximumFractionDigits: 2 });
  const money = ore => formatter.format(ore / 100) + ' kr';
  const demo = [[2000, 250, 200, 4500, 0], [2250, 250, 0, 0, 0]];
  let example = false;
  function amount(value) {
    const number = value.replace(/\s/g, '');
    if (!number) return null;
    if (!/^\d{1,9}([,.]\d{1,2})?$/.test(number)) return NaN;
    return Math.round(Number(number.replace(',', '.')) * 100);
  }
  function refresh() {
    let invalid = false;
    const sums = fields.map(column => {
      let entered = false, error = false, sum = 0;
      for (const field of column) {
        const n = amount(field.value);
        const invalidAmount = Number.isNaN(n);
        field.setAttribute('aria-invalid', String(invalidAmount));
        if (invalidAmount) {
          error = true;
          invalid = true;
        } else if (n !== null) {
          entered = true;
          sum += n * Number(field.dataset.factor);
        }
      }
      return entered && !error ? sum : null;
    });
    const [a, b] = sums;
    const scale = Math.max(1, a || 0, b || 0);
    sums.forEach((sum, i) => {
      node('total-' + i).textContent = sum === null ? '–' : money(sum);
      node('bar-' + i).style.width = (sum || 0) / scale * 100 + '%';
    });
    node('status').textContent = invalid ? 'Bruk positive tall eller null, for eksempel 1 250,50.'
      : example ? 'Fiktivt eksempel. Beløpene er ikke priser fra Accountia.' : '';
    let result;
    if (invalid) result = 'Sjekk de markerte beløpene.';
    else if (a === null && b === null) result = 'Fyll inn en kostnad for å se årsbeløpet.';
    else if (a === null || b === null) result = 'Fyll inn den andre avtalen for å se forskjellen.';
    else if (a === b) result = 'Begge avtalene har samme årskostnad.';
    else result = 'Det nye tilbudet koster ' + money(Math.abs(a - b)) + (a > b ? ' mindre' : ' mer') + ' per år.';
    node('difference').textContent = result;
    node('example').disabled = fields.some(column => column.some(field => field.value.trim() !== ''));
  }
  function fill(values) {
    fields.forEach((column, i) => column.forEach((field, j) => {
      field.value = values ? String(values[i][j]) : '';
    }));
    example = !!values;
    refresh();
  }
  panel.addEventListener('input', () => { example = false; refresh(); });
  node('example').addEventListener('click', () => fill(demo));
  node('reset').addEventListener('click', () => { fill(null); fields[0][0].focus(); });
  node('print').addEventListener('click', () => window.print());
  panel.hidden = false;
  refresh();
})();
