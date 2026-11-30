import { randomInt, round, formatSign } from '../../mathUtils.js';
import { buildDiscreteBlockSVG } from './discreteHelpers.js';

export const Variant3b = {
    key: '3b',
    generate() {
        const hasController = randomInt(0, 1) === 1;
        return {
            variant: '3b',
            T: [0.1, 0.2, 0.5][randomInt(0, 2)],
            Gc_z: hasController ? randomInt(2, 5) : 1,
            A: randomInt(3, 20),
            p: randomInt(1, 8),
            hasDelay: randomInt(0, 1) === 1 // 50% có thêm khâu trễ e^{-Ts}
        };
    },
    solve({ T, Gc_z, A, p, hasDelay }) {
        const hasController = Gc_z !== 1;
        const c0Exact = A / p;
        const c0 = round(c0Exact, 4);
        const pT = round(p * T, 4);
        const expExact = Math.exp(-p * T);
        const exp_pT = round(expExact, 4);

        const b0Exact = c0Exact * (1 - expExact);
        const b0 = round(b0Exact, 4);
        const n0 = round(Gc_z * b0, 4);

        const blockDiagram = buildDiscreteBlockSVG(hasController ? 'Gc(z)' : null, 'G(s)');
        const gExpr = hasDelay
            ? `\\frac{${A}\\,e^{-${T}s}}{s + ${p}}`
            : `\\frac{${A}}{s + ${p}}`;

        const step2DelayText = hasDelay
            ? `
                Áp dụng tính chất dịch thời gian (khâu trễ $1$ chu kỳ $T$): $\\mathcal{Z}\\{e^{-Ts}F(s)\\} = z^{-1}F(z)$:
                $$ G(z) = z^{-1} \\cdot \\frac{${b0}}{z - ${exp_pT}} = \\frac{${b0}}{z(z - ${exp_pT})} = \\frac{${b0}}{z^2 - ${exp_pT}z} $$
            `
            : `
                Vậy hàm truyền rời rạc của đối tượng có ZOH là:
                $$ G(z) = \\frac{${b0}}{z - ${exp_pT}} $$
            `;

        const openLoopPrefix = hasController
            ? `G_{ho}(z) = G_C(z)\\cdot G(z) = ${Gc_z}\\cdot`
            : `G_{ho}(z) = G(z) =`;

        const step3Body = hasDelay
            ? `
                Hàm truyền hệ hở:
                $$ ${openLoopPrefix} \\frac{${b0}}{z^2 - ${exp_pT}z}${hasController ? ` = \\frac{${n0}}{z^2 - ${exp_pT}z}` : ''} $$
                Hàm truyền vòng kín:
                $$ G_K(z) = \\frac{G_{ho}(z)}{1 + G_{ho}(z)} = \\frac{${n0}}{(z^2 - ${exp_pT}z) + ${n0}} = \\frac{${n0}}{z^2 - ${exp_pT}z + ${n0}} $$
            `
            : `
                Hàm truyền hệ hở:
                $$ ${openLoopPrefix} \\frac{${b0}}{z - ${exp_pT}}${hasController ? ` = \\frac{${n0}}{z - ${exp_pT}}` : ''} $$
                Hàm truyền vòng kín:
                $$ G_K(z) = \\frac{G_{ho}(z)}{1 + G_{ho}(z)} = \\frac{${n0}}{(z - ${exp_pT}) + ${n0}} = \\frac{${n0}}{z ${formatSign(round(n0 - exp_pT, 4))}} $$
            `;

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded mb-2">Dạng 3b • ZOH + quán tính bậc 1${hasDelay ? ' có khâu trễ e⁻ᵀˢ' : ''}${hasController ? '' : ' (không có Gc)'}</span><br>
                Cho hệ thống điều khiển rời rạc như hình sau (chu kỳ trích mẫu $T = ${T}s$):
                ${blockDiagram}
                Cho ${hasController ? `$G_C(z) = ${Gc_z}$, ` : ''}$G(s) = ${gExpr}$. Tìm hàm truyền vòng kín $G_K(z)$.
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Biểu thức $G(z)$ và phân tích phân thức đơn giản</b> <br>
                    Ta có $G_{ZOH}(s) = \\frac{1 - e^{-Ts}}{s}$ nên:
                    $$ G(z) = (1 - z^{-1})${hasDelay ? 'z^{-1}' : ''}\\mathcal{Z}\\left\\{ \\frac{${A}}{s(s + ${p})} \\right\\} $$
                    Phân tích phân thức đơn giản cho $F(s) = \\frac{${A}}{s(s + ${p})} = \\frac{c_0}{s} + \\frac{c_1}{s + ${p}}$: <br>
                    - $c_0 = \\left.\\frac{${A}}{s + ${p}}\\right|_{s=0} = \\frac{${A}}{${p}} \\approx ${c0}$ <br>
                    - $c_1 = \\left.\\frac{${A}}{s}\\right|_{s=-${p}} = -\\frac{${A}}{${p}} \\approx -${c0}$ <br>
                    $$ F(s) = ${c0}\\left(\\frac{1}{s} - \\frac{1}{s + ${p}}\\right) $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Tra bảng biến đổi Z và rút gọn $G(z)$</b> <br>
                    Sử dụng bảng biến đổi Z: $\\mathcal{Z}\\left\\{\\frac{1}{s}\\right\\} = \\frac{z}{z - 1}$ và $\\mathcal{Z}\\left\\{\\frac{1}{s + ${p}}\\right\\} = \\frac{z}{z - e^{-${p}T}}$:
                    $$ F(z) = ${c0}\\left(\\frac{z}{z - 1} - \\frac{z}{z - e^{-${pT}}}\\right) = ${c0}\\cdot \\frac{z(1 - e^{-${pT}})}{(z - 1)(z - e^{-${pT}})} $$
                    Thay $e^{-${pT}} \\approx ${exp_pT}$ và nhân với $(1 - z^{-1}) = \\frac{z - 1}{z}$:
                    $$ (1 - z^{-1})F(z) = ${c0}\\cdot \\frac{1 - ${exp_pT}}{z - ${exp_pT}} = \\frac{${b0}}{z - ${exp_pT}} $$
                    ${step2DelayText}
                </div>
                <div class="step-box">
                    <b>Bước 3: Tính hàm truyền hở $G_{ho}(z)$ và hàm truyền vòng kín $G_K(z)$</b> <br>
                    ${step3Body}
                </div>
            `
        };
    }
};
