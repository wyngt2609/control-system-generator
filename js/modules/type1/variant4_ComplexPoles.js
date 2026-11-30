import { randomInt, round } from '../../mathUtils.js';
import {
    traceRootLocusBranches,
    buildFeedbackBlockSVG,
    buildGeneralRootLocusSVG
} from './rootLocusPlotter.js';

export const Variant4 = {
    key: '4',
    generate() {
        return { variant: '4', alpha: randomInt(1, 4), beta: randomInt(1, 4) };
    },
    solve({ alpha, beta, feedbackMode = 'unity' }) {
        const isUnity = feedbackMode === 'unity';
        const pCoeff = 2 * alpha;
        const qCoeff = alpha * alpha + beta * beta;
        const centroid = round(-pCoeff / 3, 3);
        const phi1 = round(180 - (Math.atan2(beta, alpha) * 180) / Math.PI, 2);
        const thetaXp = round((Math.atan2(beta, alpha) * 180) / Math.PI - 90, 2);
        const omegaGh = round(Math.sqrt(qCoeff), 3);
        const K_gh = pCoeff * qCoeff;

        // Kiểm tra điểm nhập/tách trên trục thực âm: dK/ds = 0 <=> 3s^2 + 4*alpha*s + qCoeff = 0
        const discBreak = alpha * alpha - 3 * beta * beta;
        const hasBreak = discBreak > 0;
        const sigmaTachExact = hasBreak ? (-pCoeff + Math.sqrt(discBreak)) / 3 : null;
        const sigmaNhapExact = hasBreak ? (-pCoeff - Math.sqrt(discBreak)) / 3 : null;
        const sigmaTach = hasBreak ? round(sigmaTachExact, 3) : null;
        const sigmaNhap = hasBreak ? round(sigmaNhapExact, 3) : null;

        const criticalKs = hasBreak
            ? [
                -(sigmaNhapExact ** 3 + pCoeff * sigmaNhapExact ** 2 + qCoeff * sigmaNhapExact),
                -(sigmaTachExact ** 3 + pCoeff * sigmaTachExact ** 2 + qCoeff * sigmaTachExact)
            ]
            : [];

        const blockDiagram = isUnity
            ? buildFeedbackBlockSVG('K', `s(s² + ${pCoeff}s + ${qCoeff})`)
            : buildFeedbackBlockSVG('K', `s² + ${pCoeff}s + ${qCoeff}`, 's');
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : 'Hồi tiếp âm không đơn vị';
        const stepAIntro = isUnity
            ? `Hệ hồi tiếp âm đơn vị ($H(s) = 1$):`
            : `Với $G(s) = \\frac{K}{s^2 + ${pCoeff}s + ${qCoeff}}$ và $H(s) = \\frac{1}{s} \\Rightarrow G_{ho}(s) = G(s)H(s)$:`;
        const branches = traceRootLocusBranches([1, pCoeff, qCoeff, 0], [1], K_gh * 10, 280, criticalKs);

        const rootLocusChart = buildGeneralRootLocusSVG({
            poles: [
                { re: 0, im: 0, label: '0' },
                { re: -alpha, im: beta, label: `-${alpha}+j${beta}` },
                { re: -alpha, im: -beta, label: `-${alpha}-j${beta}` }
            ],
            branches,
            asymptotes: { centroid, anglesDeg: [60, 180, -60] },
            imagCrossings: [omegaGh, -omegaGh],
            breakawayPoints: hasBreak
                ? [
                    { re: sigmaTach, label: `σₜ=${sigmaTach}` },
                    { re: sigmaNhap, label: `σₙ=${sigmaNhap}` }
                ]
                : [],
            bounds: { xMin: -(alpha + 4.5), xMax: Math.max(3, alpha * 0.9), yHalf: Math.max(omegaGh * 1.45, beta + 2.5) }
        });

        const breakNote = hasBreak
            ? `
                - <i>Điểm nhập – tách trên trục thực âm:</i> Giải $\\frac{dK}{ds} = 0 \\Leftrightarrow 3s^2 + ${2 * pCoeff}s + ${qCoeff} = 0$ có $\\Delta' = ${alpha}^2 - 3\\cdot${beta}^2 = ${discBreak} > 0$:
                $$ s_{1,2} = \\frac{-${pCoeff} \\pm \\sqrt{${discBreak}}}{3} \\Rightarrow \\sigma_{\\text{nhập}} \\approx ${sigmaNhap}, \\quad \\sigma_{\\text{tách}} \\approx ${sigmaTach} $$
                (Hai nhánh từ cặp cực phức sẽ nhập vào trục thực tại $\\sigma_{\\text{nhập}}$, sau đó tách ra khỏi trục thực tại $\\sigma_{\\text{tách}}$ để bám tiệm cận $\\pm 60^\\circ$.)
            `
            : `
                - <i>Kiểm tra điểm tách nhập:</i> Giải $\\frac{dK}{ds} = 0 \\Leftrightarrow 3s^2 + ${2 * pCoeff}s + ${qCoeff} = 0$ có $\\Delta' = ${alpha}^2 - 3\\cdot${beta}^2 = ${discBreak} \\le 0$ nên <b>không có điểm nhập–tách</b> trên trục thực (hai nhánh phức uốn mượt trực tiếp sang tiệm cận $\\pm 60^\\circ$).
            `;

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-purple-100 text-purple-800 px-2 py-0.5 rounded mb-2">Dạng 4 • Cặp cực phức (θₓₚ) • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                a. Xác định phương trình đặc tính và các điểm cực của hệ hở. <br>
                b. Tính góc tiệm cận, tâm tiệm cận và <b>góc xuất phát</b> từ cực phức. <br>
                c. Tính giao điểm của QĐNS với trục ảo. <br>
                d. Vẽ QĐNS của hệ thống, hệ trên ổn định với $K$ bằng bao nhiêu?
            `,
            solution: `
                <div class="step-box">
                    <b>a. Phương trình đặc tính & cực hệ hở:</b> <br>
                    ${stepAIntro}
                    Phương trình đặc tính $1 + G_{ho}(s) = 0$:
                    $$ 1 + \\frac{K}{s(s^2 + ${pCoeff}s + ${qCoeff})} = 0 \\Leftrightarrow s^3 + ${pCoeff}s^2 + ${qCoeff}s + K = 0 $$
                    - Giải mẫu số $s(s^2 + ${pCoeff}s + ${qCoeff}) = 0$: <br>
                    &nbsp;&nbsp;• Cực thực: $p_1 = 0$. <br>
                    &nbsp;&nbsp;• Với $s^2 + ${pCoeff}s + ${qCoeff} = 0$, ta có $\\Delta' = ${alpha}^2 - ${qCoeff} = -${beta * beta} < 0 \\Rightarrow p_{2,3} = -${alpha} \\pm j${beta}$. <br>
                    - Vậy hệ có $n = 3$ cực ($p_1 = 0,\\; p_{2,3} = -${alpha} \\pm j${beta}$) và $m = 0$ zero. <br>
                    - Trên trục thực chỉ có $1$ cực thực tại $0$, nên toàn bộ nửa trục thực âm $(-\\infty,\\; 0]$ thuộc QĐNS.
                </div>
                <div class="step-box">
                    <b>b. Tiệm cận & góc xuất phát từ cực phức $p_2 = -${alpha} + j${beta}$:</b> <br>
                    - Số tiệm cận: $n - m = 3 \\Rightarrow \\alpha_l = \\frac{(2l+1)180^\\circ}{3} \\Rightarrow 60^\\circ,\\; 180^\\circ,\\; -60^\\circ$. <br>
                    - Tâm tiệm cận (phần ảo của cặp cực phức triệt tiêu nhau khi cộng):
                    $$ \\sigma_A = \\frac{0 + (-${alpha} + j${beta}) + (-${alpha} - j${beta})}{3} = -\\frac{${pCoeff}}{3} \\approx ${centroid} $$
                    - <i>Tính góc xuất phát $\\theta_{xp}$ tại cực phức $p_2 = -${alpha} + j${beta}$:</i> <br>
                    Công thức điều kiện pha: $\\theta_{xp} = 180^\\circ + \\sum \\angle(p_2 - z_j) - \\sum_{k \\ne 2} \\angle(p_2 - p_k)$. <br>
                    &nbsp;&nbsp;• Vectơ từ $p_1 = 0$ đến $p_2 = -${alpha} + j${beta}$ nằm ở góc phần tư II:
                    $$ \\phi_1 = \\angle(p_2 - p_1) = 180^\\circ - \\arctan\\left(\\frac{${beta}}{${alpha}}\\right) \\approx ${phi1}^\\circ $$
                    &nbsp;&nbsp;• Vectơ từ $p_3 = -${alpha} - j${beta}$ đến $p_2 = -${alpha} + j${beta}$ hướng thẳng đứng lên trên ($+j${2 * beta}$):
                    $$ \\phi_2 = \\angle(p_2 - p_3) = 90^\\circ $$
                    Thay vào công thức góc xuất phát (không có zero):
                    $$ \\theta_{xp} = 180^\\circ - (\\phi_1 + \\phi_2) = 180^\\circ - (${phi1}^\\circ + 90^\\circ) \\approx ${thetaXp}^\\circ $$
                    (Do tính đối xứng qua trục thực, góc xuất phát tại cực $p_3 = -${alpha} - j${beta}$ là $\\theta_{xp,3} \\approx ${round(-thetaXp, 2)}^\\circ$.) <br>
                    ${breakNote}
                </div>
                <div class="step-box">
                    <b>c. Giao điểm với trục ảo:</b> <br>
                    Thay $s = j\\omega$ vào PTĐT $s^3 + ${pCoeff}s^2 + ${qCoeff}s + K = 0$:
                    $$ (K - ${pCoeff}\\omega^2) + j\\omega(${qCoeff} - \\omega^2) = 0 $$
                    - Phần ảo $= 0$ (với $\\omega \\ne 0$): $\\omega_{gh}^2 = ${qCoeff} \\Rightarrow \\omega_{gh} = \\sqrt{${qCoeff}} \\approx ${omegaGh}$ rad/s. <br>
                    - Phần thực $= 0$: $K_{gh} = ${pCoeff}\\omega_{gh}^2 = ${pCoeff} \\times ${qCoeff} = ${K_gh}$. <br>
                    Vậy QĐNS cắt trục ảo tại $s = \\pm j${omegaGh}$ khi $K_{gh} = ${K_gh}$.
                </div>
                <div class="step-box">
                    <b>d. Vẽ QĐNS & điều kiện ổn định (Tiêu chuẩn Routh):</b>
                    ${rootLocusChart}
                    <div class="mt-3">
                        Lập bảng Routh cho PTĐT $s^3 + ${pCoeff}s^2 + ${qCoeff}s + K = 0$:
                        $$ \\begin{array}{c|cc} s^3 & 1 & ${qCoeff} \\\\ s^2 & ${pCoeff} & K \\\\ s^1 & \\dfrac{${K_gh} - K}{${pCoeff}} & 0 \\\\ s^0 & K & 0 \\end{array} $$
                        Cột 1 dương khi $K > 0$ và $${K_gh} - K > 0 \\Rightarrow$ <b>hệ ổn định khi $0 < K < ${K_gh}$</b>.
                    </div>
                </div>
            `
        };
    }
};
