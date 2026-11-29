import { randomInt, round } from '../../mathUtils.js';
import { computeSecondOrderSpecs, buildControllerBlockSVG } from './controllerHelpers.js';

export const Variant2e = {
    key: '2e',
    generate() {
        const txl = randomInt(1, 2);
        const twoZetaWnExact = 8 / txl;
        const maxP = Math.max(1, Math.min(5, Math.floor(twoZetaWnExact) - 1));
        return {
            variant: '2e',
            K: randomInt(4, 16),
            p: randomInt(1, maxP),
            pot: randomInt(5, 16),
            txl,
            criterion: 2
        };
    },
    solve({ K, p, pot, txl, criterion, feedbackMode = 'unity', Kh = 1 }) {
        const isUnity = feedbackMode === 'unity' || Kh === 1;
        const { potDecimal, lnPot, txlFactor, zeta, wn, twoZetaWn, wnSq, sigmaD, wd } = computeSecondOrderSpecs(pot, txl, criterion);

        const kTotal = K * Kh;
        const zc = p;
        const pc = twoZetaWn;
        const Kc = round(wnSq / kTotal, 3);
        const phiPole0 = round(180 - (Math.atan2(wd, sigmaD) * 180) / Math.PI, 2);
        const phiLeadPole = round(180 - phiPole0, 2);

        const hLabel = isUnity ? null : `H(s) = ${Kh}`;
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : `Hồi tiếp âm (H = ${Kh})`;
        const blockDiagram = buildControllerBlockSVG('Gc (Lead)', `${K}`, `s(s + ${p})`, hLabel);

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded mb-2">Dạng 2e • Bộ sớm pha (Lead) • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                Thiết kế bộ hiệu chỉnh sớm pha $G_C(s) = K_C \\frac{s + z_c}{s + p_c}$ theo phương pháp quỹ đạo nghiệm số để hệ vòng kín đạt $POT = ${pot}\\%$ và $t_{xl} = ${txl}s$ (tiêu chuẩn $${criterion}\\%$).
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Xác định cặp cực quyết định mong muốn $s_{1,2}^*$</b> <br>
                    - Từ $POT = ${pot}\\% = ${potDecimal}$ (với $\\ln(${potDecimal}) \\approx ${lnPot}$) và $t_{xl} = ${txl}s$ (chuẩn $${criterion}\\%$):
                    $$ \\zeta = \\frac{|\\ln(${potDecimal})|}{\\sqrt{\\pi^2 + \\ln^2(${potDecimal})}} \\approx ${zeta}, \\qquad \\omega_n = \\frac{${txlFactor}}{${zeta} \\times ${txl}} \\approx ${wn} \\text{ rad/s} $$
                    - Tọa độ cặp cực mong muốn $s_{1,2}^* = -\\zeta\\omega_n \\pm j\\omega_n\\sqrt{1 - \\zeta^2}$:
                    $$ \\sigma_d = \\zeta\\omega_n \\approx ${sigmaD}, \\qquad \\omega_d = \\omega_n\\sqrt{1 - (${zeta})^2} \\approx ${wd} $$
                    Vậy $s_{1,2}^* = -${sigmaD} \\pm j${wd}$.
                </div>
                <div class="step-box">
                    <b>Bước 2: Chọn $z_c$ và tìm cực $p_c$ theo điều kiện pha tại $s_1^*$</b> <br>
                    - Để đơn giản hóa bậc hệ hở, chọn zero của bộ hiệu chỉnh triệt tiêu cực $s = -${p}$ của đối tượng: $z_c = ${zc}$. <br>
                    - Khi đó hàm truyền hệ hở rút gọn chỉ còn $2$ cực thực ($0$ và $-p_c$):
                    $$ G_{ho}(s) = G_C(s)G(s)${isUnity ? '' : 'H(s)'} = K_C\\frac{s + ${zc}}{s + p_c}\\cdot \\frac{${kTotal}}{s(s + ${p})} = \\frac{K_C \\cdot ${kTotal}}{s(s + p_c)} $$
                    - Để $s_1^* = -${sigmaD} + j${wd}$ nằm trên QĐNS, phải thỏa mãn <b>điều kiện pha</b> $\\angle G_{ho}(s_1^*) = -180^\\circ$:
                    $$ -\\phi_0 - \\phi_{p_c} = -180^\\circ \\Rightarrow \\phi_{p_c} = 180^\\circ - \\phi_0 $$
                    - Tính góc từ cực $s = 0$ tới $s_1^*$ (góc phần tư II):
                    $$ \\phi_0 = 180^\\circ - \\arctan\\left(\\frac{${wd}}{${sigmaD}}\\right) \\approx ${phiPole0}^\\circ $$
                    - Suy ra góc từ cực $s = -p_c$ tới $s_1^*$:
                    $$ \\phi_{p_c} = 180^\\circ - ${phiPole0}^\\circ \\approx ${phiLeadPole}^\\circ = \\arctan\\left(\\frac{${wd}}{${sigmaD}}\\right) $$
                    - Từ hình học tam giác vuông tại $s_1^*$: $\\tan(\\phi_{p_c}) = \\frac{\\omega_d}{p_c - \\sigma_d} = \\frac{\\omega_d}{\\sigma_d} \\Rightarrow p_c = 2\\sigma_d \\approx ${pc}$. <br>
                    <i>Kiểm tra điều kiện khâu sớm pha:</i> $p_c = ${pc} > z_c = ${zc}$ (thỏa mãn!).
                </div>
                <div class="step-box">
                    <b>Bước 3: Tìm độ lợi $K_C$ theo điều kiện biên độ $|G_{ho}(s_1^*)| = 1$</b> <br>
                    Tại $s_1^* = -${sigmaD} + j${wd}$, tính khoảng cách từ 2 cực đến $s_1^*$: <br>
                    - $|s_1^*| = \\sqrt{(-${sigmaD})^2 + (${wd})^2} = \\omega_n \\approx ${wn}$ <br>
                    - $|s_1^* + p_c| = \\sqrt{(${pc} - ${sigmaD})^2 + (${wd})^2} = \\sqrt{(${sigmaD})^2 + (${wd})^2} = \\omega_n \\approx ${wn}$ <br>
                    Áp dụng $|G_{ho}(s_1^*)| = \\frac{K_C \\cdot ${kTotal}}{|s_1^*| \\cdot |s_1^* + p_c|} = 1$:
                    $$ K_C = \\frac{\\omega_n^2}{${kTotal}} = \\frac{${wnSq}}{${kTotal}} \\approx ${Kc} $$
                    Vậy bộ hiệu chỉnh sớm pha cần tìm là:
                    $$ G_C(s) = ${Kc} \\frac{s + ${zc}}{s + ${pc}} $$
                </div>
            `
        };
    }
};
