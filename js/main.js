import { Type1Module } from './modules/type1_RootLocus.js';
import { Type2Module } from './modules/type2_PDController.js';
import { Type3Module } from './modules/type3_DiscreteZOH.js';

const modules = {
    type1: Type1Module,
    type2: Type2Module,
    type3: Type3Module
};

const problemEl = document.getElementById('problem-content');
const solutionEl = document.getElementById('solution-content');
const solutionPlaceholderEl = document.getElementById('solution-placeholder');
const toggleBtn = document.getElementById('btn-toggle-solution');
const type1VariantWrapper = document.getElementById('type1-variant-wrapper');
const type1VariantSelect = document.getElementById('type1-variant');
const type1FeedbackSelect = document.getElementById('type1-feedback');
const type2VariantWrapper = document.getElementById('type2-variant-wrapper');
const type2VariantSelect = document.getElementById('type2-variant');
const type2FeedbackSelect = document.getElementById('type2-feedback');
const type3VariantWrapper = document.getElementById('type3-variant-wrapper');
const type3VariantSelect = document.getElementById('type3-variant');

let isSolutionVisible = false;

function renderMath(container) {
    if (window.renderMathInElement && container) {
        window.renderMathInElement(container, {
            delimiters: [
                { left: "$$", right: "$$", display: true },
                { left: "$", right: "$", display: false }
            ],
            throwOnError: false
        });
    }
}

function updateSolutionVisibility(visible) {
    isSolutionVisible = visible;
    solutionEl.classList.toggle('hidden', !visible);
    solutionPlaceholderEl.classList.toggle('hidden', visible);
    toggleBtn.textContent = visible ? '🙈 Ẩn lời giải' : '👁️ Hiện lời giải';
    toggleBtn.setAttribute('aria-expanded', String(visible));
}

function syncVariantSelector(selectedType) {
    if (type1VariantWrapper) {
        type1VariantWrapper.classList.toggle('hidden', selectedType !== 'type1');
    }
    if (type2VariantWrapper) {
        type2VariantWrapper.classList.toggle('hidden', selectedType !== 'type2');
    }
    if (type3VariantWrapper) {
        type3VariantWrapper.classList.toggle('hidden', selectedType !== 'type3');
    }
}

function generateProblem() {
    const selectedType = document.querySelector('input[name="problemType"]:checked').value;
    syncVariantSelector(selectedType);
    const module = modules[selectedType];

    // 1. Sinh tham số ngẫu nhiên (truyền biến thể tương ứng cho từng câu)
    let options = {};
    if (selectedType === 'type1' && type1VariantSelect) {
        options = {
            variant: type1VariantSelect.value,
            feedback: type1FeedbackSelect ? type1FeedbackSelect.value : 'auto'
        };
    } else if (selectedType === 'type2' && type2VariantSelect) {
        options = {
            variant: type2VariantSelect.value,
            feedback: type2FeedbackSelect ? type2FeedbackSelect.value : 'auto'
        };
    } else if (selectedType === 'type3' && type3VariantSelect) {
        options = { variant: type3VariantSelect.value };
    }
    const params = module.generate(options);

    // 2. Chuyển vào hàm giải để xuất chuỗi HTML chứa cấu trúc LaTeX
    const result = module.solve(params);

    // 3. Gắn vào DOM và mặc định ẩn lời giải cho đề mới
    problemEl.innerHTML = result.problem;
    solutionEl.innerHTML = result.solution;
    updateSolutionVisibility(false);

    // 4. Render công thức Toán học chỉ trong 2 vùng nội dung
    renderMath(problemEl);
    renderMath(solutionEl);
}

// Bắt sự kiện
document.getElementById('btn-generate').addEventListener('click', generateProblem);
document.getElementById('module-selector').addEventListener('change', generateProblem);
toggleBtn.addEventListener('click', () => updateSolutionVisibility(!isSolutionVisible));

// Đảm bảo chạy sau khi KaTeX (defer) đã tải xong, tránh race condition
if (document.readyState === 'complete') {
    generateProblem();
} else {
    window.addEventListener('load', generateProblem);
}