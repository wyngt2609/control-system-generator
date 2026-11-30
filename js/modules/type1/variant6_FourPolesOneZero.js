import { randomInt, round } from '../../mathUtils.js';
import {
    solvePolyRoots,
    traceRootLocusBranches,
    buildFeedbackBlockSVG,
    buildGeneralRootLocusSVG
} from './rootLocusPlotter.js';

export const Variant6 = {
    key: '6',
    generate() {
        const a = randomInt(1, 2);
        const b = randomInt(a + 1, 4);
        const c = randomInt(b + 1, 6);
        let z = randomInt(1, 8);
        while (z === a || z === b || z === c) z = randomInt(1, 8);
        return { variant: '6', a, b, c, z };
    },
    solve({ a, b, c, z, feedbackMode = 'unity' }) {
        const isUnity = feedbackMode === 'unity';
        const c3 = a + b + c;
        const c2 = a * b + b * c + c * a;
        const c1 = a * b * c;

        const centroid = round((z - c3) / 3, 3);

        // Giao điểm trục ảo & K_gh từ phương trình bậc 2:
        // K^2 + B_k * K + C_k = 0 với B_k = 2*c1 - c3*c2 + c3^2*z, C_k = c1*(c1 - c3*c2) < 0
        const Bk = 2 * c1 - c3 * c2 + c3 * c3 * z;
        const Ck = c1 * (c1 - c3 * c2);
        const discK = Bk * Bk - 4 * Ck;
        const K_ghExact = (-Bk + Math.sqrt(discK)) / 2;
        const omegaGhExact = Math.sqrt((c1 + K_ghExact) / c3);

        const K_gh = round(K_ghExact, 3);
        const omegaGh = round(omegaGhExact, 3);
        const kMaxBound = c3 * c2 - c1; // Điều kiện b1(K) > 0 <=> K < c3*c2 - c1

        // Tìm các điểm tách/nhập thực trên trục thực từ dK/ds = 0:
        // 3s^4 + (4z + 2c3)s^3 + (3z*c3 + c2)s^2 + 2z*c2*s + z*c1 = 0
        const qRoots = solvePolyRoots([
            1,
            (4 * z + 2 * c3) / 3,
            (3 * z * c3 + c2) / 3,
            (2 * z * c2) / 3,
            (z * c1) / 3
        ]);
        const breakRootsReal = qRoots
            .filter((r) => Math.abs(r.im) < 1e-4 && Math.abs(r.re + z) > 1e-4)
            .map((r) => r.re)
            .filter((s) => -(s * (s + a) * (s + b) * (s + c)) / (s + z) > 1e-6)
            .sort((x, y) => y - x);

        const criticalKs = breakRootsReal.map(
            (s) => -(s * (s + a) * (s + b) * (s + c)) / (s + z)
        );
        const breakPoints = breakRootsReal.map((s, idx) => ({
            re: round(s, 3),
            label: `σₜₙ${idx + 1}=${round(s, 3)}`,
            offsetY: idx % 2 === 0 ? 30 : -12
        }));

        const blockDiagram = isUnity
            ? buildFeedbackBlockSVG(`K(s + ${z})`, `s(s+${a})(s+${b})(s+${c})`)
            : buildFeedbackBlockSVG(`K(s + ${z})`, `s(s + ${a})(s + ${b})`, `s + ${c}`);
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : 'Hồi tiếp âm không đơn vị';
        const stepAIntro = isUnity
            ? `Hệ hồi tiếp âm đơn vị ($H(s) = 1$):`
            : `Với $G(s) = \\frac{K(s + ${z})}{s(s + ${a})(s + ${b})}$ và $H(s) = \\frac{1}{s + ${c}} \\Rightarrow G_{ho}(s) = G(s)H(s)$:`;

        const kMax = Math.max(K_gh * 14, Math.pow(c + 3, 3));
        const branches = traceRootLocusBranches([1, c3, c2, c1, 0], [1, z], kMax, 260, criticalKs);

        const maxLeft = Math.max(c, z) + 2.5;
        const maxRight = Math.max(3, centroid + 3, 2.5);
        const rootLocusChart = buildGeneralRootLocusSVG({
            poles: [
                { re: 0, im: 0, label: '0' },
                { re: -a, im: 0, label: `-${a}` },
                { re: -b, im: 0, label: `-${b}` },
                { re: -c, im: 0, label: `-${c}` }
            ],
            zeros: [{ re: -z, im: 0, label: `-${z}` }],
            branches,
            asymptotes: { centroid, anglesDeg: [60, 180, -60] },
            imagCrossings: [omegaGh, -omegaGh],
            breakawayPoints: breakPoints,
            bounds: { xMin: -maxLeft, xMax: maxRight, yHalf: Math.max(omegaGh * 1.6, 3.8) }
        });

        // Mô tả các đoạn trên trục thực (sắp xếp 5 điểm 0, -a, -b, -c, -z từ phải sang trái)
        const critPts = [
            { val: 0, text: '0' },
            { val: -a, text: `-${a}` },
            { val: -b, text: `-${b}` },
            { val: -c, text: `-${c}` },
            { val: -z, text: `-${z}` }
        ].sort((p1, p2) => p2.val - p1.val);

        const realSegments = `[${critPts[1].text},\\; ${critPts[0].text}], \\quad [${critPts[3].text},\\; ${critPts[2].text}] \\quad \\text{và} \\quad (-\\infty,\\; ${critPts[4].text}]`;

        const breakText = breakPoints.length > 0
            ? breakPoints.map((bp, i) => `$\\sigma_{tn${i + 1}} \\approx ${bp.re}$`).join(', ')
            : 'không có';

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded mb-2">Dạng 6 • Bậc 4 (4 cực thực, 1 zero) • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                a. Xác định phương trình đặc tính và các nhánh trên trục thực. <br>
                b. Tính góc tiệm cận, tâm tiệm cận và các điểm tách nhập trên trục thực. <br>
                c. Tính giao điểm của QĐNS với trục ảo. <br>
                d. Vẽ QĐNS của hệ thống, hệ trên ổn định với $K$ bằng bao nhiêu?
            `,
            solution: `
                <div class="step-box">
                    <b>a. Phương trình đặc tính & nhánh trên trục thực:</b> <br>
                    ${stepAIntro}
                    Phương trình đặc tính $1 + G_{ho}(s) = 0$:
                    $$ 1 + \\frac{K(s + ${z})}{s(s + ${a})(s + ${b})(s + ${c})} = 0 $$
                    Khai triển và gom nhóm theo $s$:
                    $$ s^4 + ${c3}s^3 + ${c2}s^2 + (${c1} + K)s + ${z}K = 0 $$
                    - Các điểm cực hệ hở ($n = 4$): $p_1 = 0,\\; p_2 = -${a},\\; p_3 = -${b},\\; p_4 = -${c}$. <br>
                    - Điểm zero hệ hở ($m = 1$): $z_1 = -${z}$. <br>
                    - Sắp xếp $5$ điểm trên trục thực từ phải sang trái: $${critPts.map((p) => p.text).join(' > ')}$. <br>
                    - Các đoạn có tổng số cực và zero bên phải lẻ thuộc QĐNS:
                    $$ ${realSegments} $$
                </div>
                <div class="step-box">
                    <b>b. Tiệm cận & điểm tách nhập của QĐNS:</b> <br>
                    - Số đường tiệm cận: $n - m = 4 - 1 = 3$. <br>
                    - Góc tiệm cận $\\alpha_l = \\frac{(2l + 1)180^\\circ}{3}$ ($l = 0, 1, 2$):
                    $$ \\alpha_0 = 60^\\circ, \\qquad \\alpha_1 = 180^\\circ, \\qquad \\alpha_2 = 300^\\circ \\; (-60^\\circ) $$
                    - Tâm tiệm cận:
                    $$ \\sigma_A = \\frac{(0 - ${a} - ${b} - ${c}) - (-${z})}{3} = \\frac{${z - c3}}{3} \\approx ${centroid} $$
                    - <i>Điểm tách nhập trên trục thực:</i> Từ $K(s) = -\\frac{s(s + ${a})(s + ${b})(s + ${c})}{s + ${z}}$, giải $\\frac{dK}{ds} = 0$:
                    $$ 3s^4 + ${4 * z + 2 * c3}s^3 + ${3 * z * c3 + c2}s^2 + ${2 * z * c2}s + ${z * c1} = 0 $$
                    Lọc các nghiệm thực nằm trên các nhánh QĐNS ($K > 0$), ta được các điểm tách nhập: ${breakText}.
                </div>
                <div class="step-box">
                    <b>c. Giao điểm với trục ảo:</b> <br>
                    Thay $s = j\\omega$ vào PTĐT $s^4 + ${c3}s^3 + ${c2}s^2 + (${c1} + K)s + ${z}K = 0$:
                    $$ (\\omega^4 - ${c2}\\omega^2 + ${z}K) + j\\omega\\big((${c1} + K) - ${c3}\\omega^2\\big) = 0 $$
                    - Từ phần ảo $= 0$ (với $\\omega \\ne 0$):
                    $$ \\omega^2 = \\frac{${c1} + K}{${c3}} $$
                    - Thế vào phần thực $= 0$ và quy đồng:
                    $$ \\left(\\frac{${c1} + K}{${c3}}\\right)^2 - ${c2}\\left(\\frac{${c1} + K}{${c3}}\\right) + ${z}K = 0 \\Leftrightarrow K^2 ${Bk >= 0 ? `+ ${Bk}` : `- ${Math.abs(Bk)}`}K ${Ck >= 0 ? `+ ${Ck}` : `- ${Math.abs(Ck)}`} = 0 $$
                    Chọn nghiệm dương $K_{gh} \\approx ${K_gh}$, suy ra:
                    $$ \\omega_{gh} = \\sqrt{\\frac{${c1} + ${K_gh}}{${c3}}} \\approx ${omegaGh} \\text{ rad/s} $$
                    Vậy QĐNS cắt trục ảo tại $s = \\pm j${omegaGh}$ ứng với $K_{gh} \\approx ${K_gh}$.
                </div>
                <div class="step-box">
                    <b>d. Vẽ QĐNS & điều kiện ổn định (Bảng Routh bậc 4):</b>
                    ${rootLocusChart}
                    <div class="mt-3">
                        Lập bảng Routh cho $s^4 + ${c3}s^3 + ${c2}s^2 + (${c1} + K)s + ${z}K = 0$:
                        $$ \\begin{array}{c|ccc} s^4 & 1 & ${c2} & ${z}K \\\\ s^3 & ${c3} & ${c1} + K & 0 \\\\ s^2 & b_1 = \\dfrac{${kMaxBound} - K}{${c3}} & ${z}K & 0 \\\\ s^1 & d_1 = \\dfrac{b_1(${c1} + K) - ${c3 * z}K}{b_1} & 0 & 0 \\\\ s^0 & ${z}K & 0 & 0 \\end{array} $$
                        Điều kiện để mọi phần tử cột $1$ đều dương: <br>
                        1) $${z}K > 0 \\Rightarrow K > 0$ <br>
                        2) $b_1 > 0 \\Rightarrow K < ${kMaxBound}$ <br>
                        3) $d_1 > 0 \\Leftrightarrow (${kMaxBound} - K)(${c1} + K) - ${c3 * c3 * z}K > 0 \\Rightarrow K < K_{gh} \\approx ${K_gh}$ (luôn chặt hơn $K < ${kMaxBound}$). <br>
                        <b>Kết luận:</b> Hệ thống ổn định khi $0 < K < ${K_gh}$.
                    </div>
                </div>
            `
        };
    }
};
