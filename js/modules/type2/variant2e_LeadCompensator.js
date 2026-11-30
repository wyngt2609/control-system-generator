import { randomInt, round } from '../../mathUtils.js';
import { computeSecondOrderSpecs, buildControllerBlockSVG } from './controllerHelpers.js';

function buildBisectorSVG({ sigmaD, wd, OP, pc, zc, phi1, phiStar }) {
    const width = 560;
    const height = 280;
    const padL = 32;
    const padR = 46;
    const padT = 28;
    const padB = 46;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    // Khung tọa độ tỉ lệ 1:1 (góc phần tư II chứa O, C, A, B và P)
    const xMax = Math.max(pc * 1.12, sigmaD * 1.6, OP * 1.25);
    const yMax = wd * 1.32;
    const scale = Math.min(plotW / xMax, plotH / yMax);

    const originX = width - padR;
    const originY = height - padB;
    const toX = (x) => round(originX + x * scale, 2);
    const toY = (y) => round(originY - y * scale, 2);

    const px = toX(-sigmaD);
    const py = toY(wd);
    const ax = toX(-OP); // Tam giác OAP cân tại O nên OA = OP
    const bx = toX(-pc);
    const cx = toX(-zc);

    // Vẽ cung góc tại P từ góc degStart đến degEnd (tọa độ màn hình SVG: góc dương ngược chiều kim đồng hồ toán học)
    const arcPath = (radius, deg1, deg2) => {
        const r1 = (deg1 * Math.PI) / 180;
        const r2 = (deg2 * Math.PI) / 180;
        const x1 = round(px + radius * Math.cos(r1), 2);
        const y1 = round(py - radius * Math.sin(r1), 2);
        const x2 = round(px + radius * Math.cos(r2), 2);
        const y2 = round(py - radius * Math.sin(r2), 2);
        const sweep = deg2 > deg1 ? 0 : 1;
        return `M ${x1} ${y1} A ${radius} ${radius} 0 0 ${sweep} ${x2} ${y2}`;
    };

    // Các góc tia xuất phát từ P (theo chuẩn toán học: 0° sang phải, -180° sang trái)
    const angPA = -180 + phi1 / 2;
    const angPB = angPA - phiStar / 2;
    const angPC = angPA + phiStar / 2;
    const angPO = -180 + phi1;

    const halfPhi = round(phiStar / 2, 1);
    const labelRad = 46;
    const midB = ((angPB + angPA) / 2) * (Math.PI / 180);
    const midC = ((angPA + angPC) / 2) * (Math.PI / 180);

    return `
        <div class="mt-3 bg-white border border-slate-200 rounded-lg p-3 overflow-x-auto">
            <svg viewBox="0 0 ${width} ${height}" class="w-full max-w-xl mx-auto block" role="img" aria-label="Hình phương pháp đường phân giác thiết kế khâu sớm pha">
                <defs>
                    <marker id="lead-axis-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
                    </marker>
                </defs>

                <!-- Trục thực & Trục ảo -->
                <line x1="${padL}" y1="${originY}" x2="${width - 14}" y2="${originY}" stroke="#475569" stroke-width="1.5" marker-end="url(#lead-axis-arrow)"/>
                <line x1="${originX}" y1="${height - 14}" x2="${originX}" y2="${padT - 8}" stroke="#475569" stroke-width="1.5" marker-end="url(#lead-axis-arrow)"/>
                <text x="${width - 12}" y="${originY - 8}" text-anchor="end" font-size="11" fill="#334155" font-weight="600">Re(s)</text>
                <text x="${originX + 7}" y="${padT}" font-size="11" fill="#334155" font-weight="600">jIm(s)</text>
                <text x="${originX + 7}" y="${originY + 16}" font-size="11" fill="#334155" font-weight="700">O</text>

                <!-- Tia ngang Px -->
                <line x1="${px}" y1="${py}" x2="${Math.max(padL + 10, px - 120)}" y2="${py}" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4,3"/>
                <text x="${Math.max(padL + 12, px - 115)}" y="${py - 7}" font-size="11.5" fill="#475569" font-style="italic" font-weight="600">x</text>

                <!-- Đoạn OP -->
                <line x1="${originX}" y1="${originY}" x2="${px}" y2="${py}" stroke="#1e293b" stroke-width="1.7"/>

                <!-- Đường phân giác PA -->
                <line x1="${px}" y1="${py}" x2="${ax}" y2="${originY}" stroke="#0284c7" stroke-width="1.6" stroke-dasharray="6,4"/>
                <circle cx="${ax}" cy="${originY}" r="3.2" fill="#0284c7"/>
                <text x="${ax}" y="${originY + 17}" text-anchor="middle" font-size="11" fill="#0369a1" font-weight="700">A</text>

                <!-- Tia PB (cực B) và PC (zero C) -->
                <line x1="${px}" y1="${py}" x2="${bx}" y2="${originY}" stroke="#dc2626" stroke-width="1.8"/>
                <line x1="${px}" y1="${py}" x2="${cx}" y2="${originY}" stroke="#16a34a" stroke-width="1.8"/>

                <!-- Cung góc OPx và 2 góc Phi*/2 -->
                <path d="${arcPath(22, -180, angPO)}" fill="none" stroke="#94a3b8" stroke-width="1.2"/>
                <path d="${arcPath(34, angPB, angPA)}" fill="none" stroke="#d97706" stroke-width="1.6"/>
                <path d="${arcPath(38, angPA, angPC)}" fill="none" stroke="#d97706" stroke-width="1.6"/>
                <text x="${round(px + labelRad * Math.cos(midB), 1)}" y="${round(py - labelRad * Math.sin(midB) + 4, 1)}" text-anchor="middle" font-size="9.5" fill="#b45309" font-weight="600">${halfPhi}°</text>
                <text x="${round(px + (labelRad + 6) * Math.cos(midC), 1)}" y="${round(py - (labelRad + 6) * Math.sin(midC) + 4, 1)}" text-anchor="middle" font-size="9.5" fill="#b45309" font-weight="600">${halfPhi}°</text>

                <!-- Điểm cực B (-pc) -->
                <line x1="${bx - 5}" y1="${originY - 5}" x2="${bx + 5}" y2="${originY + 5}" stroke="#dc2626" stroke-width="2.2"/>
                <line x1="${bx - 5}" y1="${originY + 5}" x2="${bx + 5}" y2="${originY - 5}" stroke="#dc2626" stroke-width="2.2"/>
                <text x="${bx}" y="${originY + 18}" text-anchor="middle" font-size="10.5" fill="#991b1b" font-weight="700">B (-${pc})</text>

                <!-- Điểm zero C (-zc) -->
                <circle cx="${cx}" cy="${originY}" r="5" fill="#ffffff" stroke="#16a34a" stroke-width="2.2"/>
                <text x="${cx}" y="${originY + 32}" text-anchor="middle" font-size="10.5" fill="#15803d" font-weight="700">C (-${zc})</text>

                <!-- Cực quyết định P -->
                <circle cx="${px}" cy="${py}" r="4.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.3"/>
                <text x="${px + 8}" y="${py - 8}" font-size="11" fill="#1d4ed8" font-weight="700">P (-${sigmaD} + j${wd})</text>
            </svg>
            <div class="flex flex-wrap justify-center gap-4 text-xs text-slate-600 mt-1">
                <span class="text-blue-700 font-semibold">● Cực mong muốn P</span>
                <span class="text-sky-700 font-semibold">--- Phân giác PA</span>
                <span class="text-red-700 font-semibold">× Cực B (-1/T)</span>
                <span class="text-green-700 font-semibold">○ Zero C (-1/αT)</span>
                <span class="text-amber-700 font-semibold">∠ Góc Φ*/2 = ${halfPhi}°</span>
            </div>
        </div>
    `;
}

