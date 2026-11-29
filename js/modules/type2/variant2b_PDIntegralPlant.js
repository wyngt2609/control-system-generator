import { randomInt, round, formatSign } from '../../mathUtils.js';
import { computeSecondOrderSpecs, buildControllerBlockSVG } from './controllerHelpers.js';

export const Variant2b = {
    key: '2b',
    generate() {
        const criterion = [2, 5][randomInt(0, 1)];
        const txl = randomInt(1, 2);
        const twoZetaWnExact = (criterion === 5 ? 6 : 8) / txl;
        const maxP = Math.max(1, Math.min(5, Math.floor(twoZetaWnExact) - 1));
        return {
            variant: '2b',
            K: randomInt(5, 20),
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
        const Kp = round(wnSq / kTotal, 3);
        const Kd = round((twoZetaWn - p) / kTotal, 3);

        const hLabel = isUnity ? null : `H(s) = ${Kh}`;
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : `Hồi tiếp âm (H = ${Kh})`;
        const blockDiagram = buildControllerBlockSVG('Gc (PD)', `${K}`, `s(s + ${p})`, hLabel);

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded mb-2">Dạng 2b • PD + tích phân bậc 2 • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                Thiết kế bộ điều khiển $G_C(s) = K_P + K_D s$ để hệ vòng kín có độ vọt lố $POT = ${pot}\\%$ và thời gian xác lập $t_{xl} = ${txl}s$ (tiêu chuẩn $${criterion}\\%$).
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Tính cặp thông số $\\zeta$ và $\\omega_n$ từ chỉ tiêu chất lượng</b> <br>
                    - Từ độ vọt lố $POT = ${pot}\\% = ${potDecimal}$ (với $\\ln(${potDecimal}) \\approx ${lnPot}$):
                    $$ \\zeta = \\frac{|\\ln(${potDecimal})|}{\\sqrt{\\pi^2 + \\ln^2(${potDecimal})}} = \\frac{${Math.abs(lnPot)}}{\\sqrt{\\pi^2 + (${lnPot})^2}} \\approx ${zeta} $$
                    - Từ thời gian xác lập $t_{xl} = ${txl}s$ theo tiêu chuẩn $${criterion}\\%$ ($t_{xl} = \\frac{${txlFactor}}{\\zeta\\omega_n}$):
                    $$ \\omega_n = \\frac{${txlFactor}}{\\zeta \\cdot t_{xl}} = \\frac{${txlFactor}}{${zeta} \\times ${txl}} \\approx ${wn} \\text{ rad/s} $$
                    - Tính các hệ số của đa thức đặc tính chuẩn: $2\\zeta\\omega_n \\approx ${twoZetaWn}$ và $\\omega_n^2 \\approx ${wnSq}$.
                </div>
                <div class="step-box">
                    <b>Bước 2: Lập phương trình đặc tính vòng kín</b> <br>
                    Từ $1 + G_C(s)G(s)${isUnity ? '' : 'H(s)'} = 0$:
                    $$ 1 + (K_P + K_D s)\\frac{${K}}{s(s + ${p})}${isUnity ? '' : `\\cdot ${Kh}`} = 0 $$
                    Quy đồng mẫu số $s(s + ${p})$ và thu gọn:
                    $$ s(s + ${p}) + ${kTotal}(K_P + K_D s) = 0 $$
                    $$ s^2 + (${p} + ${kTotal} K_D)s + ${kTotal} K_P = 0 \\quad (1) $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Đồng nhất với đa thức bậc 2 chuẩn để tìm $K_P, K_D$</b> <br>
                    Đa thức đặc tính bậc 2 chuẩn:
                    $$ s^2 + 2\\zeta\\omega_n s + \\omega_n^2 = s^2 + ${twoZetaWn}s + ${wnSq} = 0 \\quad (2) $$
                    Đồng nhất hệ số của $s^1$ và $s^0$ giữa $(1)$ và $(2)$:
                    $$ \\begin{cases}
                    ${kTotal} K_P = ${wnSq} \\\\
                    ${p} + ${kTotal} K_D = ${twoZetaWn}
                    \\end{cases}
                    \\Rightarrow
                    \\begin{cases}
                    K_P = \\dfrac{${wnSq}}{${kTotal}} \\approx ${Kp} \\\\[6pt]
                    K_D = \\dfrac{${twoZetaWn} - ${p}}{${kTotal}} \\approx ${Kd}
                    \\end{cases} $$
                    Vậy bộ điều khiển PD cần tìm là: $G_C(s) = ${Kp} ${formatSign(Kd)}s$. <br>
                    <i class="text-sm text-slate-500">(Khâu tỉ lệ $K_P$ điều chỉnh tần số dao động riêng $\\omega_n$, khâu vi phân $K_D$ bổ sung hệ số tắt dần giúp giảm độ vọt lố.)</i>
                </div>
            `
        };
    }
};
