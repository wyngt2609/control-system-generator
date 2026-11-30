import { randomInt, round } from '../../mathUtils.js';
import {
    solvePolyRoots,
    traceRootLocusBranches,
    buildFeedbackBlockSVG,
    buildGeneralRootLocusSVG
} from './rootLocusPlotter.js';

function normalizeAngleDeg(deg) {
    let a = ((deg + 180) % 360 + 360) % 360 - 180;
    return a === -180 ? 180 : a;
}

function formatVectorAngleLatex(dx, dy) {
    if (dx > 0) return `\\arctan\\left(\\frac{${dy}}{${dx}}\\right)`;
    if (dx === 0) return `90^\\circ`;
    return `180^\\circ - \\arctan\\left(\\frac{${dy}}{${Math.abs(dx)}}\\right)`;
}

export const Variant7 = {
    key: '7',
    generate() {
        const a = randomInt(2, 5);
        let z = randomInt(1, 6);
        while (z === a) z = randomInt(1, 6);
        const alpha = randomInt(2, 5);
        const beta = randomInt(1, 4);
        return { variant: '7', a, z, alpha, beta };
    },
    solve({ a, z, alpha, beta, feedbackMode = 'unity' }) {
        const isUnity = feedbackMode === 'unity';
        const pq = 2 * alpha;
        const q = alpha * alpha + beta * beta;

        const c3 = a + pq;
        const c2 = a * pq + q;
        const c1 = a * q;

        const centroid = round((z - c3) / 3, 3);

        // Góc từ các cực và zero tới p3 = -alpha + j*beta
        const toDeg = (rad) => (rad * 180) / Math.PI;
        const psiZ = round(toDeg(Math.atan2(beta, z - alpha)), 2);
        const phi1 = round(toDeg(Math.atan2(beta, -alpha)), 2);
        const phi2 = round(toDeg(Math.atan2(beta, a - alpha)), 2);
        const phi4 = 90;
        const thetaXp = round(normalizeAngleDeg(180 + psiZ - (phi1 + phi2 + phi4)), 2);

        // Giao điểm trục ảo & K_gh
        const Bk = 2 * c1 - c3 * c2 + c3 * c3 * z;
        const Ck = c1 * (c1 - c3 * c2);
        const K_ghExact = (-Bk + Math.sqrt(Bk * Bk - 4 * Ck)) / 2;
        const omegaGhExact = Math.sqrt((c1 + K_ghExact) / c3);

        const K_gh = round(K_ghExact, 3);
        const omegaGh = round(omegaGhExact, 3);
        const kMaxBound = c3 * c2 - c1;

        // Điểm tách/nhập trên trục thực (nếu có) từ dK/ds = 0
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
            .filter((s) => -(s * (s + a) * (s * s + pq * s + q)) / (s + z) > 1e-6)
            .sort((x, y) => y - x);

        const criticalKs = breakRootsReal.map(
            (s) => -(s * (s + a) * (s * s + pq * s + q)) / (s + z)
        );
        const breakPoints = breakRootsReal.map((s, idx) => ({
            re: round(s, 3),
            label: `σₜₙ${idx + 1}=${round(s, 3)}`,
            offsetY: idx % 2 === 0 ? 30 : -12
        }));

        const blockDiagram = isUnity
            ? buildFeedbackBlockSVG(`K(s + ${z})`, `s(s+${a})(s²+${pq}s+${q})`)
            : buildFeedbackBlockSVG(`K(s + ${z})`, `s(s² + ${pq}s + ${q})`, `s + ${a}`);
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : 'Hồi tiếp âm không đơn vị';
        const stepAIntro = isUnity
            ? `Hệ hồi tiếp âm đơn vị ($H(s) = 1$):`
            : `Với $G(s) = \\frac{K(s + ${z})}{s(s^2 + ${pq}s + ${q})}$ và $H(s) = \\frac{1}{s + ${a}} \\Rightarrow G_{ho}(s) = G(s)H(s)$:`;

        const kMax = Math.max(K_gh * 14, Math.pow(Math.max(a, alpha) + 3, 3));
        const branches = traceRootLocusBranches([1, c3, c2, c1, 0], [1, z], kMax, 320, criticalKs);

        const maxLeft = Math.max(a, z, alpha + 2) + 2.5;
        const maxRight = Math.max(3, centroid + 3, 2.5);
        const rootLocusChart = buildGeneralRootLocusSVG({
            poles: [
                { re: 0, im: 0, label: '0' },
                { re: -a, im: 0, label: `-${a}` },
                { re: -alpha, im: beta, label: `-${alpha}+j${beta}` },
                { re: -alpha, im: -beta, label: `-${alpha}-j${beta}` }
            ],
            zeros: [{ re: -z, im: 0, label: `-${z}` }],
            branches,
            asymptotes: { centroid, anglesDeg: [60, 180, -60] },
            imagCrossings: [omegaGh, -omegaGh],
            breakawayPoints: breakPoints,
            bounds: { xMin: -maxLeft, xMax: maxRight, yHalf: Math.max(omegaGh * 1.5, beta + 2.5, 4) }
        });

        const realPts = [
            { val: 0, text: '0' },
            { val: -a, text: `-${a}` },
            { val: -z, text: `-${z}` }
        ].sort((p1, p2) => p2.val - p1.val);

        const realSegments = `[${realPts[1].text},\\; ${realPts[0].text}] \\quad \\text{và} \\quad (-\\infty,\\; ${realPts[2].text}]`;

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-fuchsia-100 text-fuchsia-800 px-2 py-0.5 rounded mb-2">Dạng 7 • Bậc 4 (2 cực thực, 2 cực phức, 1 zero) • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                a. Xác định phương trình đặc tính và các nhánh trên trục thực. <br>
                b. Tính góc tiệm cận, tâm tiệm cận và <b>góc xuất phát</b> từ cực phức. <br>
                c. Tính giao điểm của QĐNS với trục ảo. <br>
                d. Vẽ QĐNS của hệ thống, hệ trên ổn định với $K$ bằng bao nhiêu?
            `,
            solution: `
                <div class="step-box">
                    <b>a. Phương trình đặc tính & nhánh trên trục thực:</b> <br>
                    ${stepAIntro}
                    Phương trình đặc tính $1 + G_{ho}(s) = 0$:
                    $$ 1 + \\frac{K(s + ${z})}{s(s + ${a})(s^2 + ${pq}s + ${q})} = 0 $$
                    Khai triển mẫu số $(s^2 + ${a}s)(s^2 + ${pq}s + ${q}) + K(s + ${z}) = 0$:
                    $$ s^4 + ${c3}s^3 + ${c2}s^2 + (${c1} + K)s + ${z}K = 0 $$
                    - Các điểm cực hệ hở ($n = 4$): $p_1 = 0,\\; p_2 = -${a}$ và cặp cực phức $p_{3,4} = -${alpha} \\pm j${beta}$. <br>
                    - Điểm zero hệ hở ($m = 1$): $z_1 = -${z}$. <br>
                    - Các nhánh trên trục thực (số cực thực + zero bên phải lẻ):
                    $$ ${realSegments} $$
                </div>
                <div class="step-box">
                    <b>b. Tiệm cận & góc xuất phát từ cực phức $p_3 = -${alpha} + j${beta}$:</b> <br>
                    - Số đường tiệm cận: $n - m = 4 - 1 = 3 \\Rightarrow \\alpha_l = 60^\\circ,\\; 180^\\circ,\\; -60^\\circ$. <br>
                    - Tâm tiệm cận:
                    $$ \\sigma_A = \\frac{(0 - ${a} - ${alpha} - ${alpha}) - (-${z})}{3} = \\frac{${z - c3}}{3} \\approx ${centroid} $$
                    - <i>Tính góc xuất phát $\\theta_{xp}$ tại $p_3 = -${alpha} + j${beta}$:</i> <br>
                    Áp dụng điều kiện pha $\\theta_{xp} = 180^\\circ + \\angle(p_3 - z_1) - \\big[\\angle(p_3 - p_1) + \\angle(p_3 - p_2) + \\angle(p_3 - p_4)\\big]$: <br>
                    &nbsp;&nbsp;• Góc từ zero $z_1 = -${z}$: $\\psi_z = ${formatVectorAngleLatex(z - alpha, beta)} \\approx ${psiZ}^\\circ$ <br>
                    &nbsp;&nbsp;• Góc từ cực $p_1 = 0$: $\\phi_1 = ${formatVectorAngleLatex(-alpha, beta)} \\approx ${phi1}^\\circ$ <br>
                    &nbsp;&nbsp;• Góc từ cực $p_2 = -${a}$: $\\phi_2 = ${formatVectorAngleLatex(a - alpha, beta)} \\approx ${phi2}^\\circ$ <br>
                    &nbsp;&nbsp;• Góc từ cực $p_4 = -${alpha} - j${beta}$: $\\phi_4 = 90^\\circ$ <br>
                    Suy ra:
                    $$ \\theta_{xp} = 180^\\circ + ${psiZ}^\\circ - (${phi1}^\\circ + ${phi2}^\\circ + 90^\\circ) \\approx ${thetaXp}^\\circ $$
                    (Đối xứng tại $p_4 = -${alpha} - j${beta}$: $\\theta_{xp,4} \\approx ${round(-thetaXp, 2)}^\\circ$.)
                </div>
                <div class="step-box">
                    <b>c. Giao điểm với trục ảo:</b> <br>
                    Thay $s = j\\omega$ vào PTĐT $s^4 + ${c3}s^3 + ${c2}s^2 + (${c1} + K)s + ${z}K = 0$:
                    $$ (\\omega^4 - ${c2}\\omega^2 + ${z}K) + j\\omega\\big((${c1} + K) - ${c3}\\omega^2\\big) = 0 $$
                    - Từ phần ảo $= 0$ ($\\omega \\ne 0$): $\\omega^2 = \\frac{${c1} + K}{${c3}}$. <br>
                    - Thế vào phần thực $= 0$:
                    $$ \\left(\\frac{${c1} + K}{${c3}}\\right)^2 - ${c2}\\left(\\frac{${c1} + K}{${c3}}\\right) + ${z}K = 0 \\Leftrightarrow K^2 ${Bk >= 0 ? `+ ${Bk}` : `- ${Math.abs(Bk)}`}K ${Ck >= 0 ? `+ ${Ck}` : `- ${Math.abs(Ck)}`} = 0 $$
                    Chọn nghiệm dương $K_{gh} \\approx ${K_gh}$, suy ra:
                    $$ \\omega_{gh} = \\sqrt{\\frac{${c1} + ${K_gh}}{${c3}}} \\approx ${omegaGh} \\text{ rad/s} $$
                    Vậy QĐNS cắt trục ảo tại $s = \\pm j${omegaGh}$ khi $K_{gh} \\approx ${K_gh}$.
                </div>
                <div class="step-box">
                    <b>d. Vẽ QĐNS & điều kiện ổn định (Bảng Routh bậc 4):</b>
                    ${rootLocusChart}
                    <div class="mt-3">
                        Lập bảng Routh cho $s^4 + ${c3}s^3 + ${c2}s^2 + (${c1} + K)s + ${z}K = 0$:
                        $$ \\begin{array}{c|ccc} s^4 & 1 & ${c2} & ${z}K \\\\ s^3 & ${c3} & ${c1} + K & 0 \\\\ s^2 & b_1 = \\dfrac{${kMaxBound} - K}{${c3}} & ${z}K & 0 \\\\ s^1 & d_1 = \\dfrac{b_1(${c1} + K) - ${c3 * z}K}{b_1} & 0 & 0 \\\\ s^0 & ${z}K & 0 & 0 \\end{array} $$
                        Điều kiện mọi phần tử cột $1$ dương: <br>
                        1) $${z}K > 0 \\Rightarrow K > 0$ <br>
                        2) $b_1 > 0 \\Rightarrow K < ${kMaxBound}$ <br>
                        3) $d_1 > 0 \\Rightarrow K < K_{gh} \\approx ${K_gh}$ (chặt hơn $K < ${kMaxBound}$). <br>
                        <b>Kết luận:</b> Hệ thống ổn định khi $0 < K < ${K_gh}$.
                    </div>
                </div>
            `
        };
    }
};
