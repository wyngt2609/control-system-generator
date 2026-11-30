import { randomInt, round } from '../../mathUtils.js';
import {
    traceRootLocusBranches,
    buildFeedbackBlockSVG,
    buildGeneralRootLocusSVG
} from './rootLocusPlotter.js';

export const Variant2 = {
    key: '2',
    generate() {
        const b = randomInt(1, 3);
        const c = randomInt(b + 1, 7);
        return { variant: '2', b, c };
    },
    solve({ b, c, feedbackMode = 'unity' }) {
        const isUnity = feedbackMode === 'unity';
        const sumP = b + c;
        const prodP = b * c;
        const centroid = round(-sumP / 3, 3);
        const deltaP = sumP * sumP - 3 * prodP;
        const sigmaTnExact = (-sumP + Math.sqrt(deltaP)) / 3;
        const sigmaTn = round(sigmaTnExact, 3);
        const sigmaReject = round((-sumP - Math.sqrt(deltaP)) / 3, 3);
        const kTn = -(sigmaTnExact * (sigmaTnExact + b) * (sigmaTnExact + c));
        const omegaGh = round(Math.sqrt(prodP), 3);
        const K_gh = sumP * prodP;

        const blockDiagram = isUnity
            ? buildFeedbackBlockSVG('K', `s(s + ${b})(s + ${c})`)
            : buildFeedbackBlockSVG('K', `s(s + ${b})`, `s + ${c}`);
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : 'Hồi tiếp âm không đơn vị';
        const stepAIntro = isUnity
            ? `Hệ hồi tiếp âm đơn vị ($H(s) = 1$):`
            : `Với $G(s) = \\frac{K}{s(s + ${b})}$ và $H(s) = \\frac{1}{s + ${c}} \\Rightarrow G_{ho}(s) = G(s)H(s) = \\frac{K}{s(s + ${b})(s + ${c})}$:`;
        const branches = traceRootLocusBranches([1, sumP, prodP, 0], [1], K_gh * 10, 220, [kTn]);

        const rootLocusChart = buildGeneralRootLocusSVG({
            poles: [
                { re: 0, im: 0, label: '0' },
                { re: -b, im: 0, label: `-${b}` },
                { re: -c, im: 0, label: `-${c}` }
            ],
            branches,
            asymptotes: { centroid, anglesDeg: [60, 180, -60] },
            imagCrossings: [omegaGh, -omegaGh],
            breakawayPoints: [
                { re: sigmaTn, label: `σₜₙ=${sigmaTn}`, offsetY: 30 }
            ],
            bounds: { xMin: -(c + 2.5), xMax: Math.max(2.5, c * 0.45), yHalf: Math.max(omegaGh * 1.45, 3) }
        });

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded mb-2">Dạng 2 • 3 cực thực, 0 zero • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                a. Xác định phương trình đặc tính và các nhánh trên trục thực. <br>
                b. Tính góc tiệm cận, tâm tiệm cận và điểm tách nhập. <br>
                c. Tính giao điểm của QĐNS với trục ảo. <br>
                d. Vẽ QĐNS của hệ thống, hệ trên ổn định với $K$ bằng bao nhiêu?
            `,
            solution: `
                <div class="step-box">
                    <b>a. Phương trình đặc tính & nhánh trên trục thực:</b> <br>
                    ${stepAIntro}
                    Phương trình đặc tính $1 + G_{ho}(s) = 0$:
                    $$ 1 + \\frac{K}{s(s + ${b})(s + ${c})} = 0 \\Leftrightarrow s(s^2 + ${sumP}s + ${prodP}) + K = 0 $$
                    $$ s^3 + ${sumP}s^2 + ${prodP}s + K = 0 $$
                    - Các điểm cực hệ hở ($n = 3$): $p_1 = 0,\\; p_2 = -${b},\\; p_3 = -${c}$; không có zero ($m = 0$). <br>
                    - Xét từng khoảng trên trục thực (đoạn thuộc QĐNS có số cực bên phải là số lẻ): <br>
                    &nbsp;&nbsp;• $(0,\\; +\\infty)$: $0$ cực (chẵn $\\to$ loại); &nbsp; $[-${b},\\; 0]$: $1$ cực (lẻ $\\to$ <b>thuộc QĐNS</b>). <br>
                    &nbsp;&nbsp;• $[-${c},\\; -${b}]$: $2$ cực (chẵn $\\to$ loại); &nbsp; $(-\\infty,\\; -${c}]$: $3$ cực (lẻ $\\to$ <b>thuộc QĐNS</b>).
                </div>
                <div class="step-box">
                    <b>b. Tiệm cận & điểm tách nhập:</b> <br>
                    - Số đường tiệm cận: $n - m = 3 - 0 = 3$. <br>
                    - Góc tiệm cận $\\alpha_l = \\frac{(2l + 1)180^\\circ}{3}$ với $l = 0, 1, 2$:
                    $$ \\alpha_0 = 60^\\circ, \\qquad \\alpha_1 = 180^\\circ, \\qquad \\alpha_2 = 300^\\circ \\; (-60^\\circ) $$
                    - Tâm tiệm cận (giao điểm của 3 đường tiệm cận trên trục thực):
                    $$ \\sigma_A = \\frac{\\sum p_i - \\sum z_j}{n - m} = \\frac{0 + (-${b}) + (-${c})}{3} = -\\frac{${sumP}}{3} \\approx ${centroid} $$
                    - <i>Điểm tách nhập:</i> Từ PTĐT rút $K = -(s^3 + ${sumP}s^2 + ${prodP}s)$, giải $\\frac{dK}{ds} = 0$:
                    $$ 3s^2 + ${2 * sumP}s + ${prodP} = 0 $$
                    Tính $\\Delta' = ${sumP}^2 - 3 \\cdot ${prodP} = ${deltaP}$:
                    $$ s_{1,2} = \\frac{-${sumP} \\pm \\sqrt{${deltaP}}}{3} \\Rightarrow \\begin{cases} s_1 \\approx ${sigmaTn} \\in (-${b},\\; 0) & (\\text{nhận}) \\\\ s_2 \\approx ${sigmaReject} \\in (-${c},\\; -${b}) \\notin \\text{QĐNS} & (\\text{loại}) \\end{cases} $$
                    Vậy điểm tách nhập là $\\sigma_{tn} \\approx ${sigmaTn}$ (2 nhánh từ $0$ và $-${b}$ gặp nhau tại đây rồi tách thành 2 nhánh phức đối xứng).
                </div>
                <div class="step-box">
                    <b>c. Giao điểm với trục ảo:</b> <br>
                    Thay $s = j\\omega$ (với $j^2 = -1,\\; j^3 = -j$) vào PTĐT $s^3 + ${sumP}s^2 + ${prodP}s + K = 0$:
                    $$ (j\\omega)^3 + ${sumP}(j\\omega)^2 + ${prodP}(j\\omega) + K = 0 $$
                    $$ (K - ${sumP}\\omega^2) + j\\omega(${prodP} - \\omega^2) = 0 $$
                    Cân bằng phần thực và phần ảo bằng $0$:
                    $$ \\begin{cases} K - ${sumP}\\omega^2 = 0 & (1) \\\\ \\omega(${prodP} - \\omega^2) = 0 & (2) \\end{cases} $$
                    - Với $\\omega = 0 \\Rightarrow K = 0$ (chính là điểm cực hở tại gốc tọa độ). <br>
                    - Với $\\omega \\ne 0$: từ $(2) \\Rightarrow \\omega_{gh}^2 = ${prodP} \\Rightarrow \\omega_{gh} = \\sqrt{${prodP}} \\approx ${omegaGh}$ rad/s. <br>
                    - Thay vào $(1) \\Rightarrow K_{gh} = ${sumP} \\times ${prodP} = ${K_gh}$. <br>
                    Vậy QĐNS cắt trục ảo tại $s = \\pm j${omegaGh}$ ứng với hệ số khuếch đại giới hạn $K_{gh} = ${K_gh}$.
                </div>
                <div class="step-box">
                    <b>d. Vẽ QĐNS & điều kiện ổn định (Tiêu chuẩn Routh):</b>
                    ${rootLocusChart}
                    <div class="mt-3">
                        Lập bảng Routh cho PTĐT $s^3 + ${sumP}s^2 + ${prodP}s + K = 0$:
                        $$ \\begin{array}{c|cc} s^3 & 1 & ${prodP} \\\\ s^2 & ${sumP} & K \\\\ s^1 & \\dfrac{${K_gh} - K}{${sumP}} & 0 \\\\ s^0 & K & 0 \\end{array} $$
                        Để hệ ổn định, mọi phần tử cột 1 bảng Routh phải lớn hơn $0$:
                        $$ \\begin{cases} \\dfrac{${K_gh} - K}{${sumP}} > 0 \\Rightarrow K < ${K_gh} \\\\[6pt] K > 0 \\end{cases} \\Rightarrow 0 < K < ${K_gh} $$
                    </div>
                </div>
            `
        };
    }
};
