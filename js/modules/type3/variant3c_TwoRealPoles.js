import { randomInt, round, formatSign } from '../../mathUtils.js';
import { buildDiscreteBlockSVG } from './discreteHelpers.js';

export const Variant3c = {
    key: '3c',
    generate() {
        const a = randomInt(1, 3);
        const b = randomInt(a + 1, 6);
        return {
            variant: '3c',
            T: [0.1, 0.2, 0.5][randomInt(0, 2)],
            Gc_z: randomInt(1, 4),
            A: randomInt(6, 24),
            a,
            b
        };
    },
    solve({ T, Gc_z, A, a, b }) {
        // F(s) = A / [s(s+a)(s+b)] = c0/s + c1/(s+a) + c2/(s+b)
        const c0Exact = A / (a * b);
        const c1Exact = -A / (a * (b - a));
        const c2Exact = A / (b * (b - a));

        const c0 = round(c0Exact, 4);
        const c1 = round(c1Exact, 4);
        const c2 = round(c2Exact, 4);

        const aT = round(a * T, 4);
        const bT = round(b * T, 4);
        const EaExact = Math.exp(-a * T);
        const EbExact = Math.exp(-b * T);
        const Ea = round(EaExact, 4);
        const Eb = round(EbExact, 4);

        // Quy đồng G(z) = c0 + c1*(z-1)/(z-Ea) + c2*(z-1)/(z-Eb)
        // Tử số: b1*z + b0 (hệ số z^2 = c0 + c1 + c2 = 0)
        const b1Exact = -c0Exact * (EaExact + EbExact) - c1Exact * (1 + EbExact) - c2Exact * (1 + EaExact);
        const b0Exact = c0Exact * EaExact * EbExact + c1Exact * EbExact + c2Exact * EaExact;

        const b1 = round(b1Exact, 4);
        const b0 = round(b0Exact, 4);
        const d1 = round(EaExact + EbExact, 4);
        const d0 = round(EaExact * EbExact, 4);

        // G_ho(z) & G_K(z) tính nhất quán từ các hệ số đã làm tròn ở Bước 2
        const n1 = round(Gc_z * b1, 4);
        const n0 = round(Gc_z * b0, 4);
        const k1 = round(n1 - d1, 4);
        const k0 = round(d0 + n0, 4);

        const blockDiagram = buildDiscreteBlockSVG('Gc(z)', 'G(s)');

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-purple-100 text-purple-800 px-2 py-0.5 rounded mb-2">Dạng 3c • ZOH + đối tượng bậc 2 không tích phân (2 cực thực)</span><br>
                Cho hệ thống điều khiển rời rạc như hình sau (chu kỳ trích mẫu $T = ${T}s$):
                ${blockDiagram}
                Cho $G_C(z) = ${Gc_z}$, $G(s) = \\frac{${A}}{(s + ${a})(s + ${b})}$. Tìm hàm truyền vòng kín $G_K(z)$.
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Biểu thức $G(z)$ và khai triển phân thức đơn giản</b> <br>
                    Ta có $G_{ZOH}(s) = \\frac{1 - e^{-Ts}}{s}$ nên:
                    $$ G(z) = (1 - z^{-1})\\mathcal{Z}\\left\\{ \\frac{${A}}{s(s + ${a})(s + ${b})} \\right\\} $$
                    Đặt $F(s) = \\frac{${A}}{s(s + ${a})(s + ${b})} = \\frac{c_0}{s} + \\frac{c_1}{s + ${a}} + \\frac{c_2}{s + ${b}}$, tính các hệ số bằng phương pháp che: <br>
                    - $c_0 = \\left.\\frac{${A}}{(s + ${a})(s + ${b})}\\right|_{s=0} = \\frac{${A}}{${a * b}} \\approx ${c0}$ <br>
                    - $c_1 = \\left.\\frac{${A}}{s(s + ${b})}\\right|_{s=-${a}} = \\frac{${A}}{(-${a})(${b - a})} \\approx ${c1}$ <br>
                    - $c_2 = \\left.\\frac{${A}}{s(s + ${a})}\\right|_{s=-${b}} = \\frac{${A}}{(-${b})(${a - b})} \\approx ${c2}$ <br>
                    Suy ra:
                    $$ F(s) = \\frac{${c0}}{s} - \\frac{${Math.abs(c1)}}{s + ${a}} + \\frac{${c2}}{s + ${b}} $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Tra bảng biến đổi Z và rút gọn $G(z)$</b> <br>
                    Áp dụng công thức $\\mathcal{Z}\\left\\{\\frac{1}{s}\\right\\} = \\frac{z}{z - 1}$ và $\\mathcal{Z}\\left\\{\\frac{1}{s + p}\\right\\} = \\frac{z}{z - e^{-pT}}$:
                    $$ F(z) = ${c0}\\frac{z}{z - 1} - ${Math.abs(c1)}\\frac{z}{z - e^{-${aT}}} + ${c2}\\frac{z}{z - e^{-${bT}}} $$
                    Thay $e^{-${aT}} \\approx ${Ea}$ và $e^{-${bT}} \\approx ${Eb}$, rồi nhân với $(1 - z^{-1}) = \\frac{z - 1}{z}$:
                    $$ G(z) = ${c0} - ${Math.abs(c1)}\\frac{z - 1}{z - ${Ea}} + ${c2}\\frac{z - 1}{z - ${Eb}} $$
                    Quy đồng mẫu chung $(z - ${Ea})(z - ${Eb}) = z^2 - ${d1}z + ${d0}$ (hệ số $z^2$ ở tử bằng $c_0 + c_1 + c_2 = 0$):
                    $$ G(z) = \\frac{${b1}z ${formatSign(b0)}}{z^2 - ${d1}z + ${d0}} $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Tính hàm truyền hở $G_{ho}(z)$ và hàm truyền vòng kín $G_K(z)$</b> <br>
                    Hàm truyền hệ hở:
                    $$ G_{ho}(z) = G_C(z)\\cdot G(z) = ${Gc_z}\\cdot \\frac{${b1}z ${formatSign(b0)}}{z^2 - ${d1}z + ${d0}} = \\frac{${n1}z ${formatSign(n0)}}{z^2 - ${d1}z + ${d0}} $$
                    Hàm truyền vòng kín (hồi tiếp âm đơn vị):
                    $$ G_K(z) = \\frac{G_{ho}(z)}{1 + G_{ho}(z)} = \\frac{${n1}z ${formatSign(n0)}}{(z^2 - ${d1}z + ${d0}) + (${n1}z ${formatSign(n0)})} = \\frac{${n1}z ${formatSign(n0)}}{z^2 ${formatSign(k1)}z + ${k0}} $$
                </div>
            `
        };
    }
};
