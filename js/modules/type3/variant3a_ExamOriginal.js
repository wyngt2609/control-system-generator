import { randomInt, round, formatSign } from '../../mathUtils.js';
import { buildDiscreteBlockSVG } from './discreteHelpers.js';

export const Variant3a = {
    key: '3a',
    generate() {
        return {
            variant: '3a',
            T: 0.2,
            Gc_z: 2,
            A: 20,
            X: randomInt(1, 9) // G(s) = 20 / [s(s+X)] theo đề gốc
        };
    },
    solve({ T, Gc_z, A, X }) {
        const p = X;

        // Khai triển phân thức đơn giản: A / [s^2(s+p)] = c1/s^2 + c2/s + c3/(s+p)
        const c1Exact = A / p;
        const c3Exact = A / (p * p);
        const c1 = round(c1Exact, 4);
        const c2 = round(-c3Exact, 4);
        const c3 = round(c3Exact, 4);

        const pT = round(p * T, 4);
        const expExact = Math.exp(-p * T);
        const exp_pT = round(expExact, 4);
        const c1T = round(c1Exact * T, 4);

        // Quy đồng G(z) = (b1*z + b0) / [(z - 1)(z - e^{-pT})]
        const b1 = round(c3Exact * (p * T - 1 + expExact), 4);
        const b0 = round(c3Exact * (1 - expExact - p * T * expExact), 4);
        const d1 = round(1 + expExact, 4);

        // G_ho(z) & G_K(z) tính theo các giá trị đã làm tròn ở Bước 2 để đồng nhất khi kiểm tra tay
        const n1 = round(Gc_z * b1, 4);
        const n0 = round(Gc_z * b0, 4);
        const k1 = round(n1 - d1, 4);
        const k0 = round(exp_pT + n0, 4);

        const blockDiagram = buildDiscreteBlockSVG('Gc(z)', 'G(s)');

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-blue-100 text-blue-800 px-2 py-0.5 rounded mb-2">Dạng 3a • Đề gốc (ZOH + đối tượng tích phân bậc 2)</span><br>
                Cho hệ thống điều khiển rời rạc như hình sau (với $X = ${X}$, $T = ${T}s$):
                ${blockDiagram}
                Cho $G_C(z) = ${Gc_z}$, $G(s) = \\frac{${A}}{s(s + ${X})}$. Tìm hàm truyền vòng kín $G_K(z)$.
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Biểu thức hàm truyền rời rạc của khâu ZOH nối tiếp đối tượng $G(z)$</b> <br>
                    Hàm truyền khâu giữ mẫu bậc không: $G_{ZOH}(s) = \\frac{1 - e^{-Ts}}{s}$. <br>
                    Do $\\mathcal{Z}\\{1 - e^{-Ts}\\} = 1 - z^{-1}$, ta có:
                    $$ G(z) = \\mathcal{Z}\\{G_{ZOH}(s)G(s)\\} = (1 - z^{-1})\\mathcal{Z}\\left\\{ \\frac{G(s)}{s} \\right\\} = (1 - z^{-1})\\mathcal{Z}\\left\\{ \\frac{${A}}{s^2(s + ${p})} \\right\\} $$
                    <b>Phân tích thành phân thức đơn giản:</b> Đặt
                    $$ F(s) = \\frac{${A}}{s^2(s + ${p})} = \\frac{c_1}{s^2} + \\frac{c_2}{s} + \\frac{c_3}{s + ${p}} $$
                    Tính từng hệ số bằng phương pháp che (Heaviside): <br>
                    - $c_1 = \\left.\\frac{${A}}{s + ${p}}\\right|_{s=0} = \\frac{${A}}{${p}} \\approx ${c1}$ <br>
                    - $c_3 = \\left.\\frac{${A}}{s^2}\\right|_{s=-${p}} = \\frac{${A}}{${p * p}} \\approx ${c3}$ <br>
                    - $c_2 = \\left.\\frac{d}{ds}\\left(\\frac{${A}}{s + ${p}}\\right)\\right|_{s=0} = -\\frac{${A}}{${p * p}} \\approx ${c2}$ <br>
                    Suy ra:
                    $$ F(s) = \\frac{${c1}}{s^2} - \\frac{${Math.abs(c2)}}{s} + \\frac{${c3}}{s + ${p}} $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Áp dụng bảng biến đổi Z và rút gọn $G(z)$</b> <br>
                    Sử dụng các công thức biến đổi Z cơ bản:
                    $$ \\mathcal{Z}\\left\\{\\frac{1}{s^2}\\right\\} = \\frac{Tz}{(z - 1)^2}, \\qquad \\mathcal{Z}\\left\\{\\frac{1}{s}\\right\\} = \\frac{z}{z - 1}, \\qquad \\mathcal{Z}\\left\\{\\frac{1}{s + a}\\right\\} = \\frac{z}{z - e^{-aT}} $$
                    Biến đổi từng số hạng của $F(s)$:
                    $$ F(z) = ${c1}\\frac{Tz}{(z - 1)^2} - ${Math.abs(c2)}\\frac{z}{z - 1} + ${c3}\\frac{z}{z - e^{-${p}\\cdot ${T}}} $$
                    Thay $T = ${T}$ và $e^{-${pT}} \\approx ${exp_pT}$:
                    $$ F(z) = \\frac{${c1T}z}{(z - 1)^2} - \\frac{${Math.abs(c2)}z}{z - 1} + \\frac{${c3}z}{z - ${exp_pT}} $$
                    Nhân thêm hệ số $(1 - z^{-1}) = \\frac{z - 1}{z}$ ở ngoài (rút gọn $z$ và một nhân tử $z - 1$):
                    $$ G(z) = \\frac{${c1T}}{z - 1} - ${Math.abs(c2)} + \\frac{${c3}(z - 1)}{z - ${exp_pT}} $$
                    Quy đồng mẫu chung $(z - 1)(z - ${exp_pT})$ (hạng tử $z^2$ ở tử tự triệt tiêu vì $c_2 + c_3 = 0$):
                    $$ G(z) = \\frac{${b1}z + ${b0}}{(z - 1)(z - ${exp_pT})} = \\frac{${b1}z + ${b0}}{z^2 - ${d1}z + ${exp_pT}} $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Tính hàm truyền hở $G_{ho}(z)$ và hàm truyền vòng kín $G_K(z)$</b> <br>
                    Hàm truyền hệ hở:
                    $$ G_{ho}(z) = G_C(z)\\cdot G(z) = ${Gc_z}\\cdot \\frac{${b1}z + ${b0}}{z^2 - ${d1}z + ${exp_pT}} = \\frac{${n1}z + ${n0}}{z^2 - ${d1}z + ${exp_pT}} $$
                    Hàm truyền vòng kín (hồi tiếp âm đơn vị):
                    $$ G_K(z) = \\frac{G_{ho}(z)}{1 + G_{ho}(z)} = \\frac{${n1}z + ${n0}}{(z^2 - ${d1}z + ${exp_pT}) + (${n1}z + ${n0})} = \\frac{${n1}z + ${n0}}{z^2 ${formatSign(k1)}z + ${k0}} $$
                </div>
            `
        };
    }
};
