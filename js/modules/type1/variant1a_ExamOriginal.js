import { randomInt } from '../../mathUtils.js';
import {
    traceRootLocusBranches,
    buildFeedbackBlockSVG,
    buildGeneralRootLocusSVG
} from './rootLocusPlotter.js';

export const Variant1a = {
    key: '1a',
    generate() {
        return { variant: '1a', X: randomInt(1, 9) };
    },
    solve({ X, feedbackMode = 'non-unity' }) {
        const isUnity = feedbackMode === 'unity';
        const sumP = 3 + X;
        const prodP = 3 * X;
        const pNear = Math.min(3, X);
        const pFar = Math.max(3, X);

        const blockDiagram = isUnity
            ? buildFeedbackBlockSVG('K(s + 1)', `(s + 3)(s + ${X})`)
            : buildFeedbackBlockSVG('K(s + 1)', 's + 3', `s + ${X}`);
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : 'Hồi tiếp âm không đơn vị';
        const stepAIntro = isUnity
            ? `Hệ hồi tiếp âm đơn vị ($H(s) = 1$), hàm truyền hở: $G_{ho}(s) = G(s) = \\frac{K(s + 1)}{(s + 3)(s + ${X})}$. <br>`
            : `Hàm truyền nhánh thuận: $G(s) = \\frac{K(s + 1)}{s + 3}$, nhánh hồi tiếp: $H(s) = \\frac{1}{s + ${X}}$. <br>Hàm truyền hở: $G_{ho}(s) = G(s)H(s) = \\frac{K(s + 1)}{(s + 3)(s + ${X})}$. <br>`;
        const branches = traceRootLocusBranches([1, sumP, prodP], [1, 1], 120, 100);
        const poles = X === 3
            ? [{ re: -3, im: 0, label: 'p₁=p₂=-3' }]
            : [{ re: -3, im: 0, label: '-3' }, { re: -X, im: 0, label: `-${X}` }];
        const zeros = [{ re: -1, im: 0, label: X === 1 ? 'z₁=p₂=-1' : 'z₁=-1' }];

        const rootLocusChart = buildGeneralRootLocusSVG({
            poles,
            zeros,
            branches,
            bounds: { xMin: -(Math.max(3, X) + 3), xMax: 2, yHalf: 3 }
        });

        let realAxisSteps = '';
        if (X === 1) {
            realAxisSteps = `
                - Lưu ý: Với $X = 1$, cực $p_2 = -1$ trùng với zero $z_1 = -1$ nên tự triệt tiêu nhau. <br>
                - Xét trục thực từ phải sang trái: khoảng $(-3,\\; +\\infty)$ có $0$ cực/zero hiệu dụng bên phải (chẵn $\\to$ loại); khoảng $(-\\infty,\\; -3]$ có $1$ cực bên phải là $p_1 = -3$ (lẻ $\\to$ thuộc QĐNS). <br>
                - Nhánh QĐNS duy nhất đi từ cực $p_1 = -3$ tiến về $-\\infty$ khi $K$ tăng từ $0 \\to +\\infty$.
            `;
        } else if (X === 3) {
            realAxisSteps = `
                - Các điểm trên trục thực sắp từ phải sang trái: $z_1 = -1$, cực kép $p_1 = p_2 = -3$. <br>
                - Khoảng $(-1,\\; +\\infty)$: $0$ điểm bên phải (chẵn $\\to$ loại). <br>
                - Đoạn $[-3,\\; -1]$: $1$ điểm bên phải là $z_1 = -1$ (lẻ $\\to$ thuộc QĐNS, nhánh đi từ $-3 \\to -1$). <br>
                - Tia $(-\\infty,\\; -3]$: $3$ điểm bên phải là $z_1, p_1, p_2$ (lẻ $\\to$ thuộc QĐNS, nhánh đi từ $-3 \\to -\\infty$).
            `;
        } else {
            realAxisSteps = `
                - Sắp xếp các cực và zero trên trục thực từ phải sang trái: $z_1 = -1 > -${pNear} > -${pFar}$. <br>
                - Áp dụng quy tắc: <i>đoạn trên trục thực thuộc QĐNS khi tổng số cực và zero bên phải nó là số lẻ</i>: <br>
                &nbsp;&nbsp;• $(-1,\\; +\\infty)$: có $0$ điểm bên phải (chẵn $\\to$ không thuộc QĐNS). <br>
                &nbsp;&nbsp;• $[-${pNear},\\; -1]$: có $1$ điểm bên phải ($-1$, lẻ $\\to$ <b>thuộc QĐNS</b>, nhánh đi từ $-${pNear} \\to -1$). <br>
                &nbsp;&nbsp;• $[-${pFar},\\; -${pNear}]$: có $2$ điểm bên phải (chẵn $\\to$ không thuộc QĐNS). <br>
                &nbsp;&nbsp;• $(-\\infty,\\; -${pFar}]$: có $3$ điểm bên phải (lẻ $\\to$ <b>thuộc QĐNS</b>, nhánh đi từ $-${pFar} \\to -\\infty$).
            `;
        }

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-blue-100 text-blue-800 px-2 py-0.5 rounded mb-2">Dạng 1a • Đề gốc • ${feedbackLabel}</span><br>
                Cho hệ thống ${feedbackLabel.toLowerCase()} như hình sau (với $X = ${X}$):
                ${blockDiagram}
                a. Xác định phương trình đặc tính của hệ. <br>
                b. Tính góc xuất phát của tiệm cận. <br>
                c. Tính giao điểm của QĐNS với trục ảo. <br>
                d. Vẽ QĐNS của hệ thống, hệ trên ổn định với $K$ bằng bao nhiêu?
            `,
            solution: `
                <div class="step-box">
                    <b>a. Phương trình đặc tính của hệ:</b> <br>
                    ${stepAIntro}
                    Phương trình đặc tính vòng kín có dạng $1 + G_{ho}(s) = 0$:
                    $$ 1 + \\frac{K(s + 1)}{(s + 3)(s + ${X})} = 0 $$
                    Quy đồng mẫu số $(s + 3)(s + ${X}) \\ne 0$ và khai triển:
                    $$ (s + 3)(s + ${X}) + K(s + 1) = 0 $$
                    $$ (s^2 + ${sumP}s + ${prodP}) + (Ks + K) = 0 $$
                    Gom nhóm theo lũy thừa giảm dần của $s$:
                    $$ s^2 + (${sumP} + K)s + (${prodP} + K) = 0 $$
                </div>
                <div class="step-box">
                    <b>b. Tính góc xuất phát của tiệm cận:</b> <br>
                    Từ hàm truyền hở $G_{ho}(s) = \\frac{K(s + 1)}{(s + 3)(s + ${X})}$: <br>
                    - Số điểm cực (nghiệm mẫu $= 0$): $n = 2$ gồm $p_1 = -3,\\; p_2 = -${X}$. <br>
                    - Số điểm zero (nghiệm tử $= 0$): $m = 1$ gồm $z_1 = -1$. <br>
                    - Số đường tiệm cận của QĐNS: $n - m = 2 - 1 = 1$. <br>
                    - Công thức góc tiệm cận: $\\alpha_l = \\frac{(2l + 1)180^\\circ}{n - m}$ với $l = 0, 1, \\dots, n - m - 1$. <br>
                    Thay $n - m = 1$ và $l = 0$:
                    $$ \\alpha_0 = \\frac{(2 \\cdot 0 + 1)180^\\circ}{1} = 180^\\circ $$
                    Như vậy đường tiệm cận duy nhất nằm dọc theo nửa trục thực âm (hướng về $-\\infty$).
                </div>
                <div class="step-box">
                    <b>c. Tính giao điểm của QĐNS với trục ảo:</b> <br>
                    QĐNS cắt trục ảo khi phương trình đặc tính có nghiệm thuần ảo $s = j\\omega$ ($\\omega \\in \\mathbb{R}$). <br>
                    Thay $s = j\\omega$ (với $j^2 = -1$) vào $s^2 + (${sumP} + K)s + (${prodP} + K) = 0$:
                    $$ (j\\omega)^2 + (${sumP} + K)(j\\omega) + (${prodP} + K) = 0 $$
                    $$ \\big[(${prodP} + K) - \\omega^2\\big] + j\\big[\\omega(${sumP} + K)\\big] = 0 $$
                    Một số phức bằng $0$ khi cả phần thực và phần ảo đồng thời bằng $0$:
                    $$ \\begin{cases} ${prodP} + K - \\omega^2 = 0 & (1) \\\\ \\omega(${sumP} + K) = 0 & (2) \\end{cases} $$
                    Giải phương trình $(2)$: <br>
                    - Trường hợp 1: $${sumP} + K = 0 \\Rightarrow K = -${sumP} < 0$ (loại vì QĐNS xét $K > 0$). <br>
                    - Trường hợp 2: $\\omega = 0$, thay vào $(1) \\Rightarrow ${prodP} + K = 0 \\Rightarrow K = -${prodP} < 0$ (loại). <br>
                    <b>Kết luận:</b> Với $K > 0$, quỹ đạo nghiệm số <b>không cắt trục ảo</b>.
                </div>
                <div class="step-box">
                    <b>d. Vẽ QĐNS và xét tính ổn định theo $K$:</b> <br>
                    <i>Xác định các nhánh trên trục thực:</i> <br>
                    ${realAxisSteps}
                    ${rootLocusChart}
                    <div class="mt-3">
                        <b>Xét điều kiện ổn định bằng tiêu chuẩn Routh:</b> <br>
                        Lập bảng Routh cho phương trình đặc tính $s^2 + (${sumP} + K)s + (${prodP} + K) = 0$:
                        $$ \\begin{array}{c|cc} s^2 & 1 & ${prodP} + K \\\\ s^1 & ${sumP} + K & 0 \\\\ s^0 & ${prodP} + K & 0 \\end{array} $$
                        Theo tiêu chuẩn Routh, hệ ổn định khi và chỉ khi mọi phần tử ở cột 1 của bảng Routh đều dương:
                        $$ \\begin{cases} 1 > 0 \\text{ (luôn đúng)} \\\\ ${sumP} + K > 0 \\Rightarrow K > -${sumP} \\\\ ${prodP} + K > 0 \\Rightarrow K > -${prodP} \\end{cases} $$
                        Kết hợp với điều kiện $K > 0$ (và đối chiếu đồ thị thấy toàn bộ QĐNS nằm bên trái trục ảo), ta kết luận <b>hệ thống luôn ổn định với mọi $K > 0$</b>.
                    </div>
                </div>
            `
        };
    }
};
