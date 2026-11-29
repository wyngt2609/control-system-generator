import { round } from '../../mathUtils.js';

export function computeSecondOrderSpecs(pot, txl, criterion = 2) {
    const potDecimal = pot / 100;
    const lnPotExact = Math.log(potDecimal);
    const lnPot = round(lnPotExact, 4);
    const zetaExact = Math.abs(lnPotExact) / Math.sqrt(Math.PI * Math.PI + lnPotExact * lnPotExact);
    const txlFactor = criterion === 5 ? 3 : 4;
    const wnExact = txlFactor / (zetaExact * txl);

    const zeta = round(zetaExact, 3);
    const wn = round(wnExact, 3);
    const twoZetaWn = round(2 * zeta * wn, 3);
    const wnSq = round(wn * wn, 3);
    const sigmaD = round(zeta * wn, 3);
    const wd = round(wn * Math.sqrt(Math.max(0, 1 - zeta * zeta)), 3);

    return {
        potDecimal,
        lnPot,
        txlFactor,
        zeta,
        wn,
        twoZetaWn,
        wnSq,
        sigmaD,
        wd
    };
}

export function buildControllerBlockSVG(gcLabel, gNum, gDen, hLabel = null) {
    const svgHeight = hLabel ? 160 : 140;
    const feedbackPath = hLabel
        ? `
            <!-- Hồi tiếp âm không đơn vị H(s) -->
            <circle cx="516" cy="50" r="3" fill="#1e293b"/>
            <polyline points="516,50 516,122 366,122" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t2-arrow)"/>
            <rect x="252" y="100" width="110" height="44" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
            <text x="307" y="127" text-anchor="middle" font-size="13" fill="#1d4ed8" font-weight="700">${hLabel}</text>
            <polyline points="252,122 96,122 96,69" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t2-arrow)"/>
            <text x="82" y="82" font-size="15" fill="#1e293b" font-weight="700">−</text>
        `
        : `
            <!-- Hồi tiếp âm đơn vị -->
            <circle cx="516" cy="50" r="3" fill="#1e293b"/>
            <polyline points="516,50 516,112 96,112 96,69" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t2-arrow)"/>
            <text x="82" y="82" font-size="15" fill="#1e293b" font-weight="700">−</text>
        `;

    return `
        <div class="my-3 bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-x-auto">
            <svg viewBox="0 0 580 ${svgHeight}" class="w-full max-w-lg mx-auto block" role="img" aria-label="Sơ đồ khối Câu 2">
                <defs>
                    <marker id="t2-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e293b"/>
                    </marker>
                </defs>

                <!-- Ngõ vào -->
                <line x1="20" y1="50" x2="78" y2="50" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t2-arrow)"/>
                <text x="72" y="42" font-size="13" fill="#1e293b" font-weight="700">+</text>

                <!-- Bộ so sánh -->
                <circle cx="96" cy="50" r="16" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                <line x1="85" y1="39" x2="107" y2="61" stroke="#1e293b" stroke-width="1.4"/>
                <line x1="107" y1="39" x2="85" y2="61" stroke="#1e293b" stroke-width="1.4"/>

                <!-- Tới Gc -->
                <line x1="112" y1="50" x2="158" y2="50" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t2-arrow)"/>
                <rect x="161" y="26" width="84" height="48" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                <text x="203" y="55" text-anchor="middle" font-size="13.5" fill="#0f172a" font-weight="700">${gcLabel}</text>

                <!-- Tới G(s) -->
                <line x1="245" y1="50" x2="288" y2="50" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t2-arrow)"/>
                <rect x="291" y="18" width="188" height="64" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                <text x="328" y="54" text-anchor="middle" font-size="13" fill="#0f172a" font-weight="600">G(s) =</text>
                <text x="415" y="42" text-anchor="middle" font-size="13" fill="#1d4ed8" font-weight="700">${gNum}</text>
                <line x1="362" y1="49" x2="468" y2="49" stroke="#0f172a" stroke-width="1.4"/>
                <text x="415" y="67" text-anchor="middle" font-size="12.5" fill="#0f172a" font-weight="600">${gDen}</text>

                <!-- Ngõ ra -->
                <line x1="479" y1="50" x2="558" y2="50" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t2-arrow)"/>

                ${feedbackPath}
            </svg>
        </div>
    `;
}
