import { randomInt } from '../mathUtils.js';
import { Variant2a } from './type2/variant2a_ExamOriginal.js';
import { Variant2b } from './type2/variant2b_PDIntegralPlant.js';
import { Variant2c } from './type2/variant2c_PIFirstOrder.js';
import { Variant2d } from './type2/variant2d_PIDSecondOrder.js';
import { Variant2e } from './type2/variant2e_LeadCompensator.js';
import { Variant2f } from './type2/variant2f_LagCompensator.js';
import { Variant2g } from './type2/variant2g_PDZetaKv.js';

const VARIANT_MAP = {
    '2a': Variant2a,
    '2b': Variant2b,
    '2c': Variant2c,
    '2d': Variant2d,
    '2e': Variant2e,
    '2f': Variant2f,
    '2g': Variant2g
};

const VARIANT_KEYS = Object.keys(VARIANT_MAP);

export const Type2Module = {
    id: 'type2',
    generate(options = {}) {
        const key = options.variant && VARIANT_MAP[options.variant]
            ? options.variant
            : VARIANT_KEYS[randomInt(0, VARIANT_KEYS.length - 1)];

        const feedbackMode = options.feedback === 'unity' || options.feedback === 'non-unity'
            ? options.feedback
            : (randomInt(0, 1) === 0 ? 'unity' : 'non-unity');

        const Kh = feedbackMode === 'non-unity' ? randomInt(2, 4) : 1;

        return {
            ...VARIANT_MAP[key].generate(),
            feedbackMode,
            Kh
        };
    },

    solve(params) {
        const handler = VARIANT_MAP[params.variant] || Variant2a;
        return handler.solve(params);
    }
};
