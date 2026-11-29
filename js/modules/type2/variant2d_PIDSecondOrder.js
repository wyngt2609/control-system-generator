import { randomInt, round, formatSign } from '../../mathUtils.js';
import { computeSecondOrderSpecs, buildControllerBlockSVG } from './controllerHelpers.js';

export const Variant2d = {
    key: '2d',
    generate() {
        const a = randomInt(1, 3);
        const b = randomInt(a + 1, 5);
        return {
            variant: '2d',
            K: randomInt(4, 12),
            a,
            b,
            pot: randomInt(2, 10),
            txl: randomInt(1, 2),
            criterion: 2
        };
    },
    solve({ K, a, b, pot, txl, criterion, feedbackMode = 'unity', Kh = 1 }) {
        const isUnity = feedbackMode === 'unity' || Kh === 1;
        const { potDecimal, lnPot, txlFactor, zeta, wn, twoZetaWn, wnSq, sigmaD } = computeSecondOrderSpecs(pot, txl, criterion);

        // Chọn cực thực phụ alpha = 5 * zeta * wn (nhanh gấp 5 lần cặp cực quyết định)
        const alpha = round(5 * sigmaD, 3);
        const c2Des = round(twoZetaWn + alpha, 3);
        const c1Des = round(wnSq + twoZetaWn * alpha, 3);
        const c0Des = round(alpha * wnSq, 3);

        const sumP = a + b;
        const prodP = a * b;
        const kTotal = K * Kh;

        const Kd = round((c2Des - sumP) / kTotal, 3);
        const Kp = round((c1Des - prodP) / kTotal, 3);
        const Ki = round(c0Des / kTotal, 3);

        const hLabel = isUnity ? null : `H(s) = ${Kh}`;
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : `Hồi tiếp âm (H = ${Kh})`;
        const blockDiagram = buildControllerBlockSVG('Gc (PID)', `${K}`, `(s + ${a})(s + ${b})`, hLabel);

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-purple-100 text-purple-800 px-2 py-0.5 rounded mb-2">Dạng 2d • PID + bậc 2 • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                Thiết kế bộ điều khiển PID có dạng $G_C(s) = K_P + \\frac{K_I}{s} + K_D s$ để hệ thống đạt độ vọt lố $POT = ${pot}\\%$ và thời gian xác lập $t_{xl} = ${txl}s$ (tiêu chuẩn $${criterion}\\%$). Chọn cực thực phụ tại $s_3 = -5\\zeta\\omega_n$.
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Tính $\\zeta$, $\\omega_n$ và cực thực phụ $\\alpha$</b> <br>
                    - Từ $POT = ${pot}\\% = ${potDecimal}$ (với $\\ln(${potDecimal}) \\approx ${lnPot}$):
                    $$ \\zeta = \\frac{|\\ln(${potDecimal})|}{\\sqrt{\\pi^2 + \\ln^2(${potDecimal})}} = \\frac{${Math.abs(lnPot)}}{\\sqrt{\\pi^2 + (${lnPot})^2}} \\approx ${zeta} $$
                    - Từ $t_{xl} = ${txl}s$ (tiêu chuẩn $${criterion}\\%$):
                    $$ \\omega_n = \\frac{${txlFactor}}{\\zeta \\cdot t_{xl}} = \\frac{${txlFactor}}{${zeta} \\times ${txl}} \\approx ${wn} \\text{ rad/s} $$
                    - Vì hệ vòng kín có bậc $3$, ngoài cặp cực quyết định có phần thực $-\\zeta\\omega_n \\approx -${sigmaD}$, ta chọn cực thực phụ $s_3 = -\\alpha$ nằm xa gấp $5$ lần về phía trái để ít ảnh hưởng đến đáp ứng quá độ:
                    $$ \\alpha = 5\\zeta\\omega_n = 5 \\times ${sigmaD} \\approx ${alpha} $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Xây dựng đa thức mong muốn và PTĐT hệ thống</b> <br>
                    - <i>Đa thức đặc tính mong muốn (bậc 3):</i>
                    $$ (s^2 + 2\\zeta\\omega_n s + \\omega_n^2)(s + \\alpha) = (s^2 + ${twoZetaWn}s + ${wnSq})(s + ${alpha}) $$
                    $$ = s^3 + (${twoZetaWn} + ${alpha})s^2 + (${wnSq} + ${twoZetaWn}\\cdot ${alpha})s + (${alpha}\\cdot ${wnSq}) $$
                    $$ = s^3 + ${c2Des}s^2 + ${c1Des}s + ${c0Des} = 0 \\quad (1) $$
                    - <i>PTĐT hệ thống:</i> Viết $G_C(s) = \\frac{K_D s^2 + K_P s + K_I}{s}$ rồi thay vào $1 + G_C(s)G(s)${isUnity ? '' : 'H(s)'} = 0$:
                    $$ s(s + ${a})(s + ${b}) + ${kTotal}(K_D s^2 + K_P s + K_I) = 0 $$
                    $$ s^3 + (${sumP} + ${kTotal} K_D)s^2 + (${prodP} + ${kTotal} K_P)s + ${kTotal} K_I = 0 \\quad (2) $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Đồng nhất từng hệ số của $s^2, s^1, s^0$ giữa $(1)$ và $(2)$</b>
                    $$ \\begin{cases}
                    ${sumP} + ${kTotal} K_D = ${c2Des} \\\\
                    ${prodP} + ${kTotal} K_P = ${c1Des} \\\\
                    ${kTotal} K_I = ${c0Des}
                    \\end{cases}
                    \\Rightarrow
                    \\begin{cases}
                    K_D = \\dfrac{${c2Des} - ${sumP}}{${kTotal}} \\approx ${Kd} \\\\[6pt]
                    K_P = \\dfrac{${c1Des} - ${prodP}}{${kTotal}} \\approx ${Kp} \\\\[6pt]
                    K_I = \\dfrac{${c0Des}}{${kTotal}} \\approx ${Ki}
                    \\end{cases} $$
                    Vậy bộ điều khiển PID cần tìm là: $G_C(s) = ${Kp} + \\frac{${Ki}}{s} ${formatSign(Kd)}s$.
                </div>
            `
        };
    }
};
