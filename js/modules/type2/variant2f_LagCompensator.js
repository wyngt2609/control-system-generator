import { randomInt, round } from '../../mathUtils.js';
import { solvePolyRoots } from '../type1/rootLocusPlotter.js';
import { buildControllerBlockSVG } from './controllerHelpers.js';

export const Variant2f = {
    key: '2f',
    generate() {
        const a = randomInt(2, 4);
        const b = randomInt(a + 1, 6);
        const sumP = a + b;
        const prodP = a * b;
        const kGh = prodP * sumP;

        // Tính K tại điểm tách nhập để chọn K > K_tn => hệ gốc chắc chắn có cặp cực phức quyết định
        const sTn = (-sumP + Math.sqrt(sumP * sumP - 3 * prodP)) / 3;
        const kTn = -(sTn * (sTn + a) * (sTn + b));
        const minK = Math.max(4, Math.ceil(kTn) + 2);
        const maxK = Math.max(minK + 2, Math.min(25, Math.floor(kGh * 0.35)));
        const K = randomInt(minK, maxK);
        const exlTarget = [0.01, 0.02, 0.05][randomInt(0, 2)];

        return {
            variant: '2f',
            K,
            a,
            b,
            exlTarget
        };
    },
    solve({ K, a, b, exlTarget, feedbackMode = 'unity', Kh = 1 }) {
        const isUnity = feedbackMode === 'unity' || Kh === 1;
        const sumP = a + b;
        const prodP = a * b;
        const kEff = K * Kh;

        // Mở đầu: Hệ số vận tốc & sai số xác lập trước hiệu chỉnh
        const Kv0Exact = kEff / prodP;
        const Kv0 = round(Kv0Exact, 3);
        const exl0 = round(1 / Kv0Exact, 3);

        // Bước 1: Tính beta < 1 theo giáo trình: Gc(s) = Kc * (s + 1/(beta*T)) / (s + 1/T)
        const KvTarget = round(1 / exlTarget, 3);
        const betaExact = Kv0Exact / KvTarget;
        const beta = round(betaExact, 4);

        // Bước 2: Giải PTĐT vòng kín trước hiệu chỉnh: s^3 + (a+b)s^2 + a*b*s + K*Kh = 0
        const roots = solvePolyRoots([1, sumP, prodP, kEff]);
        // Sắp xếp để lấy cặp cực quyết định (gần trục ảo nhất, phần ảo >= 0) và cực thực s3
        const complexRoots = roots.filter((r) => Math.abs(r.im) > 1e-4);
        let sigma1, omega1, s3Real;
        if (complexRoots.length >= 2) {
            const upper = complexRoots.reduce((best, r) => (r.im > best.im ? r : best), complexRoots[0]);
            const realRoot = roots.find((r) => Math.abs(r.im) <= 1e-4) || roots[0];
            sigma1 = round(-upper.re, 3);
            omega1 = round(upper.im, 3);
            s3Real = round(realRoot.re, 3);
        } else {
            const sortedReal = roots.map((r) => r.re).sort((x, y) => y - x);
            sigma1 = round(-sortedReal[0], 3);
            omega1 = 0;
            s3Real = round(sortedReal[2], 3);
        }

        // Chọn zero zc = 1/(beta*T) << |Re{s1}| = sigma1 (lấy ~ 0.1 * sigma1)
        const zc = Math.max(0.01, round(0.1 * sigma1, 2));

        // Bước 3: Tính cực pc = 1/T = beta * (1/(beta*T))
        const pc = round(beta * zc, 5);

        // Bước 4: Tính Kc từ điều kiện biên độ |Gc(s*)G(s*)H(s*)| = 1 tại s* = -sigma1 + j*omega1
        const sStarRe = -sigma1;
        const sStarIm = omega1;
        const magNumGc = Math.hypot(sStarRe + zc, sStarIm);
        const magDenGc = Math.hypot(sStarRe + pc, sStarIm);
        const magG = kEff / (
            Math.hypot(sStarRe, sStarIm) *
            Math.hypot(sStarRe + a, sStarIm) *
            Math.hypot(sStarRe + b, sStarIm)
        );
        const Kc = round(magDenGc / (magNumGc * magG), 4);

        const hLabel = isUnity ? null : `H(s) = ${Kh}`;
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : `Hồi tiếp âm (H = ${Kh})`;
        const blockDiagram = buildControllerBlockSVG('Gc (Lag)', `${K}`, `s(s + ${a})(s + ${b})`, hLabel);

        const poleDisplay = omega1 > 0
            ? `s_{1,2} \\approx -${sigma1} \\pm j${omega1}`
            : `s_1 \\approx -${sigma1}`;
        const sStarText = omega1 > 0
            ? `-${sigma1} + j${omega1}`
            : `-${sigma1}`;

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-teal-100 text-teal-800 px-2 py-0.5 rounded mb-2">Dạng 2f • Khâu hiệu chỉnh trễ pha (Lag) • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                Hãy thiết kế khâu hiệu chỉnh $G_C(s)$ bằng phương pháp QĐNS sao cho hệ thống sau khi hiệu chỉnh có sai số xác lập đối với tín hiệu vào là hàm dốc đơn vị bằng $${exlTarget}$ và đáp ứng quá độ thay đổi không đáng kể.
            `,
            solution: `
                <div class="step-box">
                    <b>Đánh giá hệ thống trước khi hiệu chỉnh:</b> <br>
                    Hệ số vận tốc của hệ trước khi hiệu chỉnh ($G_C(s) = 1$):
                    $$ K_V = \\lim_{s \\to 0} s G(s)${isUnity ? '' : 'H(s)'} = \\lim_{s \\to 0} s\\frac{${kEff}}{s(s + ${a})(s + ${b})} = \\frac{${kEff}}{${prodP}} \\approx ${Kv0} $$
                    Sai số xác lập với tín hiệu vào hàm dốc: $e_{xl} = \\frac{1}{K_V} \\approx ${exl0} > ${exlTarget}$. <br>
                    Vì yêu cầu giảm sai số xác lập mà không làm thay đổi đáng kể đáp ứng quá độ nên chọn <b>khâu hiệu chỉnh trễ pha</b>:
                    $$ G_C(s) = K_C\\frac{s + 1/(\\beta T)}{s + 1/T} \\qquad (\\beta < 1) $$
                </div>
                <div class="step-box">
                    <b>Bước 1: Tính $\\beta$</b> <br>
                    Hệ số vận tốc mong muốn sau khi hiệu chỉnh:
                    $$ K_V^* = \\frac{1}{e_{xl}^*} = \\frac{1}{${exlTarget}} = ${KvTarget} $$
                    Suy ra hệ số $\\beta$:
                    $$ \\beta = \\frac{K_V}{K_V^*} = \\frac{${Kv0}}{${KvTarget}} \\approx ${beta} < 1 $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Chọn zero $\\frac{1}{\\beta T}$ của khâu hiệu chỉnh</b> <br>
                    Các cực vòng kín của hệ thống trước khi hiệu chỉnh là nghiệm của phương trình đặc tính:
                    $$ 1 + G(s)${isUnity ? '' : 'H(s)'} = 0 \\Leftrightarrow s^3 + ${sumP}s^2 + ${prodP}s + ${kEff} = 0 $$
                    Giải phương trình bậc 3, ta được:
                    $$ \\begin{cases} ${poleDisplay} \\\\ s_3 \\approx ${s3Real} \\end{cases} $$
                    Vậy cực quyết định trước khi hiệu chỉnh có phần thực $|\\text{Re}\\{s_1\\}| = ${sigma1}$. <br>
                    Chọn zero $\\frac{1}{\\beta T} \\ll |\\text{Re}\\{s_1\\}| = ${sigma1}$ (thường lấy bằng $0.1\\,|\\text{Re}\\{s_1\\}|$):
                    $$ \\frac{1}{\\beta T} = ${zc} $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Tính cực $\\frac{1}{T}$ của khâu hiệu chỉnh</b>
                    $$ \\frac{1}{T} = \\beta \\cdot \\frac{1}{\\beta T} = (${beta})(${zc}) \\approx ${pc} $$
                    $$ \\Rightarrow G_C(s) = K_C\\frac{s + ${zc}}{s + ${pc}} $$
                </div>
                <div class="step-box">
                    <b>Bước 4: Tính $K_C$ theo điều kiện biên độ</b> <br>
                    Để đáp ứng quá độ thay đổi không đáng kể, chọn cực mong muốn trùng với cực quyết định ban đầu $s^* = ${sStarText}$ và áp dụng điều kiện biên độ:
                    $$ \\left| G_C(s)G(s)${isUnity ? '' : 'H(s)'} \\right|_{s = s^*} = 1 \\Leftrightarrow \\left| K_C \\frac{s + ${zc}}{s + ${pc}} \\cdot \\frac{${kEff}}{s(s + ${a})(s + ${b})} \\right|_{s = ${sStarText}} = 1 $$
                    Thế $s^* = ${sStarText}$ vào biểu thức trên, tính mô-đun ta được:
                    $$ K_C \\approx ${Kc} \\approx 1 $$
                    Vậy khâu hiệu chỉnh trễ pha cần tìm là:
                    $$ G_C(s) = ${Kc}\\frac{s + ${zc}}{s + ${pc}} \\approx \\frac{s + ${zc}}{s + ${pc}} $$
                </div>
            `
        };
    }
};
