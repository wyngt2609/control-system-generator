import { randomInt, round } from '../../mathUtils.js';
import {
    traceRootLocusBranches,
    buildFeedbackBlockSVG,
    buildGeneralRootLocusSVG
} from './rootLocusPlotter.js';

// Giải nghiệm thực duy nhất của f'(s) = 4s^3 + 3*c3*s^2 + 2*c2*s + c1 = 0 trên khoảng (lo, hi) bằng chia đôi
function bisectCubicRoot(c3, c2, c1, lo, hi) {
    const f = (s) => 4 * s * s * s + 3 * c3 * s * s + 2 * c2 * s + c1;
    let a = lo;
    let b = hi;
    let fa = f(a);
    for (let i = 0; i < 55; i++) {
        const mid = (a + b) / 2;
        const fm = f(mid);
        if (fa * fm <= 0) {
            b = mid;
        } else {
            a = mid;
            fa = fm;
        }
    }
    return (a + b) / 2;
}

export const Variant5 = {
    key: '5',
    generate() {
        const a = randomInt(1, 2);
        const b = randomInt(a + 1, 4);
        const c = randomInt(b + 1, 6);
        return { variant: '5', a, b, c };
    },
    solve({ a, b, c, feedbackMode = 'unity' }) {
        const isUnity = feedbackMode === 'unity';
        const c3 = a + b + c;
        const c2 = a * b + b * c + c * a;
        const c1 = a * b * c;
        const centroid = round(-c3 / 4, 3);
        const omegaGhSq = c1 / c3;
        const omegaGh = round(Math.sqrt(omegaGhSq), 3);
        const K_gh = round((c1 * (c2 * c3 - c1)) / (c3 * c3), 3);

        // 3 nghiệm thực của dK/ds = 0 -> 4s^3 + 3*c3*s^2 + 2*c2*s + c1 = 0
        const sigmaTn1Exact = bisectCubicRoot(c3, c2, c1, -a, 0);
        const sigmaRejectExact = bisectCubicRoot(c3, c2, c1, -b, -a);
        const sigmaTn2Exact = bisectCubicRoot(c3, c2, c1, -c, -b);
        const sigmaTn1 = round(sigmaTn1Exact, 3);
        const sigmaReject = round(sigmaRejectExact, 3);
        const sigmaTn2 = round(sigmaTn2Exact, 3);
        const evalK = (s) => -(s * (s + a) * (s + b) * (s + c));
        const criticalKs = [evalK(sigmaTn1Exact), evalK(sigmaTn2Exact)];

        const blockDiagram = isUnity
            ? buildFeedbackBlockSVG('K', `s(s+${a})(s+${b})(s+${c})`)
            : buildFeedbackBlockSVG('K', `s(s + ${a})(s + ${b})`, `s + ${c}`);
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : 'Hồi tiếp âm không đơn vị';
        const stepAIntro = isUnity
            ? `Hệ hồi tiếp âm đơn vị ($H(s) = 1$):`
            : `Với $G(s) = \\frac{K}{s(s + ${a})(s + ${b})}$ và $H(s) = \\frac{1}{s + ${c}} \\Rightarrow G_{ho}(s) = G(s)H(s)$:`;
        const routhB1 = round((c2 * c3 - c1) / c3, 3);
        const kMax = Math.max(K_gh * 25, Math.pow(c + 3, 4));
        const branches = traceRootLocusBranches([1, c3, c2, c1, 0], [1], kMax, 220, criticalKs);

        const rootLocusChart = buildGeneralRootLocusSVG({
            poles: [
                { re: 0, im: 0, label: '0' },
                { re: -a, im: 0, label: `-${a}` },
                { re: -b, im: 0, label: `-${b}` },
                { re: -c, im: 0, label: `-${c}` }
            ],
            branches,
            asymptotes: { centroid, anglesDeg: [45, 135, -135, -45] },
            imagCrossings: [omegaGh, -omegaGh],
            breakawayPoints: [
                { re: sigmaTn1, label: `σₜₙ₁=${sigmaTn1}` },
                { re: sigmaTn2, label: `σₜₙ₂=${sigmaTn2}` }
            ],
            bounds: { xMin: -(c + 2.5), xMax: Math.max(2.5, c * 0.45), yHalf: Math.max(omegaGh * 2.0, 3.5) }
        });

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-rose-100 text-rose-800 px-2 py-0.5 rounded mb-2">Dạng 5 • Bậc 4 (4 cực thực) • ${feedbackLabel}</span><br>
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
                    $$ 1 + \\frac{K}{s(s + ${a})(s + ${b})(s + ${c})} = 0 $$
                    Khai triển đa thức mẫu số:
                    $$ s(s + ${a})(s + ${b})(s + ${c}) + K = s^4 + ${c3}s^3 + ${c2}s^2 + ${c1}s + K = 0 $$
                    - Các điểm cực hệ hở ($n = 4$): $p_1 = 0,\\; p_2 = -${a},\\; p_3 = -${b},\\; p_4 = -${c}$; không có zero ($m = 0$). <br>
                    - Xét số cực bên phải từng khoảng trên trục thực (lẻ $\\to$ thuộc QĐNS): <br>
                    &nbsp;&nbsp;• $[-${a},\\; 0]$: $1$ cực (lẻ $\\to$ <b>thuộc QĐNS</b>); &nbsp; $[-${b},\\; -${a}]$: $2$ cực (chẵn $\\to$ loại). <br>
                    &nbsp;&nbsp;• $[-${c},\\; -${b}]$: $3$ cực (lẻ $\\to$ <b>thuộc QĐNS</b>); &nbsp; $(-\\infty,\\; -${c}]$: $4$ cực (chẵn $\\to$ loại).
                </div>
                <div class="step-box">
                    <b>b. Tiệm cận & điểm tách nhập của QĐNS:</b> <br>
                    - Số đường tiệm cận: $n - m = 4 - 0 = 4$. <br>
                    - Góc tiệm cận $\\alpha_l = \\frac{(2l + 1)180^\\circ}{4}$ với $l = 0, 1, 2, 3$:
                    $$ \\alpha_0 = 45^\\circ, \\quad \\alpha_1 = 135^\\circ, \\quad \\alpha_2 = 225^\\circ\\;(-135^\\circ), \\quad \\alpha_3 = 315^\\circ\\;(-45^\\circ) $$
                    - Tâm tiệm cận:
                    $$ \\sigma_A = \\frac{0 + (-${a}) + (-${b}) + (-${c})}{4} = -\\frac{${c3}}{4} = ${centroid} $$
                    - <i>Điểm tách nhập trên trục thực:</i> Từ PTĐT rút $K(s) = -(s^4 + ${c3}s^3 + ${c2}s^2 + ${c1}s)$, giải $\\frac{dK}{ds} = 0$:
                    $$ 4s^3 + ${3 * c3}s^2 + ${2 * c2}s + ${c1} = 0 $$
                    Giải phương trình bậc 3 thu được $3$ nghiệm thực:
                    $$ \\begin{cases} s_1 \\approx ${sigmaTn1} \\in (-${a},\\; 0) & (\\text{nhận } \\Rightarrow \\sigma_{tn1} \\approx ${sigmaTn1}) \\\\ s_2 \\approx ${sigmaReject} \\in (-${b},\\; -${a}) \\notin \\text{QĐNS} & (\\text{loại}) \\\\ s_3 \\approx ${sigmaTn2} \\in (-${c},\\; -${b}) & (\\text{nhận } \\Rightarrow \\sigma_{tn2} \\approx ${sigmaTn2}) \\end{cases} $$
                    Vậy hệ có <b>2 điểm tách</b> tại $\\sigma_{tn1} \\approx ${sigmaTn1}$ và $\\sigma_{tn2} \\approx ${sigmaTn2}$.
                </div>
                <div class="step-box">
                    <b>c. Giao điểm với trục ảo:</b> <br>
                    Thay $s = j\\omega$ (với $j^2 = -1,\\; j^3 = -j,\\; j^4 = 1$) vào PTĐT bậc 4:
                    $$ (j\\omega)^4 + ${c3}(j\\omega)^3 + ${c2}(j\\omega)^2 + ${c1}(j\\omega) + K = 0 $$
                    $$ (\\omega^4 - ${c2}\\omega^2 + K) + j\\omega(${c1} - ${c3}\\omega^2) = 0 $$
                    - Phần ảo $= 0$ (với $\\omega \\ne 0$):
                    $$ ${c1} - ${c3}\\omega_{gh}^2 = 0 \\Rightarrow \\omega_{gh}^2 = \\frac{${c1}}{${c3}} \\approx ${round(omegaGhSq, 3)} \\Rightarrow \\omega_{gh} \\approx ${omegaGh} \\text{ rad/s} $$
                    - Thay vào phần thực $= 0$:
                    $$ K_{gh} = ${c2}\\omega_{gh}^2 - \\omega_{gh}^4 = \\frac{${c1}(${c2}\\cdot${c3} - ${c1})}{${c3}^2} \\approx ${K_gh} $$
                    Vậy QĐNS cắt trục ảo tại $s = \\pm j${omegaGh}$ ứng với $K_{gh} \\approx ${K_gh}$.
                </div>
                <div class="step-box">
                    <b>d. Vẽ QĐNS & điều kiện ổn định (Bảng Routh bậc 4):</b>
                    ${rootLocusChart}
                    <div class="mt-3">
                        Lập bảng Routh cho $s^4 + ${c3}s^3 + ${c2}s^2 + ${c1}s + K = 0$:
                        $$ \\begin{array}{c|ccc} s^4 & 1 & ${c2} & K \\\\ s^3 & ${c3} & ${c1} & 0 \\\\ s^2 & b_1 = \\dfrac{${c3}\\cdot${c2} - ${c1}}{${c3}} \\approx ${routhB1} & K & 0 \\\\ s^1 & d_1 = \\dfrac{b_1\\cdot ${c1} - ${c3}K}{b_1} & 0 & 0 \\\\ s^0 & K & 0 & 0 \\end{array} $$
                        Để mọi phần tử cột 1 đều dương ($b_1 > 0$ đã thỏa mãn):
                        $$ \\begin{cases} d_1 > 0 \\Rightarrow K < \\dfrac{b_1 \\cdot ${c1}}{${c3}} \\approx ${K_gh} \\\\[6pt] K > 0 \\end{cases} \\Rightarrow 0 < K < ${K_gh} $$
                    </div>
                </div>
            `
        };
    }
};
