import { round } from '../../mathUtils.js';

// ============================================================
// 1. BỘ GIẢI NGHIỆM ĐA THỨC SỐ (DURAND–KERNER) CHO VẼ QĐNS
// ============================================================
function cAdd(a, b) { return { re: a.re + b.re, im: a.im + b.im }; }
function cSub(a, b) { return { re: a.re - b.re, im: a.im - b.im }; }
function cMul(a, b) {
    return { re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re };
}
function cDiv(a, b) {
    const d = b.re * b.re + b.im * b.im || 1e-18;
    return { re: (a.re * b.re + a.im * b.im) / d, im: (a.im * b.re - a.re * b.im) / d };
}
function evalPoly(coeffs, z) {
    let acc = { re: coeffs[0], im: 0 };
    for (let i = 1; i < coeffs.length; i++) {
        acc = cAdd(cMul(acc, z), { re: coeffs[i], im: 0 });
    }
    return acc;
}

// coeffs: [1, c_{n-1}, ..., c_0] (đa thức monic bậc n)
export function solvePolyRoots(coeffs, prevRoots = null) {
    const n = coeffs.length - 1;
    let roots;
    if (prevRoots && prevRoots.length === n) {
        roots = prevRoots.map((r, idx) => ({
            re: r.re + (idx - (n - 1) / 2) * 1e-5,
            im: r.im + ((idx % 2 === 0 ? 1 : -1) * 1.3e-5)
        }));
    } else {
        roots = [];
        for (let k = 0; k < n; k++) {
            const angle = (2 * Math.PI * k) / n + 0.37;
            roots.push({ re: 1.5 * Math.cos(angle), im: 1.5 * Math.sin(angle) });
        }
    }

    for (let iter = 0; iter < 65; iter++) {
        let maxStep = 0;
        for (let i = 0; i < n; i++) {
            const pVal = evalPoly(coeffs, roots[i]);
            let denom = { re: 1, im: 0 };
            for (let j = 0; j < n; j++) {
                if (i !== j) denom = cMul(denom, cSub(roots[i], roots[j]));
            }
            const delta = cDiv(pVal, denom);
            roots[i] = cSub(roots[i], delta);
            const mag = Math.hypot(delta.re, delta.im);
            if (mag > maxStep) maxStep = mag;
        }
        if (maxStep < 1e-9) break;
    }
    return roots;
}

// Ghép cặp nghiệm theo khoảng cách nhỏ nhất để polyline các nhánh mượt mà
function matchBranches(prevRoots, newRoots) {
    const n = prevRoots.length;
    const used = new Array(n).fill(false);
    const ordered = new Array(n);
    const pairs = [];
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            const d = Math.hypot(prevRoots[i].re - newRoots[j].re, prevRoots[i].im - newRoots[j].im);
            pairs.push({ i, j, d });
        }
    }
    pairs.sort((a, b) => a.d - b.d);
    const assignedI = new Array(n).fill(false);
    for (const { i, j } of pairs) {
        if (!assignedI[i] && !used[j]) {
            ordered[i] = newRoots[j];
            assignedI[i] = true;
            used[j] = true;
        }
    }
    return ordered;
}

export function traceRootLocusBranches(denCoeffs, numCoeffs, kMax, sampleCount = 140, criticalKs = []) {
    const n = denCoeffs.length - 1;
    const padNum = new Array(denCoeffs.length - numCoeffs.length).fill(0).concat(numCoeffs);
    const kSet = [0];
    for (let i = 1; i <= sampleCount; i++) {
        const t = i / sampleCount;
        // Lấy mẫu dày hơn ở vùng K nhỏ (gần cực và điểm tách nhập)
        kSet.push(kMax * Math.pow(t, 2.6));
    }

    // Chèn thêm mẫu siêu dày xung quanh các giá trị K tại điểm nhập/tách để đường cong vuông góc mượt mà
    const validCrit = criticalKs
        .filter((kc) => Number.isFinite(kc) && kc > 0 && kc < kMax)
        .sort((a, b) => a - b);

    const offsets = [0.0005, 0.002, 0.006, 0.015, 0.035, 0.08, 0.16];
    for (const kc of validCrit) {
        const span = Math.max(kc * 0.08, 0.05);
        kSet.push(kc);
        for (const r of offsets) {
            if (kc - r * span > 0) kSet.push(kc - r * span);
            if (kc + r * span < kMax) kSet.push(kc + r * span);
        }
    }
    // Nếu có 2 điểm tới hạn gần nhau (như nhập -> tách), chèn thêm 14 điểm ở giữa
    for (let i = 1; i < validCrit.length; i++) {
        const k1 = validCrit[i - 1];
        const k2 = validCrit[i];
        for (let m = 1; m <= 14; m++) {
            kSet.push(k1 + ((k2 - k1) * m) / 15);
        }
    }

    kSet.sort((a, b) => a - b);
    const kValues = [];
    for (const k of kSet) {
        if (kValues.length === 0 || k - kValues[kValues.length - 1] > 1e-9) {
            kValues.push(k);
        }
    }

    const branches = Array.from({ length: n }, () => []);
    let prev = null;
    for (const k of kValues) {
        const poly = denCoeffs.map((c, idx) => c + k * padNum[idx]);
        let roots = solvePolyRoots(poly, prev);
        if (prev) roots = matchBranches(prev, roots);
        prev = roots;
        for (let b = 0; b < n; b++) {
            branches[b].push(roots[b]);
        }
    }
    return branches;
}

