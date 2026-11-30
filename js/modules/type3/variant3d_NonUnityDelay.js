import { randomInt, round, formatSign } from '../../mathUtils.js';
import { buildDiscreteBlockSVG } from './discreteHelpers.js';

export const Variant3d = {
    key: '3d',
    generate() {
        const T = [0.2, 0.5][randomInt(0, 1)];
        const k = [1, 2][randomInt(0, 1)]; // Trễ tau = k*T -> z^{-k}
        const A = randomInt(2, 6);
        const a = randomInt(2, 5);
        let b = randomInt(1, 5);
        while (b === a) b = randomInt(1, 5);
        return { variant: '3d', T, k, A, a, b };
    },
    solve({ T, k, A, a, b }) {
        const tau = round(k * T, 2);
        const tauStr = tau === 1 ? '' : `${tau}`;
        const aT = round(a * T, 4);
        const bT = round(b * T, 4);
        const EaExact = Math.exp(-a * T);
        const EbExact = Math.exp(-b * T);
        const Ea = round(EaExact, 4);
        const Eb = round(EbExact, 4);

        // Bước 1: G1(z) = Z{G_ZOH(s) * G(s)} = z^{-k} * m0 / (z - Ea)
        const m0Exact = (A / a) * (1 - EaExact);
        const m0 = round(m0Exact, 4);

        // Bước 2: GH1(z) = Z{G_ZOH(s) * G(s) * H(s)} = (1 - z^-1)*z^{-k}*Z{A / [s(s+a)(s+b)]}
        const c0Exact = A / (a * b);
        const c1Exact = -A / (a * (b - a));
        const c2Exact = -A / (b * (a - b));
        const c0 = round(c0Exact, 4);
        const c1 = round(c1Exact, 4);
        const c2 = round(c2Exact, 4);

        const b1Exact = -c0Exact * (EaExact + EbExact) - c1Exact * (1 + EbExact) - c2Exact * (1 + EaExact);
        const b0Exact = c0Exact * EaExact * EbExact + c1Exact * EbExact + c2Exact * EaExact;
        const b1 = round(b1Exact, 4);
        const b0 = round(b0Exact, 4);
        const d1 = round(EaExact + EbExact, 4);
        const d0 = round(EaExact * EbExact, 4);

        const zPow = k === 1 ? 'z' : `z^${k}`;
        const m0Eb = round(m0 * Eb, 4);
        const denomFinal = k === 1
            ? `z^3 - ${d1}z^2 ${formatSign(round(d0 + b1, 4))}z ${formatSign(b0)}`
            : `z^4 - ${d1}z^3 + ${d0}z^2 ${formatSign(b1)}z ${formatSign(b0)}`;

        const blockDiagram = buildDiscreteBlockSVG(null, 'G(s)', 'H(s)');

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-amber-100 text-amber-800 px-2 py-0.5 rounded mb-2">Dạng 3d • Hồi tiếp không đơn vị H(s) ≠ 1 (+ khâu trễ e⁻ᵏᵀˢ)</span><br>
                Tính hàm truyền vòng kín $G_K(z) = \\frac{C(z)}{R(z)}$ của hệ thống rời rạc như hình sau (với $T = ${T}s$):
                ${blockDiagram}
                Biết rằng: $G(s) = \\frac{${A}e^{-${tauStr}s}}{s + ${a}}$ và $H(s) = \\frac{1}{s + ${b}}$.
            `,
            solution: `
                <div class="step-box">
                    <b>Công thức hàm truyền vòng kín (lưu ý vị trí khóa trích mẫu):</b> <br>
                    Do <b>không có khóa trích mẫu giữa $G(s)$ và $H(s)$</b>, ta không được tách thành $G(z)H(z)$ mà phải biến đổi Z cho cả tích $G_{ZOH}(s)G(s)H(s)$:
                    $$ G_K(z) = \\frac{C(z)}{R(z)} = \\frac{G_1(z)}{1 + GH_1(z)} $$
                    với $G_1(z) = \\mathcal{Z}\\{G_{ZOH}(s)G(s)\\}$ và $GH_1(z) = \\mathcal{Z}\\{G_{ZOH}(s)G(s)H(s)\\}$. <br>
                    Nhận xét khâu trễ: $e^{-${tauStr}s} = e^{-${k}Ts} \\xrightarrow{\\mathcal{Z}} z^{-${k}}$ (trễ $${k}$ chu kỳ lấy mẫu).
                </div>
                <div class="step-box">
                    <b>Bước 1: Tính $G_1(z) = \\mathcal{Z}\\{G_{ZOH}(s)G(s)\\}$</b> <br>
                    Ta có $G_1(z) = (1 - z^{-1})z^{-${k}}\\mathcal{Z}\\left\\{\\frac{${A}}{s(s + ${a})}\\right\\}$. <br>
                    Phân tích phân thức đơn giản: $\\frac{${A}}{s(s + ${a})} = \\frac{${A}}{${a}}\\left(\\frac{1}{s} - \\frac{1}{s + ${a}}\\right)$. <br>
                    Tra bảng biến đổi Z ($\\mathcal{Z}\\{1/s\\} = \\frac{z}{z-1}$ và $\\mathcal{Z}\\{1/(s+${a})\\} = \\frac{z}{z - e^{-${a}T}}$):
                    $$ \\mathcal{Z}\\left\\{\\frac{${A}}{s(s + ${a})}\\right\\} = \\frac{${A}}{${a}}\\left(\\frac{z}{z - 1} - \\frac{z}{z - e^{-${aT}}}\\right) = \\frac{${A}}{${a}}\\cdot \\frac{z(1 - e^{-${aT}})}{(z - 1)(z - e^{-${aT}})} $$
                    Nhân thêm $(1 - z^{-1}) = \\frac{z - 1}{z}$ và $z^{-${k}}$, thay $e^{-${aT}} \\approx ${Ea}$:
                    $$ G_1(z) = z^{-${k}} \\cdot \\frac{${A}}{${a}}\\cdot \\frac{1 - ${Ea}}{z - ${Ea}} = \\frac{${m0}}{${zPow}(z - ${Ea})} $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Tính $GH_1(z) = \\mathcal{Z}\\{G_{ZOH}(s)G(s)H(s)\\}$</b>
                    $$ GH_1(z) = (1 - z^{-1})z^{-${k}}\\mathcal{Z}\\left\\{\\frac{${A}}{s(s + ${a})(s + ${b})}\\right\\} $$
                    Phân tích phân thức đơn giản $F(s) = \\frac{${A}}{s(s + ${a})(s + ${b})} = \\frac{c_0}{s} + \\frac{c_1}{s + ${a}} + \\frac{c_2}{s + ${b}}$ bằng phương pháp che: <br>
                    - $c_0 = \\left.\\frac{${A}}{(s + ${a})(s + ${b})}\\right|_{s=0} = \\frac{${A}}{${a * b}} \\approx ${c0}$ <br>
                    - $c_1 = \\left.\\frac{${A}}{s(s + ${b})}\\right|_{s=-${a}} = \\frac{${A}}{(-${a})(${b - a})} \\approx ${c1}$ <br>
                    - $c_2 = \\left.\\frac{${A}}{s(s + ${a})}\\right|_{s=-${b}} = \\frac{${A}}{(-${b})(${a - b})} \\approx ${c2}$ <br>
                    Tra bảng biến đổi Z cho $F(s)$ (với $e^{-${aT}} \\approx ${Ea}$ và $e^{-${bT}} \\approx ${Eb}$):
                    $$ F(z) = ${c0}\\frac{z}{z - 1} ${formatSign(c1)}\\frac{z}{z - ${Ea}} ${formatSign(c2)}\\frac{z}{z - ${Eb}} $$
                    Nhân thêm $(1 - z^{-1}) = \\frac{z - 1}{z}$ và $z^{-${k}}$:
                    $$ GH_1(z) = z^{-${k}}\\left(${c0} ${formatSign(c1)}\\frac{z - 1}{z - ${Ea}} ${formatSign(c2)}\\frac{z - 1}{z - ${Eb}}\\right) $$
                    Quy đồng mẫu chung $(z - ${Ea})(z - ${Eb}) = z^2 - ${d1}z + ${d0}$ (hệ số $z^2$ ở tử bằng $c_0 + c_1 + c_2 = 0$):
                    $$ GH_1(z) = \\frac{${b1}z ${formatSign(b0)}}{${zPow}(z - ${Ea})(z - ${Eb})} $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Tính và rút gọn hàm truyền vòng kín $G_K(z)$</b> <br>
                    Nhân cả tử và mẫu của $G_K(z) = \\frac{G_1(z)}{1 + GH_1(z)}$ với $${zPow}(z - ${Ea})(z - ${Eb})$:
                    $$ G_K(z) = \\frac{${m0}(z - ${Eb})}{${zPow}(z - ${Ea})(z - ${Eb}) + (${b1}z ${formatSign(b0)})} $$
                    $$ G_K(z) = \\frac{${m0}z - ${m0Eb}}{${denomFinal}} $$
                </div>
            `
        };
    }
};
