export function buildDiscreteBlockSVG(gcLabel = 'Gc(z)', gLabel = 'G(s)', hLabel = null) {
    if (!gcLabel) {
        const svgHeight = hLabel ? 160 : 135;
        const feedbackSVG = hLabel
            ? `
                <circle cx="472" cy="48" r="3" fill="#1e293b"/>
                <polyline points="472,48 472,122 332,122" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-nogc-arrow)"/>
                <rect x="244" y="100" width="84" height="42" rx="4" fill="#a7f3d0" stroke="#1e293b" stroke-width="1.8"/>
                <text x="286" y="126" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="700">${hLabel}</text>
                <polyline points="244,122 94,122 94,66" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-nogc-arrow)"/>
                <text x="80" y="79" font-size="15" fill="#1e293b" font-weight="700">−</text>
            `
            : `
                <circle cx="472" cy="48" r="3" fill="#1e293b"/>
                <polyline points="472,48 472,108 94,108 94,66" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-nogc-arrow)"/>
                <text x="80" y="79" font-size="15" fill="#1e293b" font-weight="700">−</text>
            `;

        return `
            <div class="my-3 bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-x-auto">
                <svg viewBox="0 0 540 ${svgHeight}" class="w-full max-w-lg mx-auto block" role="img" aria-label="Sơ đồ khối hệ rời rạc">
                    <defs>
                        <marker id="t3-nogc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e293b"/>
                        </marker>
                    </defs>

                    <text x="20" y="34" font-size="13" fill="#0f172a" font-style="italic" font-weight="600">R(s)</text>
                    <line x1="20" y1="48" x2="76" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-nogc-arrow)"/>
                    <text x="68" y="40" font-size="13" fill="#1e293b" font-weight="700">+</text>

                    <circle cx="94" cy="48" r="15" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                    <line x1="84" y1="38" x2="104" y2="58" stroke="#1e293b" stroke-width="1.4"/>
                    <line x1="104" y1="38" x2="84" y2="58" stroke="#1e293b" stroke-width="1.4"/>

                    <line x1="109" y1="48" x2="150" y2="48" stroke="#1e293b" stroke-width="1.8"/>
                    <circle cx="150" cy="48" r="2.5" fill="#1e293b"/>
                    <line x1="150" y1="48" x2="184" y2="28" stroke="#1e293b" stroke-width="2"/>
                    <path d="M 168 26 Q 182 36 178 52" fill="none" stroke="#1e293b" stroke-width="1.2" marker-end="url(#t3-nogc-arrow)"/>
                    <text x="168" y="70" text-anchor="middle" font-size="13" fill="#0f172a" font-style="italic" font-weight="700">T</text>
                    <circle cx="190" cy="48" r="2.5" fill="#1e293b"/>
                    <line x1="190" y1="48" x2="232" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-nogc-arrow)"/>

                    <rect x="235" y="28" width="80" height="40" rx="4" fill="#fef08a" stroke="#1e293b" stroke-width="1.8"/>
                    <text x="275" y="53" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="700">ZOH</text>

                    <line x1="315" y1="48" x2="352" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-nogc-arrow)"/>
                    <rect x="355" y="28" width="80" height="40" rx="4" fill="#e0f2fe" stroke="#1e293b" stroke-width="1.8"/>
                    <text x="395" y="53" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="700">${gLabel}</text>

                    <line x1="435" y1="48" x2="516" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-nogc-arrow)"/>
                    <text x="494" y="34" font-size="13" fill="#0f172a" font-style="italic" font-weight="600">C(s)</text>

                    ${feedbackSVG}
                </svg>
            </div>
        `;
    }

    const svgHeight = hLabel ? 160 : 135;
    const feedbackSVG = hLabel
        ? `
            <circle cx="538" cy="48" r="3" fill="#1e293b"/>
            <polyline points="538,48 538,122 362,122" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
            <rect x="274" y="100" width="84" height="42" rx="4" fill="#a7f3d0" stroke="#1e293b" stroke-width="1.8"/>
            <text x="316" y="126" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="700">${hLabel}</text>
            <polyline points="274,122 94,122 94,66" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
            <text x="80" y="79" font-size="15" fill="#1e293b" font-weight="700">−</text>
        `
        : `
            <circle cx="538" cy="48" r="3" fill="#1e293b"/>
            <polyline points="538,48 538,108 94,108 94,66" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
            <text x="80" y="79" font-size="15" fill="#1e293b" font-weight="700">−</text>
        `;

    return `
        <div class="my-3 bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-x-auto">
            <svg viewBox="0 0 600 ${svgHeight}" class="w-full max-w-xl mx-auto block" role="img" aria-label="Sơ đồ khối hệ rời rạc Câu 3">
                <defs>
                    <marker id="t3-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e293b"/>
                    </marker>
                </defs>

                <!-- Ngõ vào R(s) -->
                <text x="20" y="34" font-size="13" fill="#0f172a" font-style="italic" font-weight="600">R(s)</text>
                <line x1="20" y1="48" x2="76" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
                <text x="68" y="40" font-size="13" fill="#1e293b" font-weight="700">+</text>

                <!-- Bộ so sánh -->
                <circle cx="94" cy="48" r="15" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                <line x1="84" y1="38" x2="104" y2="58" stroke="#1e293b" stroke-width="1.4"/>
                <line x1="104" y1="38" x2="84" y2="58" stroke="#1e293b" stroke-width="1.4"/>

                <!-- Khóa trích mẫu T -->
                <line x1="109" y1="48" x2="146" y2="48" stroke="#1e293b" stroke-width="1.8"/>
                <circle cx="146" cy="48" r="2.5" fill="#1e293b"/>
                <line x1="146" y1="48" x2="178" y2="28" stroke="#1e293b" stroke-width="2"/>
                <path d="M 164 26 Q 178 36 174 52" fill="none" stroke="#1e293b" stroke-width="1.2" marker-end="url(#t3-arrow)"/>
                <text x="163" y="70" text-anchor="middle" font-size="13" fill="#0f172a" font-style="italic" font-weight="700">T</text>
                <circle cx="184" cy="48" r="2.5" fill="#1e293b"/>
                <line x1="184" y1="48" x2="215" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
                ${hLabel ? '<text x="198" y="36" text-anchor="middle" font-size="11.5" fill="#334155" font-style="italic">e(k)</text>' : ''}

                <!-- Khối Gc(z) -->
                <rect x="218" y="28" width="76" height="40" rx="4" fill="${hLabel ? '#fed7aa' : '#ffffff'}" stroke="#1e293b" stroke-width="1.8"/>
                <text x="256" y="53" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="600">${gcLabel}</text>

                <!-- Tới ZOH -->
                <line x1="294" y1="48" x2="326" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
                ${hLabel ? '<text x="310" y="36" text-anchor="middle" font-size="11.5" fill="#334155" font-style="italic">u(k)</text>' : ''}
                <rect x="329" y="28" width="74" height="40" rx="4" fill="${hLabel ? '#fef08a' : '#ffffff'}" stroke="#1e293b" stroke-width="1.8"/>
                <text x="366" y="53" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="600">ZOH</text>

                <!-- Tới G(s) -->
                <line x1="403" y1="48" x2="435" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
                <rect x="438" y="28" width="72" height="40" rx="4" fill="${hLabel ? '#e0f2fe' : '#ffffff'}" stroke="#1e293b" stroke-width="1.8"/>
                <text x="474" y="53" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="600">${gLabel}</text>

                <!-- Ngõ ra C(s) -->
                <line x1="510" y1="48" x2="578" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
                <text x="556" y="34" font-size="13" fill="#0f172a" font-style="italic" font-weight="600">C(s)</text>

                <!-- Nhánh hồi tiếp -->
                ${feedbackSVG}
            </svg>
        </div>
    `;
}
