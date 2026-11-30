import { randomInt, round } from '../../mathUtils.js';
import {
    traceRootLocusBranches,
    buildFeedbackBlockSVG,
    buildGeneralRootLocusSVG
} from './rootLocusPlotter.js';

export const Variant1b = {
    key: '1b',
    generate() {
        const b = randomInt(1, 3);
        const c = randomInt(b + 1, 5);
        const a = randomInt(c + 1, 9);
        return { variant: '1b', a, b, c };
    },
    solve({ a, b, c, feedbackMode = 'non-unity' }) {
        const isUnity = feedbackMode === 'unity';
        const sumP = b + c;
        const prodP = b * c;
        const rExact = Math.sqrt((a - b) * (a - c));
        const R = round(rExact, 3);
        const sigmaTachExact = -a + rExact;
        const sigmaNhapExact = -a - rExact;
        const sigmaTach = round(sigmaTachExact, 3);
        const sigmaNhap = round(sigmaNhapExact, 3);
        const evalK = (s) => -((s + b) * (s + c)) / (s + a);
        const criticalKs = [evalK(sigmaTachExact), evalK(sigmaNhapExact)];

        const blockDiagram = isUnity
            ? buildFeedbackBlockSVG(`K(s + ${a})`, `(s + ${b})(s + ${c})`)
            : buildFeedbackBlockSVG(`K(s + ${a})`, `s + ${b}`, `s + ${c}`);
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : 'Hồi tiếp âm không đơn vị';
        const stepAIntro = isUnity
            ? `Hệ hồi tiếp âm đơn vị ($H(s) = 1$):`
            : `Với $G(s) = \\frac{K(s + ${a})}{s + ${b}}$ và $H(s) = \\frac{1}{s + ${c}} \\Rightarrow G_{ho}(s) = G(s)H(s)$:`;
        const branches = traceRootLocusBranches([1, sumP, prodP], [1, a], 150, 240, criticalKs);

        const rootLocusChart = buildGeneralRootLocusSVG({
            poles: [{ re: -b, im: 0, label: `-${b}` }, { re: -c, im: 0, label: `-${c}` }],
            zeros: [{ re: -a, im: 0, label: `-${a}` }],
            branches,
            breakawayPoints: [
                { re: sigmaTach, label: `σₜ=${sigmaTach}`, offsetY: -12 },
                { re: sigmaNhap, label: `σₙ=${sigmaNhap}`, offsetY: -12 }
            ],
            bounds: { xMin: -(a + R + 2.5), xMax: 1.5, yHalf: Math.max(R + 1.5, 3) }
        });

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded mb-2">Dạng 1b • QĐNS vòng tròn • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau:
                ${blockDiagram}
                a. Xác định phương trình đặc tính và các nhánh trên trục thực. <br>
                b. Tính góc tiệm cận và tìm điểm tách, điểm nhập trên trục thực. <br>
                c. Tính giao điểm của QĐNS với trục ảo. <br>
                d. Vẽ QĐNS của hệ thống, hệ trên ổn định với $K$ bằng bao nhiêu?
            `,
            solution: `
                <div class="step-box">
                    <b>a. Phương trình đặc tính & nhánh trên trục thực:</b> <br>
                    ${stepAIntro}
                    $$ G_{ho}(s) = \\frac{K(s + ${a})}{(s + ${b})(s + ${c})} $$
                    Phương trình đặc tính $1 + G_{ho}(s) = 0$:
                    $$ (s + ${b})(s + ${c}) + K(s + ${a}) = 0 \\Leftrightarrow (s^2 + ${sumP}s + ${prodP}) + (Ks + ${a}K) = 0 $$
                    $$ s^2 + (${sumP} + K)s + (${prodP} + ${a}K) = 0 $$
                    - Các điểm cực: $p_1 = -${b},\\; p_2 = -${c}$ ($n = 2$); Zero: $z_1 = -${a}$ ($m = 1$). <br>
                    - Sắp xếp trên trục thực từ phải sang trái: $-${b} > -${c} > -${a}$. <br>
                    - Xét số cực + zero bên phải từng khoảng: <br>
                    &nbsp;&nbsp;• $(- ${b},\\; +\\infty)$: $0$ điểm (chẵn $\\to$ loại). <br>
                    &nbsp;&nbsp;• $[-${c},\\; -${b}]$: $1$ điểm ($-${b}$, lẻ $\\to$ <b>thuộc QĐNS</b>). <br>
                    &nbsp;&nbsp;• $[-${a},\\; -${c}]$: $2$ điểm (chẵn $\\to$ loại). <br>
                    &nbsp;&nbsp;• $(-\\infty,\\; -${a}]$: $3$ điểm (lẻ $\\to$ <b>thuộc QĐNS</b>).
                </div>
                <div class="step-box">
                    <b>b. Tiệm cận và điểm tách – điểm nhập trên trục thực:</b> <br>
                    - Số tiệm cận: $n - m = 2 - 1 = 1 \\Rightarrow$ góc tiệm cận $\\alpha = \\frac{180^\\circ}{1} = 180^\\circ$. <br>
                    - Từ PTĐT rút $K$ theo $s$: $K(s) = -\\frac{(s + ${b})(s + ${c})}{s + ${a}} = -\\frac{s^2 + ${sumP}s + ${prodP}}{s + ${a}}$. <br>
                    - Điểm tách/nhập thỏa mãn $\\frac{dK}{ds} = 0$. Áp dụng quy tắc đạo hàm thương $\\left(\\frac{u}{v}\\right)' = 0 \\Leftrightarrow u'v - uv' = 0$:
                    $$ (2s + ${sumP})(s + ${a}) - (s^2 + ${sumP}s + ${prodP})\\cdot 1 = 0 $$
                    $$ (2s^2 + ${2 * a + sumP}s + ${a * sumP}) - (s^2 + ${sumP}s + ${prodP}) = 0 $$
                    $$ s^2 + ${2 * a}s + ${a * sumP - prodP} = 0 $$
                    Tính biệt thức thu gọn $\\Delta' = ${a}^2 - ${a * sumP - prodP} = ${(a - b) * (a - c)} = (${a} - ${b})(${a} - ${c})$:
                    $$ s_{1,2} = -${a} \\pm \\sqrt{${(a - b) * (a - c)}} = -${a} \\pm ${R} $$
                    - Nghiệm $s_1 \\approx ${sigmaTach} \\in (-${c},\\; -${b})$ (nằm giữa 2 cực): đây là <b>điểm tách</b> ($\\sigma_{\\text{tách}}$). <br>
                    - Nghiệm $s_2 \\approx ${sigmaNhap} \\in (-\\infty,\\; -${a})$: đây là <b>điểm nhập</b> ($\\sigma_{\\text{nhập}}$). <br>
                    - Tính chất hình học: Hai nhánh tách khỏi trục thực tại $\\sigma_{\\text{tách}}$, đối xứng nhau tạo thành <b>đường tròn tâm $(- ${a},\\; 0)$ (tại điểm zero), bán kính $R = ${R}$</b>, rồi nhập lại trục thực tại $\\sigma_{\\text{nhập}}$ (sau đó 1 nhánh đi về zero $-${a}$, nhánh kia đi về $-\\infty$).
                </div>
                <div class="step-box">
                    <b>c. Giao điểm với trục ảo:</b> <br>
                    Thay $s = j\\omega$ vào PTĐT:
                    $$ \\big[(${prodP} + ${a}K) - \\omega^2\\big] + j\\big[\\omega(${sumP} + K)\\big] = 0 $$
                    Với $K > 0 \\Rightarrow ${sumP} + K > 0$, phần ảo bằng $0$ chỉ khi $\\omega = 0$; thay vào phần thực cho $K = -\\frac{${prodP}}{${a}} < 0$ (loại). <br>
                    <b>Kết luận:</b> QĐNS <b>không cắt trục ảo</b> với $K > 0$.
                </div>
                <div class="step-box">
                    <b>d. Vẽ QĐNS & điều kiện ổn định:</b>
                    ${rootLocusChart}
                    <div class="mt-3">
                        <b>Xét điều kiện ổn định bằng tiêu chuẩn Routh:</b> <br>
                        Lập bảng Routh cho phương trình đặc tính $s^2 + (${sumP} + K)s + (${prodP} + ${a}K) = 0$:
                        $$ \\begin{array}{c|cc} s^2 & 1 & ${prodP} + ${a}K \\\\ s^1 & ${sumP} + K & 0 \\\\ s^0 & ${prodP} + ${a}K & 0 \\end{array} $$
                        Theo tiêu chuẩn Routh, hệ ổn định khi mọi phần tử cột 1 đều dương:
                        $$ \\begin{cases} 1 > 0 \\text{ (luôn đúng)} \\\\ ${sumP} + K > 0 \\Rightarrow K > -${sumP} \\\\ ${prodP} + ${a}K > 0 \\Rightarrow K > -\\dfrac{${prodP}}{${a}} \\approx -${round(prodP / a, 2)} \\end{cases} $$
                        Kết hợp với điều kiện $K > 0$ (và trên đồ thị toàn bộ vòng tròn QĐNS nằm bên trái trục ảo), ta kết luận <b>hệ ổn định với mọi $K > 0$</b>.
                    </div>
                </div>
            `
        };
    }
};
