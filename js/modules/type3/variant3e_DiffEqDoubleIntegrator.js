import { randomInt, round, formatSign } from '../../mathUtils.js';
import { buildDiscreteBlockSVG } from './discreteHelpers.js';

export const Variant3e = {
    key: '3e',
    generate() {
        const T = [0.1, 0.2, 0.5][randomInt(0, 2)];
        const A = [2, 4, 5, 10][randomInt(0, 3)];
        const Kh = [0.1, 0.2, 0.5][randomInt(0, 2)];
        const c0 = randomInt(4, 12);
        const c1 = randomInt(1, Math.min(5, c0 - 1));
        return { variant: '3e', T, A, Kh, c0, c1 };
    },
    solve({ T, A, Kh, c0, c1 }) {
        // Bước 2: G1(z) = (1 - z^-1)*z^-1 * Z{A / s^3} = m*(z + 1) / [z(z - 1)^2] với m = A*T^2 / 2
        const m = round((A * T * T) / 2, 4);

        // Bước 3: Gc(z)*G1(z) = (c0*z - c1)/z * m*(z + 1)/[z(z - 1)^2]
        // Tử số: n2*z^2 + n1*z - n0Abs
        const n2 = round(m * c0, 4);
        const n1 = round(m * (c0 - c1), 4);
        const n0Abs = round(m * c1, 4);

        // Mẫu số G_K(z): z^4 - 2z^3 + (1 + Kh*n2)z^2 + (Kh*n1)z - Kh*n0Abs
        const d2 = round(1 + Kh * n2, 4);
        const d1 = round(Kh * n1, 4);
        const d0Abs = round(Kh * n0Abs, 4);

        const blockDiagram = buildDiscreteBlockSVG('Gc(z)', 'G(s)', 'H(s)');

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-rose-100 text-rose-800 px-2 py-0.5 rounded mb-2">Dạng 3e • PT sai phân u(k) + tích phân kép có trễ + H(s) = Kₕ</span><br>
                Tính hàm truyền vòng kín $G_K(z) = \\frac{C(z)}{R(z)}$ của hệ thống rời rạc như hình sau (với $T = ${T}s$):
                ${blockDiagram}
                Biết rằng: $G(s) = \\frac{${A}e^{-${T}s}}{s^2}$, $H(s) = ${Kh}$. <br>
                Bộ điều khiển $G_C(z)$ có quan hệ vào – ra mô tả bởi phương trình sai phân:
                $$ u(k) = ${c0}e(k) - ${c1}e(k - 1) $$
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Tìm hàm truyền bộ điều khiển số $G_C(z)$ từ phương trình sai phân</b> <br>
                    Biến đổi Z hai vế phương trình $u(k) = ${c0}e(k) - ${c1}e(k - 1)$ (với điều kiện đầu bằng $0$ và tính chất trễ $\\mathcal{Z}\\{e(k - 1)\\} = z^{-1}E(z)$):
                    $$ U(z) = ${c0}E(z) - ${c1}z^{-1}E(z) = (${c0} - ${c1}z^{-1})E(z) $$
                    Suy ra hàm truyền bộ điều khiển:
                    $$ G_C(z) = \\frac{U(z)}{E(z)} = ${c0} - ${c1}z^{-1} = \\frac{${c0}z - ${c1}}{z} $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Tìm hàm truyền rời rạc của đối tượng có ZOH: $G_1(z) = \\mathcal{Z}\\{G_{ZOH}(s)G(s)\\}$</b> <br>
                    Ta có $G_{ZOH}(s) = \\frac{1 - e^{-Ts}}{s}$ và khâu trễ $e^{-${T}s} = e^{-Ts} \\xrightarrow{\\mathcal{Z}} z^{-1}$:
                    $$ G_1(z) = \\mathcal{Z}\\left\\{\\frac{1 - e^{-Ts}}{s}\\cdot \\frac{${A}e^{-Ts}}{s^2}\\right\\} = (1 - z^{-1})z^{-1}\\mathcal{Z}\\left\\{\\frac{${A}}{s^3}\\right\\} $$
                    Áp dụng bảng biến đổi Z cho khâu tích phân bậc $3$: $\\mathcal{Z}\\left\\{\\frac{1}{s^3}\\right\\} = \\frac{T^2 z(z + 1)}{2(z - 1)^3}$:
                    $$ G_1(z) = \\frac{z - 1}{z}\\cdot \\frac{1}{z}\\cdot ${A}\\cdot \\frac{T^2 z(z + 1)}{2(z - 1)^3} = \\frac{${A}T^2(z + 1)}{2z(z - 1)^2} $$
                    Thay $T = ${T} \\Rightarrow \\frac{${A}\\cdot (${T})^2}{2} = ${m}$:
                    $$ G_1(z) = \\frac{${m}(z + 1)}{z(z - 1)^2} $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Tính hàm truyền nhánh thuận $G_C(z)G_1(z)$</b>
                    $$ G_C(z)G_1(z) = \\frac{${c0}z - ${c1}}{z}\\cdot \\frac{${m}(z + 1)}{z(z - 1)^2} = \\frac{${m}(${c0}z^2 + ${c0 - c1}z - ${c1})}{z^2(z - 1)^2} $$
                    Khai triển tử số và mẫu số $z^2(z - 1)^2 = z^4 - 2z^3 + z^2$:
                    $$ G_C(z)G_1(z) = \\frac{${n2}z^2 ${formatSign(n1)}z - ${n0Abs}}{z^4 - 2z^3 + z^2} $$
                </div>
                <div class="step-box">
                    <b>Bước 4: Tính hàm truyền vòng kín $G_K(z)$</b> <br>
                    Vì $H(s) = ${Kh}$ là hằng số nên $\\mathcal{Z}\\{G_{ZOH}(s)G(s)H(s)\\} = ${Kh}\\,G_1(z)$, suy ra:
                    $$ G_K(z) = \\frac{C(z)}{R(z)} = \\frac{G_C(z)G_1(z)}{1 + ${Kh}\\,G_C(z)G_1(z)} $$
                    Thay biểu thức ở Bước 3 và quy đồng mẫu $z^4 - 2z^3 + z^2$:
                    $$ G_K(z) = \\frac{${n2}z^2 ${formatSign(n1)}z - ${n0Abs}}{(z^4 - 2z^3 + z^2) + ${Kh}(${n2}z^2 ${formatSign(n1)}z - ${n0Abs})} $$
                    $$ G_K(z) = \\frac{${n2}z^2 ${formatSign(n1)}z - ${n0Abs}}{z^4 - 2z^3 + ${d2}z^2 ${formatSign(d1)}z - ${d0Abs}} $$
                </div>
            `
        };
    }
};