export const Variant2e = {
    key: '2e',
    generate() {
        const txl = [0.5, 1, 2][randomInt(0, 2)];
        const twoZetaWnExact = 8 / txl;
        const maxP = Math.max(1, Math.min(6, Math.floor(twoZetaWnExact * 0.7) - 1));
        return {
            variant: '2e',
            K: randomInt(10, 50),
            p: randomInt(2, Math.max(2, maxP)),
            pot: [5, 10, 15, 20][randomInt(0, 3)],
            txl,
            criterion: 2
        };
    },
    solve({ K, p, pot, txl, criterion, feedbackMode = 'unity', Kh = 1 }) {
        const isUnity = feedbackMode === 'unity' || Kh === 1;
        const { potDecimal, lnPot, txlFactor, zeta, wn, sigmaD, wd } = computeSecondOrderSpecs(pot, txl, criterion);

        const kTotal = K * Kh;
        const toDeg = (rad) => (rad * 180) / Math.PI;
        const toRad = (deg) => (deg * Math.PI) / 180;

        // Bước 2: Tính góc pha cần bù Phi* = -180° + (arg(s1* - 0) + arg(s1* + p))
        const phi1Exact = toDeg(Math.atan2(wd, -sigmaD)); // = góc OPx (nằm trong (90°, 180°))
        const phi2Exact = toDeg(Math.atan2(wd, p - sigmaD));
        const phiStarExact = -180 + phi1Exact + phi2Exact;

        const phi1 = round(phi1Exact, 2);
        const phi2 = round(phi2Exact, 2);
        const phiStar = round(phiStarExact, 2);

        // Bước 3: Phương pháp đường phân giác
        // OB = pc = 1/T = OP * sin((OPx + Phi*)/2) / sin((OPx - Phi*)/2)
        // OC = zc = 1/(alpha*T) = OP * sin((OPx - Phi*)/2) / sin((OPx + Phi*)/2)
        const OP = round(Math.hypot(sigmaD, wd), 3);
        const sinPlus = Math.sin(toRad((phi1Exact + phiStarExact) / 2));
        const sinMinus = Math.sin(toRad((phi1Exact - phiStarExact) / 2));
        const pcExact = OP * (sinPlus / sinMinus);
        const zcExact = OP * (sinMinus / sinPlus);

        const pc = round(pcExact, 2);
        const zc = round(zcExact, 2);
        const Tlead = round(1 / pc, 4);
        const alphaLead = round(pc / zc, 2);

        // Bước 4: Tính Kc từ điều kiện biên độ |Gc(s*)G(s*)H(s*)| = 1
        const magNumGc = round(Math.hypot(-sigmaD + zc, wd), 2);
        const magDenGc = round(Math.hypot(-sigmaD + pc, wd), 2);
        const magS = round(Math.hypot(-sigmaD, wd), 2);
        const magSP = round(Math.hypot(-sigmaD + p, wd), 2);
        const Kc = round((magDenGc * magS * magSP) / (magNumGc * kTotal), 2);

        const hLabel = isUnity ? null : `H(s) = ${Kh}`;
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : `Hồi tiếp âm (H = ${Kh})`;
        const blockDiagram = buildControllerBlockSVG('Gc (Lead)', `${K}`, `s(s + ${p})`, hLabel);
        const bisectorSVG = buildBisectorSVG({ sigmaD, wd, OP, pc, zc, phi1, phiStar });

        const phi2Formula = p - sigmaD < 0
            ? `180^\\circ - \\arctan\\left(\\frac{${wd}}{${round(sigmaD - p, 3)}}\\right)`
            : p - sigmaD === 0
                ? `90^\\circ`
                : `\\arctan\\left(\\frac{${wd}}{${round(p - sigmaD, 3)}}\\right)`;

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded mb-2">Dạng 2e • Bộ sớm pha (Lead - Đường phân giác) • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                Hãy thiết kế khâu hiệu chỉnh sớm pha $G_C(s) = K_C \\frac{s + 1/(\\alpha T)}{s + 1/T}$ ($\\alpha > 1$) bằng phương pháp QĐNS để đáp ứng quá độ đạt $POT = ${pot}\\%$ và $t_{qđ} = ${txl}s$ (tiêu chuẩn $${criterion}\\%$).
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Xác định cặp cực quyết định $s_{1,2}^*$</b> <br>
                    - Từ $POT = ${pot}\\% = ${potDecimal}$ (với $\\ln(${potDecimal}) \\approx ${lnPot}$) và $t_{qđ} = ${txl}s$ (tiêu chuẩn $${criterion}\\%$):
                    $$ \\xi = \\frac{|\\ln(${potDecimal})|}{\\sqrt{\\pi^2 + \\ln^2(${potDecimal})}} \\approx ${zeta}, \\qquad \\omega_n = \\frac{${txlFactor}}{\\xi \\cdot t_{qđ}} = \\frac{${txlFactor}}{${zeta} \\times ${txl}} \\approx ${wn} \\text{ rad/s} $$
                    - Cặp cực quyết định mong muốn $s_{1,2}^* = -\\xi\\omega_n \\pm j\\omega_n\\sqrt{1 - \\xi^2}$:
                    $$ s_{1,2}^* = -${sigmaD} \\pm j${wd} \\qquad (OP = |s_1^*| \\approx ${OP}) $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Xác định góc pha cần bù $\\Phi^*$</b> <br>
                    Áp dụng công thức đại số tại cực mong muốn $P \\equiv s_1^* = -${sigmaD} + j${wd}$:
                    $$ \\Phi^* = -180^\\circ + \\big\\{\\arg(s_1^* - 0) + \\arg(s_1^* - (-${p}))\\big\\} $$
                    - $\\arg(s_1^*) = O\\widehat{P}x = 180^\\circ - \\arctan\\left(\\frac{${wd}}{${sigmaD}}\\right) \\approx ${phi1}^\\circ$ <br>
                    - $\\arg(s_1^* + ${p}) = ${phi2Formula} \\approx ${phi2}^\\circ$ <br>
                    Suy ra góc pha cần bù:
                    $$ \\Phi^* = -180^\\circ + (${phi1}^\\circ + ${phi2}^\\circ) = ${phiStar}^\\circ $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Xác định cực và zero bằng phương pháp đường phân giác</b> <br>
                    Vẽ phân giác $PA$ của góc $O\\widehat{P}x \\approx ${phi1}^\\circ$, rồi vẽ $PB, PC$ lệch hai bên $PA$ một góc $\\frac{\\Phi^*}{2} = \\frac{${phiStar}^\\circ}{2}$. <br>
                    ${bisectorSVG}
                    Áp dụng hệ thức lượng trong tam giác ta có vị trí cực $B$ ($\\frac{1}{T} = OB$) và zero $C$ ($\\frac{1}{\\alpha T} = OC$):
                    $$ \\frac{1}{T} = OB = OP \\cdot \\frac{\\sin\\left(\\frac{O\\widehat{P}x}{2} + \\frac{\\Phi^*}{2}\\right)}{\\sin\\left(\\frac{O\\widehat{P}x}{2} - \\frac{\\Phi^*}{2}\\right)} = ${OP} \\cdot \\frac{\\sin\\left(\\frac{${phi1}^\\circ + ${phiStar}^\\circ}{2}\\right)}{\\sin\\left(\\frac{${phi1}^\\circ - ${phiStar}^\\circ}{2}\\right)} \\approx ${pc} $$
                    $$ \\frac{1}{\\alpha T} = OC = OP \\cdot \\frac{\\sin\\left(\\frac{O\\widehat{P}x}{2} - \\frac{\\Phi^*}{2}\\right)}{\\sin\\left(\\frac{O\\widehat{P}x}{2} + \\frac{\\Phi^*}{2}\\right)} = ${OP} \\cdot \\frac{\\sin\\left(\\frac{${phi1}^\\circ - ${phiStar}^\\circ}{2}\\right)}{\\sin\\left(\\frac{${phi1}^\\circ + ${phiStar}^\\circ}{2}\\right)} \\approx ${zc} $$
                    Suy ra $G_C(s) = K_C \\frac{s + ${zc}}{s + ${pc}}$ (với $T \\approx ${Tlead}$, $\\alpha = \\frac{${pc}}{${zc}} \\approx ${alphaLead} > 1$).
                </div>
                <div class="step-box">
                    <b>Bước 4: Tính $K_C$ theo điều kiện biên độ</b>
                    $$ \\left|G_C(s)G(s)${isUnity ? '' : 'H(s)'}\\right|_{s = s_1^*} = 1 \\Leftrightarrow \\left|K_C\\frac{s + ${zc}}{s + ${pc}} \\cdot \\frac{${kTotal}}{s(s + ${p})}\\right|_{s = -${sigmaD} + j${wd}} = 1 $$
                    Tính mô-đun từng thừa số tại $s_1^* = -${sigmaD} + j${wd}$:
                    $$ K_C \\cdot \\frac{${magNumGc} \\times ${kTotal}}{${magDenGc} \\times ${magS} \\times ${magSP}} = 1 \\Rightarrow K_C \\approx ${Kc} $$
                    Vậy hàm truyền khâu hiệu chỉnh sớm pha cần thiết kế là:
                    $$ G_C(s) = ${Kc} \\frac{s + ${zc}}{s + ${pc}} $$
                </div>
            `
        };
    }
};