// ============================================================
// 2. HÀM VẼ SƠ ĐỒ KHỐI SVG (HỒI TIẾP ĐƠN VỊ & KHÔNG ĐƠN VỊ)
// ============================================================
export function buildFeedbackBlockSVG(gNum, gDen, hDen = null) {
    if (hDen) {
        return `
            <div class="my-3 bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-x-auto">
                <svg viewBox="0 0 560 165" class="w-full max-w-lg mx-auto block" role="img" aria-label="Sơ đồ khối hồi tiếp âm không đơn vị">
                    <defs>
                        <marker id="t1-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e293b"/>
                        </marker>
                    </defs>
                    <line x1="20" y1="50" x2="82" y2="50" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t1-arrow)"/>
                    <text x="76" y="42" font-size="13" fill="#1e293b" font-weight="700">+</text>

                    <circle cx="100" cy="50" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                    <line x1="89" y1="39" x2="111" y2="61" stroke="#1e293b" stroke-width="1.4"/>
                    <line x1="111" y1="39" x2="89" y2="61" stroke="#1e293b" stroke-width="1.4"/>

                    <line x1="116" y1="50" x2="168" y2="50" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t1-arrow)"/>

                    <rect x="171" y="18" width="236" height="64" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                    <text x="208" y="54" text-anchor="middle" font-size="13" fill="#0f172a" font-weight="600">G(s) =</text>
                    <text x="320" y="42" text-anchor="middle" font-size="13" fill="#0f172a" font-weight="600">${gNum}</text>
                    <line x1="244" y1="49" x2="396" y2="49" stroke="#0f172a" stroke-width="1.4"/>
                    <text x="320" y="67" text-anchor="middle" font-size="12.5" fill="#0f172a" font-weight="600">${gDen}</text>

                    <line x1="407" y1="50" x2="536" y2="50" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t1-arrow)"/>

                    <circle cx="478" cy="50" r="3" fill="#1e293b"/>
                    <polyline points="478,50 478,126 356,126" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t1-arrow)"/>

                    <rect x="226" y="98" width="126" height="54" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                    <text x="256" y="129" text-anchor="middle" font-size="12" fill="#475569" font-weight="600">H =</text>
                    <text x="308" y="118" text-anchor="middle" font-size="13" fill="#0f172a" font-weight="600">1</text>
                    <line x1="276" y1="125" x2="340" y2="125" stroke="#0f172a" stroke-width="1.4"/>
                    <text x="308" y="143" text-anchor="middle" font-size="13" fill="#1d4ed8" font-weight="700">${hDen}</text>

                    <polyline points="226,126 100,126 100,69" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t1-arrow)"/>
                    <text x="86" y="82" font-size="15" fill="#1e293b" font-weight="700">−</text>
                </svg>
            </div>
        `;
    }

    return `
        <div class="my-3 bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-x-auto">
            <svg viewBox="0 0 560 135" class="w-full max-w-lg mx-auto block" role="img" aria-label="Sơ đồ khối hồi tiếp âm đơn vị">
                <defs>
                    <marker id="t1-u-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e293b"/>
                    </marker>
                </defs>
                <line x1="24" y1="48" x2="88" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t1-u-arrow)"/>
                <text x="82" y="40" font-size="13" fill="#1e293b" font-weight="700">+</text>

                <circle cx="106" cy="48" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                <line x1="95" y1="37" x2="117" y2="59" stroke="#1e293b" stroke-width="1.4"/>
                <line x1="117" y1="37" x2="95" y2="59" stroke="#1e293b" stroke-width="1.4"/>

                <line x1="122" y1="48" x2="174" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t1-u-arrow)"/>

                <rect x="177" y="16" width="266" height="64" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                <text x="216" y="52" text-anchor="middle" font-size="13" fill="#0f172a" font-weight="600">G(s) =</text>
                <text x="342" y="40" text-anchor="middle" font-size="13" fill="#0f172a" font-weight="600">${gNum}</text>
                <line x1="252" y1="47" x2="432" y2="47" stroke="#0f172a" stroke-width="1.4"/>
                <text x="342" y="65" text-anchor="middle" font-size="12.5" fill="#1d4ed8" font-weight="600">${gDen}</text>

                <line x1="443" y1="48" x2="532" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t1-u-arrow)"/>

                <circle cx="486" cy="48" r="3" fill="#1e293b"/>
                <polyline points="486,48 486,110 106,110 106,67" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t1-u-arrow)"/>
                <text x="92" y="80" font-size="15" fill="#1e293b" font-weight="700">−</text>
            </svg>
        </div>
    `;
}

