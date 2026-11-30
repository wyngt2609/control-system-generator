import { randomInt, round } from '../../mathUtils.js';
import {
    solvePolyRoots,
    traceRootLocusBranches,
    buildFeedbackBlockSVG,
    buildGeneralRootLocusSVG
} from './rootLocusPlotter.js';

export const Variant3 = {
    key: '3',
    generate() {
        const b = randomInt(1, 3);
        const c = randomInt(b + 1, 5);
        let a = randomInt(1, 9);
        while (a === b || a === c) a = randomInt(1, 9);
        return { variant: '3', a, b, c };
    },
    solve({ a, b, c, feedbackMode = 'unity' }) {
        const isUnity = feedbackMode === 'unity';
        const sumP = b + c;
        const prodP = b * c;
        const centroid = round((a - sumP) / 2, 3);
        const hasCrossing = a > sumP;
        const K_gh = hasCrossing ? round((prodP * sumP) / (a - sumP), 3) : null;
        const omegaGh = hasCrossing ? round(Math.sqrt(prodP + K_gh), 3) : null;

        const blockDiagram = isUnity
            ? buildFeedbackBlockSVG(`K(s + ${a})`, `s(s + ${b})(s + ${c})`)
            : buildFeedbackBlockSVG(`K(s + ${a})`, `s(s + ${b})`, `s + ${c}`);
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : 'Hồi tiếp âm không đơn vị';
        const stepAIntro = isUnity
            ? `Hệ hồi tiếp âm đơn vị ($H(s) = 1$):`
            : `Với $G(s) = \\frac{K(s + ${a})}{s(s + ${b})}$ và $H(s) = \\frac{1}{s + ${c}} \\Rightarrow G_{ho}(s) = G(s)H(s)$:`;
        const kMax = hasCrossing ? K_gh * 8 : Math.max(120, prodP * 14);

        // Tìm các điểm tách/nhập thực từ dK/ds = 0 <=> 2s^3 + (3a+b+c)s^2 + 2a(b+c)s + abc = 0
        const cubicRoots = solvePolyRoots([1, (3 * a + sumP) / 2, a * sumP, (a * prodP) / 2]);
        const validBreakReal = cubicRoots
            .filter((r) => Math.abs(r.im) < 1e-4 && Math.abs(r.re + a) > 1e-4)
            .map((r) => r.re)
            .filter((s) => -(s * (s + b) * (s + c)) / (s + a) > 1e-6)
            .sort((x, y) => y - x);

        const criticalKs = validBreakReal.map((s) => -(s * (s + b) * (s + c)) / (s + a));
        const branches = traceRootLocusBranches([1, sumP, prodP, 0], [1, a], kMax, 240, criticalKs);

        const validBreakPoints = validBreakReal.map((s, idx) => ({
            re: round(s, 3),
            label: `σₜₙ${idx + 1}=${round(s, 3)}`,
            offsetY: idx % 2 === 0 ? 30 : -12
        }));

        const maxLeft = Math.max(a, c) + 2.5;
        const maxRight = hasCrossing ? Math.max(3, centroid + 2.5) : 2;
        const yHalf = hasCrossing ? Math.max(omegaGh * 1.5, 4) : Math.max(c * 1.25, 4.5);

        const rootLocusChart = buildGeneralRootLocusSVG({
            poles: [
                { re: 0, im: 0, label: '0' },
                { re: -b, im: 0, label: `-${b}` },
                { re: -c, im: 0, label: `-${c}` }
            ],
            zeros: [{ re: -a, im: 0, label: `-${a}` }],
            branches,
            asymptotes: { centroid, anglesDeg: [90, -90] },
            imagCrossings: hasCrossing ? [omegaGh, -omegaGh] : [],
            breakawayPoints: validBreakPoints,
            bounds: { xMin: -maxLeft, xMax: maxRight, yHalf }
        });

        const crossText = hasCrossing
            ? `
                Thay $s = j\\omega$ vào PTĐT: $-j\\omega^3 - ${sumP}\\omega^2 + j(${prodP} + K)\\omega + ${a}K = 0$. <br>
                - Phần ảo $= 0 \\Rightarrow \\omega^2 = ${prodP} + K$. <br>
                - Phần thực $= 0 \\Rightarrow ${sumP}(${prodP} + K) = ${a}K \\Rightarrow (${a - sumP})K = ${prodP * sumP} \\Rightarrow K_{gh} = \\frac{${prodP * sumP}}{${a - sumP}} \\approx ${K_gh}$. <br>
                - Tần số cắt trục ảo: $\\omega_{gh} = \\sqrt{${prodP} + ${K_gh}} \\approx ${omegaGh}$ rad/s $\\Rightarrow$ giao điểm $s = \\pm j${omegaGh}$.
            `
            : a === sumP
                ? `
                    Thay $s = j\\omega$ vào PTĐT: $-j\\omega^3 - ${sumP}\\omega^2 + j(${prodP} + K)\\omega + ${a}K = 0$. <br>
                    - Từ phần ảo: $\\omega^2 = ${prodP} + K$, thay vào phần thực: $${sumP}(${prodP} + K) = ${a}K \\Leftrightarrow ${prodP * sumP} = 0$ (vô nghiệm). <br>
                    - Do tâm tiệm cận $\\sigma_A = 0$, hai nhánh chỉ tiệm cận trục ảo khi $K \\to +\\infty$ $\\Rightarrow$ <b>QĐNS không cắt trục ảo tại bất kỳ $K > 0$ hữu hạn nào</b>.
                `
                : `
                    Thay $s = j\\omega$ vào PTĐT: $-j\\omega^3 - ${sumP}\\omega^2 + j(${prodP} + K)\\omega + ${a}K = 0$. <br>
                    - Từ phần ảo: $\\omega^2 = ${prodP} + K$, thay vào phần thực: $${sumP}(${prodP} + K) = ${a}K \\Leftrightarrow (${sumP - a})K = -${prodP * sumP}$. <br>
                    - Vì $${sumP - a} > 0$ nên $K < 0$ (loại) $\\Rightarrow$ <b>QĐNS không cắt trục ảo</b> (tâm tiệm cận $\\sigma_A = ${centroid} < 0$).
                `;

        const routhTable = `
            Lập bảng Routh cho PTĐT $s^3 + ${sumP}s^2 + (${prodP} + K)s + ${a}K = 0$:
            $$ \\begin{array}{c|cc} s^3 & 1 & ${prodP} + K \\\\ s^2 & ${sumP} & ${a}K \\\\ s^1 & \\dfrac{${prodP * sumP} + (${sumP - a})K}{${sumP}} & 0 \\\\ s^0 & ${a}K & 0 \\end{array} $$
        `;

        const stabText = hasCrossing
            ? `${routhTable} Để mọi phần tử cột 1 đều dương: $K > 0$ và $${prodP * sumP} - ${a - sumP}K > 0 \\Rightarrow 0 < K < ${K_gh}$.`
            : a === sumP
                ? `${routhTable} Phần tử hàng $s^1$ là $\\frac{${prodP * sumP}}{${sumP}} = ${prodP} > 0$ và hàng $s^0$ là $${a}K > 0$ với mọi $K > 0$ $\\Rightarrow$ <b>hệ ổn định với mọi $K > 0$</b>.`
                : `${routhTable} Phần tử hàng $s^1$ là $\\frac{${prodP * sumP} + ${sumP - a}K}{${sumP}} > 0$ và hàng $s^0$ là $${a}K > 0$ với mọi $K > 0$ $\\Rightarrow$ <b>hệ ổn định với mọi $K > 0$</b>.`;

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded mb-2">Dạng 3 • 3 cực thực, 1 zero • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                a. Xác định phương trình đặc tính của hệ. <br>
                b. Tính góc tiệm cận và tâm tiệm cận của QĐNS. <br>
                c. Tính giao điểm của QĐNS với trục ảo. <br>
                d. Vẽ QĐNS của hệ thống, hệ trên ổn định với $K$ bằng bao nhiêu?
            `,
            solution: `
                <div class="step-box">
                    <b>a. Phương trình đặc tính:</b> <br>
                    ${stepAIntro}
                    Phương trình đặc tính $1 + G_{ho}(s) = 0$:
                    $$ 1 + \\frac{K(s + ${a})}{s(s + ${b})(s + ${c})} = 0 \\Leftrightarrow s(s^2 + ${sumP}s + ${prodP}) + K(s + ${a}) = 0 $$
                    $$ s^3 + ${sumP}s^2 + (${prodP} + K)s + ${a}K = 0 $$
                    - Các điểm cực hệ hở ($n = 3$): $p_1 = 0,\\; p_2 = -${b},\\; p_3 = -${c}$. <br>
                    - Điểm zero hệ hở ($m = 1$): $z_1 = -${a}$.
                </div>
                <div class="step-box">
                    <b>b. Tiệm cận của QĐNS:</b> <br>
                    - Số đường tiệm cận: $n - m = 3 - 1 = 2$. <br>
                    - Góc tiệm cận $\\alpha_l = \\frac{(2l + 1)180^\\circ}{2}$ ($l = 0, 1$):
                    $$ \\alpha_0 = 90^\\circ, \\qquad \\alpha_1 = 270^\\circ \\; (-90^\\circ) $$
                    (Hai đường tiệm cận thẳng đứng, song song với trục ảo.) <br>
                    - Tâm tiệm cận:
                    $$ \\sigma_A = \\frac{\\sum p_i - \\sum z_j}{n - m} = \\frac{(0 - ${b} - ${c}) - (-${a})}{2} = \\frac{${a - sumP}}{2} = ${centroid} $$
                </div>
                <div class="step-box">
                    <b>c. Giao điểm với trục ảo:</b> <br>
                    ${crossText}
                </div>
                <div class="step-box">
                    <b>d. Vẽ QĐNS & điều kiện ổn định (Tiêu chuẩn Routh):</b>
                    ${rootLocusChart}
                    <div class="mt-3">${stabText}</div>
                </div>
            `
        };
    }
};
