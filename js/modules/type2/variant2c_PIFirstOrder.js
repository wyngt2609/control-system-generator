import { randomInt, round } from '../../mathUtils.js';
import { computeSecondOrderSpecs, buildControllerBlockSVG } from './controllerHelpers.js';

export const Variant2c = {
    key: '2c',
    generate() {
        const criterion = [2, 5][randomInt(0, 1)];
        const txl = randomInt(1, 2);
        const twoZetaWnExact = (criterion === 5 ? 6 : 8) / txl;
        const maxP = Math.max(1, Math.min(5, Math.floor(twoZetaWnExact) - 1));
        return {
            variant: '2c',
            K: randomInt(4, 15),
            p: randomInt(1, maxP),
            pot: randomInt(2, 10),
            txl,
            criterion
        };
    },
    solve({ K, p, pot, txl, criterion, feedbackMode = 'unity', Kh = 1 }) {
        const isUnity = feedbackMode === 'unity' || Kh === 1;
        const { potDecimal, lnPot, txlFactor, zeta, wn, twoZetaWn, wnSq } = computeSecondOrderSpecs(pot, txl, criterion);
        const kTotal = K * Kh;
        const Kp = round((twoZetaWn - p) / kTotal, 3);
        const Ki = round(wnSq / kTotal, 3);

        const hLabel = isUnity ? null : `H(s) = ${Kh}`;
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : `Hồi tiếp âm (H = ${Kh})`;
        const blockDiagram = buildControllerBlockSVG('Gc (PI)', `${K}`, `s + ${p}`, hLabel);

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded mb-2">Dạng 2c • PI + quán tính bậc 1 • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                Thiết kế bộ điều khiển PI có dạng $G_C(s) = K_P + \\frac{K_I}{s}$ để hệ thống có độ vọt lố $POT = ${pot}\\%$ và thời gian xác lập $t_{xl} = ${txl}s$ (tiêu chuẩn $${criterion}\\%$).
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Tính cặp thông số $\\zeta$ và $\\omega_n$</b> <br>
                    - Từ $POT = ${pot}\\% = ${potDecimal}$ (với $\\ln(${potDecimal}) \\approx ${lnPot}$):
                    $$ \\zeta = \\frac{|\\ln(${potDecimal})|}{\\sqrt{\\pi^2 + \\ln^2(${potDecimal})}} = \\frac{${Math.abs(lnPot)}}{\\sqrt{\\pi^2 + (${lnPot})^2}} \\approx ${zeta} $$
                    - Từ $t_{xl} = ${txl}s$ theo tiêu chuẩn $${criterion}\\%$ ($t_{xl} = \\frac{${txlFactor}}{\\zeta\\omega_n}$):
                    $$ \\omega_n = \\frac{${txlFactor}}{\\zeta \\cdot t_{xl}} = \\frac{${txlFactor}}{${zeta} \\times ${txl}} \\approx ${wn} \\text{ rad/s} $$
                    - Các hệ số đa thức chuẩn: $2\\zeta\\omega_n \\approx ${twoZetaWn}$, $\\omega_n^2 \\approx ${wnSq}$.
                </div>
                <div class="step-box">
                    <b>Bước 2: Lập phương trình đặc tính vòng kín</b> <br>
                    Viết lại bộ điều khiển PI: $G_C(s) = K_P + \\frac{K_I}{s} = \\frac{K_P s + K_I}{s}$. <br>
                    Thay vào $1 + G_C(s)G(s)${isUnity ? '' : 'H(s)'} = 0$:
                    $$ 1 + \\frac{K_P s + K_I}{s}\\cdot \\frac{${K}}{s + ${p}}${isUnity ? '' : `\\cdot ${Kh}`} = 0 $$
                    Quy đồng mẫu số $s(s + ${p})$ và gom nhóm theo $s$:
                    $$ s(s + ${p}) + ${kTotal}(K_P s + K_I) = 0 $$
                    $$ s^2 + (${p} + ${kTotal} K_P)s + ${kTotal} K_I = 0 \\quad (1) $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Đồng nhất hệ số tìm $K_P, K_I$</b> <br>
                    Đa thức đặc tính chuẩn: $s^2 + 2\\zeta\\omega_n s + \\omega_n^2 = s^2 + ${twoZetaWn}s + ${wnSq} = 0 \\quad (2)$. <br>
                    Đồng nhất hệ số $s^1$ và $s^0$ giữa $(1)$ và $(2)$:
                    $$ \\begin{cases}
                    ${p} + ${kTotal} K_P = ${twoZetaWn} \\\\
                    ${kTotal} K_I = ${wnSq}
                    \\end{cases}
                    \\Rightarrow
                    \\begin{cases}
                    K_P = \\dfrac{${twoZetaWn} - ${p}}{${kTotal}} \\approx ${Kp} \\\\[6pt]
                    K_I = \\dfrac{${wnSq}}{${kTotal}} \\approx ${Ki}
                    \\end{cases} $$
                    Vậy bộ điều khiển PI cần tìm là: $G_C(s) = ${Kp} + \\frac{${Ki}}{s}$. <br>
                    <i class="text-sm text-slate-500">${isUnity ? '(Nhờ khâu tích phân $\\frac{1}{s}$ trong bộ PI, hệ hở trở thành hệ vô sai cấp 1 nên sai số xác lập với tín hiệu nấc đơn vị $e_{xl} = 0$.)' : '(Khâu tích phân $\\frac{1}{s}$ giúp triệt tiêu sai lệch giữa tín hiệu đặt và tín hiệu hồi tiếp ở trạng thái xác lập.)'}</i>
                </div>
            `
        };
    }
};