// ============================================================
// 3. HÀM VẼ ĐỒ THỊ QĐNS ĐA NĂNG (TỈ LỆ 1:1, CHÍNH XÁC)
// ============================================================
export function buildGeneralRootLocusSVG({
    poles = [],
    zeros = [],
    branches = [],
    asymptotes = null,
    imagCrossings = [],
    breakawayPoints = [],
    bounds = { xMin: -10, xMax: 4, yHalf: 6 }
}) {
    const width = 560;
    const height = 320;
    const padL = 36;
    const padR = 28;
    const padT = 22;
    const padB = 28;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const { xMin, xMax, yHalf } = bounds;
    const scale = Math.min(plotW / (xMax - xMin), (plotH / 2) / yHalf);
    const originX = padL + (-xMin) * scale + (plotW - (xMax - xMin) * scale) / 2;
    const originY = padT + plotH / 2;

    const toX = (x) => round(originX + x * scale, 2);
    const toY = (y) => round(originY - y * scale, 2);

    const viewXMin = (padL - originX) / scale;
    const viewXMax = (width - padR - originX) / scale;
    const viewYMax = (originY - padT) / scale;

    let asymSVG = '';
    if (asymptotes && asymptotes.anglesDeg.length > 0) {
        const c = asymptotes.centroid;
        const rayLen = Math.hypot(viewXMax - viewXMin, 2 * viewYMax);
        const lines = asymptotes.anglesDeg.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const ex = c + rayLen * Math.cos(rad);
            const ey = rayLen * Math.sin(rad);
            return `<line x1="${toX(c)}" y1="${originY}" x2="${toX(ex)}" y2="${toY(ey)}" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="5,4"/>`;
        }).join('');
        asymSVG = `
            <g clip-path="url(#rl-clip)">${lines}</g>
            <circle cx="${toX(c)}" cy="${originY}" r="3.6" fill="#64748b"/>
            <text x="${toX(c)}" y="${originY - 10}" text-anchor="middle" font-size="10.5" fill="#475569" font-weight="600">σₐ=${round(c, 2)}</text>
        `;
    }

    const branchSVG = branches.map((pts) => {
        const valid = pts.filter((p) =>
            Number.isFinite(p.re) && Number.isFinite(p.im) &&
            Math.abs(p.re) < 1e4 && Math.abs(p.im) < 1e4
        );
        if (valid.length < 2) return '';
        const str = valid.map((p) => `${toX(p.re)},${toY(p.im)}`).join(' ');
        return `<polyline points="${str}" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linejoin="round"/>`;
    }).join('');

    const polesSVG = poles.map((p) => {
        const px = toX(p.re);
        const py = toY(p.im);
        const r = 5;
        const labelX = p.im !== 0 ? px - 8 : px;
        const labelY = p.im > 0 ? py - 9 : p.im < 0 ? py + 15 : py + 18;
        const anchor = p.im !== 0 ? 'end' : 'middle';
        return `
            <g>
                <line x1="${px - r}" y1="${py - r}" x2="${px + r}" y2="${py + r}" stroke="#dc2626" stroke-width="2.2"/>
                <line x1="${px - r}" y1="${py + r}" x2="${px + r}" y2="${py - r}" stroke="#dc2626" stroke-width="2.2"/>
                ${p.label ? `<text x="${labelX}" y="${labelY}" text-anchor="${anchor}" font-size="10.5" fill="#991b1b" font-weight="600">${p.label}</text>` : ''}
            </g>
        `;
    }).join('');

    const zerosSVG = zeros.map((z) => {
        const zx = toX(z.re);
        const zy = toY(z.im);
        return `
            <g>
                <circle cx="${zx}" cy="${zy}" r="5.2" fill="#ffffff" stroke="#16a34a" stroke-width="2.2"/>
                ${z.label ? `<text x="${zx}" y="${zy - 12}" text-anchor="middle" font-size="10.5" fill="#15803d" font-weight="600">${z.label}</text>` : ''}
            </g>
        `;
    }).join('');

    const crossSVG = imagCrossings.map((w) => {
        const cy = toY(w);
        const label = w > 0 ? `+j${round(w, 2)}` : `-j${round(Math.abs(w), 2)}`;
        return `
            <g>
                <circle cx="${originX}" cy="${cy}" r="4" fill="#7c3aed" stroke="#ffffff" stroke-width="1.2"/>
                <text x="${originX + 8}" y="${cy + 4}" font-size="10.5" fill="#6d28d9" font-weight="600">${label}</text>
            </g>
        `;
    }).join('');

    const breakawaySVG = breakawayPoints.map((bp, idx) => {
        const bx = toX(bp.re);
        const offset = typeof bp.offsetY === 'number' ? bp.offsetY : (idx % 2 === 0 ? -12 : 28);
        const labelY = originY + offset;
        return `
            <g>
                <circle cx="${bx}" cy="${originY}" r="4.2" fill="#f59e0b" stroke="#ffffff" stroke-width="1.2"/>
                ${bp.label ? `<text x="${bx}" y="${labelY}" text-anchor="middle" font-size="10" fill="#b45309" font-weight="600">${bp.label}</text>` : ''}
            </g>
        `;
    }).join('');

    return `
        <div class="mt-3 bg-white border border-slate-200 rounded-lg p-3 overflow-x-auto">
            <svg viewBox="0 0 ${width} ${height}" class="w-full max-w-xl mx-auto block" role="img" aria-label="Đồ thị Quỹ đạo nghiệm số">
                <defs>
                    <marker id="rl-gen-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
                    </marker>
                    <clipPath id="rl-clip">
                        <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}"/>
                    </clipPath>
                </defs>

                <line x1="${padL}" y1="${originY}" x2="${width - padR}" y2="${originY}" stroke="#475569" stroke-width="1.4" marker-end="url(#rl-gen-arrow)"/>
                <line x1="${originX}" y1="${height - padB}" x2="${originX}" y2="${padT}" stroke="#475569" stroke-width="1.4" marker-end="url(#rl-gen-arrow)"/>
                <text x="${width - padR - 4}" y="${originY - 8}" text-anchor="end" font-size="11" fill="#334155" font-weight="600">Re(s)</text>
                <text x="${originX + 8}" y="${padT + 10}" font-size="11" fill="#334155" font-weight="600">jIm(s)</text>

                ${asymSVG}
                <g clip-path="url(#rl-clip)">${branchSVG}</g>
                ${crossSVG}
                ${zerosSVG}
                ${polesSVG}
                ${breakawaySVG}
            </svg>
            <div class="flex flex-wrap justify-center gap-4 text-xs text-slate-600 mt-2">
                <span><span class="inline-block w-3.5 h-0.5 bg-blue-600 align-middle mr-1"></span>Nhánh QĐNS</span>
                ${asymptotes ? '<span><span class="inline-block w-3 border-t-2 border-dashed border-slate-400 align-middle mr-1"></span>Tiệm cận</span>' : ''}
                <span class="text-red-700 font-semibold">× Cực hệ hở</span>
                ${zeros.length ? '<span class="text-green-700 font-semibold">○ Zero hệ hở</span>' : ''}
                ${breakawayPoints.length ? '<span class="text-amber-700 font-semibold">● Điểm tách nhập</span>' : ''}
                ${imagCrossings.length ? '<span class="text-purple-700 font-semibold">● Giao trục ảo</span>' : ''}
            </div>
        </div>
    `;
}
