export function buildDiscreteBlockSVG(gcLabel = 'Gc(z)', gLabel = 'G(s)') {
    return `
        <div class="my-3 bg-slate-50 border border-slate-200 rounded-lg p-3 overflow-x-auto">
            <svg viewBox="0 0 600 135" class="w-full max-w-xl mx-auto block" role="img" aria-label="Sơ đồ khối hệ rời rạc Câu 3">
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

                <!-- Khối Gc(z) -->
                <rect x="218" y="28" width="76" height="40" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                <text x="256" y="53" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="600">${gcLabel}</text>

                <!-- Tới ZOH -->
                <line x1="294" y1="48" x2="326" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
                <rect x="329" y="28" width="74" height="40" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                <text x="366" y="53" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="600">ZOH</text>

                <!-- Tới G(s) -->
                <line x1="403" y1="48" x2="435" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
                <rect x="438" y="28" width="72" height="40" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="1.8"/>
                <text x="474" y="53" text-anchor="middle" font-size="13.5" fill="#0f172a" font-style="italic" font-weight="600">${gLabel}</text>

                <!-- Ngõ ra C(s) -->
                <line x1="510" y1="48" x2="578" y2="48" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
                <text x="556" y="34" font-size="13" fill="#0f172a" font-style="italic" font-weight="600">C(s)</text>

                <!-- Hồi tiếp âm đơn vị -->
                <circle cx="538" cy="48" r="3" fill="#1e293b"/>
                <polyline points="538,48 538,108 94,108 94,66" fill="none" stroke="#1e293b" stroke-width="1.8" marker-end="url(#t3-arrow)"/>
                <text x="80" y="79" font-size="15" fill="#1e293b" font-weight="700">−</text>
            </svg>
        </div>
    `;
}
