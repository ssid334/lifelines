const Chart = {
  canvas: null,
  ctx: null,
  dpr: 1,
  _events: [],
  _dataPoints: [],
  _tooltip: null,
  _clickedIndex: -1,
  _margin: null,
  _midY: 0,
  _chartH: 0,
  _height: 0,

  init(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.dpr = window.devicePixelRatio || 1;
    this._createTooltip();
    this._bindEvents();
  },

  _createTooltip() {
    this._tooltip = document.createElement('div');
    this._tooltip.className = 'chart-tooltip';
    this._tooltip.style.display = 'none';
    const section = this.canvas.closest('#chart-section');
    section.appendChild(this._tooltip);
  },

  _bindEvents() {
    this.canvas.addEventListener('mousemove', (e) => this._onHover(e));
    this.canvas.addEventListener('mouseleave', () => this._onLeave());
    this.canvas.addEventListener('click', (e) => this._onClick(e));
  },

  _onHover(e) {
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const idx = this._hitTest(mx, my);
    if (idx !== -1) {
      this._showTooltip(idx, e);
    } else if (this._clickedIndex === -1) {
      this._hideTooltip();
    }
  },

  _onLeave() {
    if (this._clickedIndex === -1) {
      this._hideTooltip();
    }
  },

  _onClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const idx = this._hitTest(mx, my);
    if (idx !== -1) {
      if (this._clickedIndex === idx) {
        this._clickedIndex = -1;
        this._hideTooltip();
      } else {
        this._clickedIndex = idx;
        this._showTooltip(idx, e);
      }
    } else {
      this._clickedIndex = -1;
      this._hideTooltip();
    }
  },

  _hitTest(mx, my) {
    const threshold = 15;
    let closest = -1;
    let minDist = threshold;
    for (let i = 0; i < this._dataPoints.length; i++) {
      const p = this._dataPoints[i];
      const dx = mx - p.x;
      const dy = my - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }
    return closest;
  },

  _showTooltip(index, e) {
    const ev = this._events[index];
    const pt = this._dataPoints[index];
    const section = this.canvas.closest('#chart-section');
    const sectionRect = section.getBoundingClientRect();

    const color = this.scoreToColor(ev.score);
    const dateStr = new Date(ev.date).toLocaleDateString('en-GB', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

    this._tooltip.innerHTML = `
      <div class="tooltip-header">
        <span class="tooltip-score" style="background:${color}">${ev.score > 0 ? '+' : ''}${ev.score}</span>
        <span class="tooltip-date">${dateStr}</span>
      </div>
      <div class="tooltip-desc">${this._escapeHtml(ev.description)}</div>
      ${ev.feelings ? `<div class="tooltip-feelings">\u201c${this._escapeHtml(ev.feelings)}\u201d</div>` : ''}
    `;

    this._tooltip.style.display = 'block';
    const tw = this._tooltip.offsetWidth;
    const th = this._tooltip.offsetHeight;
    let tx = e.clientX - sectionRect.left + 14;
    let ty = e.clientY - sectionRect.top - th / 2;
    const maxX = sectionRect.width - tw - 8;
    const maxY = sectionRect.height - th - 8;
    if (tx + tw > maxX) tx = e.clientX - sectionRect.left - tw - 14;
    if (ty < 8) ty = 8;
    if (ty > maxY) ty = maxY;
    this._tooltip.style.left = tx + 'px';
    this._tooltip.style.top = ty + 'px';
  },

  _hideTooltip() {
    this._tooltip.style.display = 'none';
  },

  _escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  },

  resize(eventCount) {
    const section = this.canvas.closest('#chart-section');
    const sectionW = section.clientWidth - 32;
    const minSpacing = 100;
    const minChartW = Math.max(0, eventCount - 1) * minSpacing;
    const w = Math.max(sectionW, minChartW + 60);
    const h = 360;
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
    return { width: w, height: h };
  },

  scoreToColor(score) {
    const t = (score + 10) / 20;
    const r = Math.round(255 * (1 - t));
    const g = Math.round(255 * t);
    const b = Math.round(100 * (1 - Math.abs(t - 0.5) * 2));
    return `rgb(${r}, ${g}, ${b})`;
  },

  draw(events, opts) {
    opts = opts || {};
    const { width, height } = this.resize(events.length);
    this._height = height;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, width, height);

    if (events.length === 0) {
      this._events = [];
      this._dataPoints = [];
      return;
    }

    const sorted = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

    this._margin = { top: 20, bottom: 50, left: 40, right: 120 };
    const margin = this._margin;
    const chartW = width - margin.left - margin.right;
    const chartH = height - margin.top - margin.bottom;
    const midY = margin.top + chartH / 2;
    this._midY = midY;
    this._chartH = chartH;

    const dates = sorted.map(e => new Date(e.date).getTime());
    const minDate = dates[0];
    const maxDate = dates[dates.length - 1];
    const dateRange = maxDate - minDate || 1;

    const dataPoints = sorted.map((e, i) => {
      const x = margin.left + ((dates[i] - minDate) / dateRange) * chartW;
      const y = midY - (e.score / 10) * (chartH / 2);
      return { x, y, score: e.score };
    });

    this._events = sorted;
    this._dataPoints = dataPoints;

    const spline = this.computeMonotoneSpline(dataPoints);

    ctx.save();

    this.drawGrid(ctx, width, height, margin, chartW, chartH, midY, sorted, opts);
    this.drawFill(ctx, spline, dataPoints, midY);
    this.drawLine(ctx, spline, dataPoints, midY);
    this.drawPoints(ctx, dataPoints, opts);
    if (opts.showLabels) {
      this.drawLabels(ctx, dataPoints, sorted, opts);
    }

    ctx.restore();

    document.getElementById('chart-empty').style.display = 'none';
  },

  computeMonotoneSpline(points) {
    if (points.length < 2) return points.slice();
    if (points.length === 2) {
      const [a, b] = points;
      const result = [];
      const steps = 40;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        result.push({
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * (0.5 - 0.5 * Math.cos(Math.PI * t))
        });
      }
      return result;
    }

    const n = points.length;
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);

    const d = [];
    for (let i = 0; i < n - 1; i++) {
      d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
    }

    const m = [];
    m[0] = d[0];
    m[n - 1] = d[n - 2];

    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) {
        m[i] = 0;
      } else {
        const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]);
        const w2 = (xs[i + 1] - xs[i]) + 2 * (xs[i] - xs[i - 1]);
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
      }
    }

    const result = [];
    const steps = 20;
    for (let i = 0; i < n - 1; i++) {
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const t2 = t * t;
        const t3 = t2 * t;
        const h00 = 2 * t3 - 3 * t2 + 1;
        const h10 = t3 - 2 * t2 + t;
        const h01 = -2 * t3 + 3 * t2;
        const h11 = t3 - t2;

        const dx = xs[i + 1] - xs[i];
        const x = xs[i] + dx * t;
        const y = h00 * ys[i] + h10 * dx * m[i] + h01 * ys[i + 1] + h11 * dx * m[i + 1];

        result.push({ x, y });
      }
    }

    return result;
  },

  drawLabels(ctx, dataPoints, events, opts) {
    ctx.save();
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = '600 11px sans-serif';

    const lineH = 16;
    const pad = 4;
    const isPrint = opts && opts.print;

    const boxes = dataPoints.map((p, i) => {
      const ev = events[i];
      const label = ev.description.length > 35
        ? ev.description.slice(0, 32) + '...'
        : ev.description;
      const tw = ctx.measureText(label).width;
      const above = p.y <= this._midY;
      return {
        x: p.x + 10,
        y: p.y + (above ? -(lineH + pad) : pad),
        w: tw + pad * 2,
        h: lineH + pad * 2,
        dotX: p.x,
        dotY: p.y,
        label,
        above,
        shift: 0
      };
    });

    for (let i = 1; i < boxes.length; i++) {
      for (let j = 0; j < i; j++) {
        const a = boxes[j];
        const b = boxes[i];
        const hOverlap = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        if (hOverlap <= 0) continue;
        const vOverlap = Math.min(a.y + a.h + a.shift, b.y + b.h + b.shift) - Math.max(a.y + a.shift, b.y + b.shift);
        if (vOverlap <= 0) continue;
        b.shift += vOverlap + 2;
      }
    }

    ctx.strokeStyle = isPrint ? '#aaa' : 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);

    for (const b of boxes) {
      const cy = b.y + b.shift + b.h / 2;
      ctx.beginPath();
      ctx.moveTo(b.dotX, b.dotY);
      ctx.lineTo(b.x, cy);
      ctx.stroke();
    }

    ctx.setLineDash([]);

    for (const b of boxes) {
      const lx = b.x;
      const ly = b.y + b.shift;

      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(lx, ly, b.w, b.h, 4)
        : ctx.rect(lx, ly, b.w, b.h);

      if (isPrint) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.strokeStyle = '#999';
      } else {
        ctx.fillStyle = 'rgba(30, 30, 30, 0.92)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      }
      ctx.lineWidth = 1;
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isPrint ? '#333' : '#f0f0f0';
      ctx.fillText(b.label, lx + pad, ly + b.h / 2 + 1);
    }

    ctx.restore();
  },

  drawGrid(ctx, width, height, margin, chartW, chartH, midY, events, opts) {
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;

    for (let s = -10; s <= 10; s += 5) {
      const y = midY - (s / 10) * (chartH / 2);
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(width - margin.right, y);
      ctx.stroke();

      ctx.fillStyle = '#555';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.toString(), margin.left - 8, y);
    }

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(margin.left, midY);
    ctx.lineTo(width - margin.right, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#555';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const labelCount = Math.min(events.length, 8);
    const step = Math.max(1, Math.floor(events.length / labelCount));
    for (let i = 0; i < events.length; i += step) {
      const x = margin.left + (i / (events.length - 1 || 1)) * chartW;
      const label = new Date(events[i].date).toLocaleDateString('en-GB', {
        year: '2-digit',
        month: 'short'
      });
      ctx.fillText(label, x, height - margin.bottom + 8);
    }
  },

  drawLine(ctx, spline, dataPoints, midY) {
    if (spline.length < 2) return;

    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (let i = 0; i < spline.length - 1; i++) {
      const p1 = spline[i];
      const p2 = spline[i + 1];
      const avgY = (p1.y + p2.y) / 2;
      ctx.strokeStyle = avgY <= midY ? '#6bcb77' : '#ff6b6b';
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
  },

  drawFill(ctx, spline, dataPoints, midY) {
    if (spline.length < 2) return;

    const leftX = spline[0].x;
    const rightX = spline[spline.length - 1].x;

    ctx.beginPath();
    ctx.moveTo(leftX, midY);

    for (let i = 0; i < spline.length; i++) {
      ctx.lineTo(spline[i].x, spline[i].y);
    }

    ctx.lineTo(rightX, midY);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, midY, 0, 0);
    grad.addColorStop(0, 'rgba(255, 107, 107, 0.25)');
    grad.addColorStop(0.5, 'rgba(100, 100, 100, 0.05)');
    grad.addColorStop(1, 'rgba(107, 203, 119, 0.25)');

    ctx.fillStyle = grad;
    ctx.fill();
  },

  drawPoints(ctx, points, opts) {
    const r = (opts && opts.showLabels) ? 5 : 6;
    for (const p of points) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = this.scoreToColor(p.score);
      ctx.fill();
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
};
