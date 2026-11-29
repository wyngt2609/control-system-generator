import { randomInt, round, formatSign } from '../../mathUtils.js';
import { computeSecondOrderSpecs, buildControllerBlockSVG } from './controllerHelpers.js';

export const Variant2a = {
    key: '2a',
    generate() {
        return {
            variant: '2a',
            X: randomInt(1, 9),
            pot: 2,
            txl: 1,
            criterion: 2
        };
    },
    solve({ X, pot, txl, criterion, feedbackMode = 'unity', Kh = 1 }) {
        const isUnity = feedbackMode === 'unity' || Kh === 1;
        const { potDecimal, lnPot, txlFactor, zeta, wn, twoZetaWn, wnSq } = computeSecondOrderSpecs(pot, txl, criterion);

        // Đặt Kp_eff = Kh*Kp, Kd_eff = Kh*Kd -> giải cùng hệ Cramer rồi chia cho Kh
        const coeffKd1 = round(X - twoZetaWn, 3);
        const det = round(-wnSq - X * coeffKd1, 3);
        const detKp = round(wnSq + 2 * coeffKd1, 3);
        const detKd = X - 2;

        const KpEff = round(detKp / det, 3);
        const KdEff = round(detKd / det, 3);
        const Kp = round(detKp / (det * Kh), 3);
        const Kd = round(detKd / (det * Kh), 3);

        const hLabel = isUnity ? null : `H(s) = ${Kh}`;
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : `Hồi tiếp âm (H = ${Kh})`;
        const blockDiagram = buildControllerBlockSVG('Gc (PD)', `s + ${X}`, 's + 2', hLabel);
        const khMult = isUnity ? '' : `${Kh}`;

        const step3Body = X === 2
            ? `
                <div class="mt-2 p-3 bg-amber-50 border border-amber-200 rounded text-amber-900 text-sm">
                    <b>Lưu ý đặc biệt với $X = 2$:</b> Hàm truyền đối tượng rút gọn thành $G(s) = \\frac{s + 2}{s + 2} = 1$ (triệt tiêu cực–zero).
                    Khi đó PTĐT chỉ có bậc 1, không tồn tại $K_D \\ne 0$ để đồng nhất với đa thức bậc 2 chuẩn (hệ nghiệm cho $K_D = 0,\\; K_P = ${round(-1 / Kh, 3)}$).
                </div>
            `
            : `
                Để đồng nhất với đa thức bậc 2 chuẩn (có hệ số $s^2$ bằng $1$), chia hai vế của $(1)$ cho $${khMult}K_D \\ne 0$:
                $$ s^2 + \\frac{1 + ${khMult}K_P + ${isUnity ? X : X * Kh} K_D}{${khMult}K_D} s + \\frac{2 + ${isUnity ? X : X * Kh} K_P}{${khMult}K_D} = 0 \\quad (1') $$
                Phương trình đặc tính bậc 2 chuẩn có dạng $s^2 + 2\\zeta\\omega_n s + \\omega_n^2 = 0$:
                $$ s^2 + ${twoZetaWn}s + ${wnSq} = 0 \\quad (2) $$
                Đồng nhất từng hệ số của $s^1$ và $s^0$ giữa $(1')$ và $(2)$${isUnity ? '' : ` (đặt ẩn phụ $\\tilde{K}_P = ${Kh}K_P,\\; \\tilde{K}_D = ${Kh}K_D$)`}:
                $$ \\begin{cases}
                \\dfrac{1 + ${isUnity ? 'K_P' : '\\tilde{K}_P'} + ${X}${isUnity ? 'K_D' : '\\tilde{K}_D'}}{${isUnity ? 'K_D' : '\\tilde{K}_D'}} = ${twoZetaWn} \\\\[8pt]
                \\dfrac{2 + ${X}${isUnity ? 'K_P' : '\\tilde{K}_P'}}{${isUnity ? 'K_D' : '\\tilde{K}_D'}} = ${wnSq}
                \\end{cases}
                \\Leftrightarrow
                \\begin{cases}
                ${isUnity ? 'K_P' : '\\tilde{K}_P'} ${formatSign(coeffKd1)} ${isUnity ? 'K_D' : '\\tilde{K}_D'} = -1 \\\\
                ${X} ${isUnity ? 'K_P' : '\\tilde{K}_P'} - ${wnSq} ${isUnity ? 'K_D' : '\\tilde{K}_D'} = -2
                \\end{cases} $$
                Giải hệ 2 phương trình tuyến tính bằng quy tắc Cramer: <br>
                - $D = 1\\cdot(-${wnSq}) - (${X})\\cdot(${coeffKd1}) = ${det}$ <br>
                - $D_1 = (-1)\\cdot(-${wnSq}) - (${coeffKd1})\\cdot(-2) = ${detKp}$ <br>
                - $D_2 = 1\\cdot(-2) - (-1)\\cdot(${X}) = ${detKd}$ <br>
                Suy ra nghiệm:
                $$ \\begin{cases}
                ${isUnity ? `K_P = \\dfrac{D_1}{D} = \\dfrac{${detKp}}{${det}} \\approx ${Kp}` : `\\tilde{K}_P = \\dfrac{D_1}{D} \\approx ${KpEff} \\Rightarrow K_P = \\dfrac{${KpEff}}{${Kh}} \\approx ${Kp}`} \\\\[6pt]
                ${isUnity ? `K_D = \\dfrac{D_2}{D} = \\dfrac{${detKd}}{${det}} \\approx ${Kd}` : `\\tilde{K}_D = \\dfrac{D_2}{D} \\approx ${KdEff} \\Rightarrow K_D = \\dfrac{${KdEff}}{${Kh}} \\approx ${Kd}`}
                \\end{cases} $$
                Vậy bộ điều khiển PD cần tìm là: $G_C(s) = ${Kp} ${formatSign(Kd)}s$. <br>
                <i class="text-sm text-slate-500">(Lưu ý: Đồng nhất theo đa thức đặc tính bậc 2 chuẩn, bỏ qua ảnh hưởng của các zero vòng kín.)</i>
            `;

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-blue-100 text-blue-800 px-2 py-0.5 rounded mb-2">Dạng 2a • Đề gốc • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau (với $X = ${X}$):
                ${blockDiagram}
                Chọn hàm $G_C(s) = K_P + K_D s$. Hãy tìm $K_P$ và $K_D$ để độ vọt lố là $${pot}\\%$ và thời gian xác lập là $${txl}s$ (theo tiêu chuẩn $${criterion}\\%$).
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Tính cặp thông số $\\zeta$ và $\\omega_n$ từ chỉ tiêu chất lượng</b> <br>
                    - Từ công thức độ vọt lố $POT = e^{-\\frac{\\pi\\zeta}{\\sqrt{1-\\zeta^2}}} = ${pot}\\% = ${potDecimal}$ (với $\\ln(${potDecimal}) \\approx ${lnPot}$):
                    $$ \\zeta = \\frac{|\\ln(${potDecimal})|}{\\sqrt{\\pi^2 + \\ln^2(${potDecimal})}} = \\frac{${Math.abs(lnPot)}}{\\sqrt{\\pi^2 + (${lnPot})^2}} \\approx ${zeta} $$
                    - Từ thời gian xác lập theo tiêu chuẩn $${criterion}\\%$ ($t_{xl} = \\frac{${txlFactor}}{\\zeta \\omega_n} = ${txl}s$):
                    $$ \\omega_n = \\frac{${txlFactor}}{\\zeta \\cdot t_{xl}} = \\frac{${txlFactor}}{${zeta} \\times ${txl}} \\approx ${wn} \\text{ rad/s} $$
                    - Tính sẵn các hệ số của đa thức đặc tính chuẩn:
                    $$ 2\\zeta\\omega_n = 2 \\times ${zeta} \\times ${wn} \\approx ${twoZetaWn}, \\qquad \\omega_n^2 = (${wn})^2 \\approx ${wnSq} $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Lập phương trình đặc tính vòng kín</b> <br>
                    Phương trình đặc tính có dạng $1 + G_C(s)G(s)${isUnity ? '' : 'H(s)'} = 0$:
                    $$ 1 + ${isUnity ? '' : `${Kh}\\cdot`}(K_P + K_D s)\\frac{s + ${X}}{s + 2} = 0 $$
                    Quy đồng mẫu số $(s + 2)$ và nhân phá ngoặc:
                    $$ (s + 2) + ${khMult}(K_P + K_D s)(s + ${X}) = 0 $$
                    $$ s + 2 + ${khMult}K_D s^2 + (${khMult}K_P + ${isUnity ? X : X * Kh}K_D)s + ${isUnity ? X : X * Kh}K_P = 0 $$
                    Gom nhóm theo lũy thừa giảm dần của $s$:
                    $$ ${khMult}K_D s^2 + (1 + ${khMult}K_P + ${isUnity ? X : X * Kh} K_D)s + (2 + ${isUnity ? X : X * Kh} K_P) = 0 \\quad (1) $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Đồng nhất hệ số tìm $K_P, K_D$</b> <br>
                    ${step3Body}
                </div>
            `
        };
    }
};
