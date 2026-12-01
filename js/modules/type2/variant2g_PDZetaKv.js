import { randomInt, round, formatSign } from '../../mathUtils.js';
import { buildControllerBlockSVG } from './controllerHelpers.js';

export const Variant2g = {
    key: '2g',
    generate() {
        const p = [5, 10, 12, 15, 20][randomInt(0, 4)];
        const K = p * randomInt(4, 12);
        const zeta = [0.5, 0.6, 0.7, 0.707, 0.8][randomInt(0, 4)];
        const KvTarget = [200, 400, 600, 800, 1000, 1200][randomInt(0, 5)];
        return {
            variant: '2g',
            K,
            p,
            zeta,
            KvTarget
        };
    },
    solve({ K, p, zeta, KvTarget, feedbackMode = 'unity', Kh = 1 }) {
        const isUnity = feedbackMode === 'unity' || Kh === 1;
        const kTotal = K * Kh;

        // Bước 1: Tìm Kp từ hệ số vận tốc Kv* = (K * Kh * Kp) / p
        const KpExact = (p * KvTarget) / kTotal;
        const Kp = round(KpExact, 3);

        // Bước 2: Từ PTĐT s^2 + (p + K*Kh*Kd)s + K*Kh*Kp = 0 => wn = sqrt(K*Kh*Kp) = sqrt(p*Kv*)
        const wnSq = round(p * KvTarget, 3);
        const wnExact = Math.sqrt(p * KvTarget);
        const wn = round(wnExact, 3);

        // Bước 3: Đồng nhất hệ số s^1: p + K*Kh*Kd = 2*zeta*wn => Kd = (2*zeta*wn - p) / (K*Kh)
        const twoZetaWn = round(2 * zeta * wn, 3);
        const Kd = round((twoZetaWn - p) / kTotal, 3);

        const hLabel = isUnity ? null : `H(s) = ${Kh}`;
        const feedbackLabel = isUnity ? 'Hồi tiếp âm đơn vị' : `Hồi tiếp âm (H = ${Kh})`;
        const blockDiagram = buildControllerBlockSVG('Gc (PD)', `${K}`, `s(s + ${p})`, hLabel);

        return {
            problem: `
                <span class="inline-block text-xs font-semibold bg-sky-100 text-sky-800 px-2 py-0.5 rounded mb-2">Dạng 2g • Bộ PD theo chỉ tiêu (ζ, Kᵥ*) • ${feedbackLabel}</span><br>
                Cho hệ thống điều khiển ${feedbackLabel.toLowerCase()} có cấu trúc như hình sau:
                ${blockDiagram}
                Bộ điều khiển PD có dạng: $G_C(s) = K_P + K_D s$. <br>
                Hãy xác định $K_P$ và $K_D$ sao cho hệ thống sau khi hiệu chỉnh thỏa mãn: <br>
                - Hệ số tắt dần: $\\zeta = ${zeta}$ <br>
                - Hệ số vận tốc sau hiệu chỉnh: $K_v^* = ${KvTarget}$ <br>
                Viết hàm truyền của bộ điều khiển PD sau khi thiết kế.
            `,
            solution: `
                <div class="step-box">
                    <b>Bước 1: Tìm $K_P$ từ yêu cầu hệ số vận tốc $K_v^* = ${KvTarget}$</b> <br>
                    Hàm truyền hệ hở sau khi hiệu chỉnh:
                    $$ G_{ho}(s) = G_C(s)G(s)${isUnity ? '' : 'H(s)'} = (K_P + K_D s)\\frac{${kTotal}}{s(s + ${p})} $$
                    Hệ số vận tốc của hệ thống sau khi hiệu chỉnh:
                    $$ K_v^* = \\lim_{s \\to 0} s\\,G_{ho}(s) = \\lim_{s \\to 0} (K_P + K_D s)\\frac{${kTotal}}{s + ${p}} = \\frac{${kTotal}\\,K_P}{${p}} $$
                    Theo đề bài $K_v^* = ${KvTarget}$:
                    $$ \\frac{${kTotal}\\,K_P}{${p}} = ${KvTarget} \\Rightarrow K_P = \\frac{${p} \\times ${KvTarget}}{${kTotal}} = ${Kp} $$
                </div>
                <div class="step-box">
                    <b>Bước 2: Lập phương trình đặc tính vòng kín và tính tần số tự nhiên $\\omega_n$</b> <br>
                    Phương trình đặc tính $1 + G_{ho}(s) = 0$:
                    $$ 1 + (K_P + K_D s)\\frac{${kTotal}}{s(s + ${p})} = 0 \\Leftrightarrow s^2 + (${p} + ${kTotal}K_D)s + ${kTotal}K_P = 0 \\quad (1) $$
                    Đồng nhất với phương trình đặc tính bậc 2 chuẩn $s^2 + 2\\zeta\\omega_n s + \\omega_n^2 = 0 \\quad (2)$:
                    $$ \\omega_n^2 = ${kTotal}K_P = ${wnSq} \\Rightarrow \\omega_n = \\sqrt{${wnSq}} \\approx ${wn} \\text{ rad/s} $$
                </div>
                <div class="step-box">
                    <b>Bước 3: Tìm $K_D$ từ hệ số tắt dần $\\zeta = ${zeta}$</b> <br>
                    Đồng nhất hệ số của $s^1$ giữa $(1)$ và $(2)$:
                    $$ ${p} + ${kTotal}K_D = 2\\zeta\\omega_n = 2 \\times ${zeta} \\times ${wn} \\approx ${twoZetaWn} $$
                    $$ \\Rightarrow K_D = \\frac{${twoZetaWn} - ${p}}{${kTotal}} \\approx ${Kd} $$
                    Vậy hàm truyền của bộ điều khiển PD sau khi thiết kế là:
                    $$ G_C(s) = ${Kp} ${formatSign(Kd)}s $$
                </div>
            `
        };
    }
};
