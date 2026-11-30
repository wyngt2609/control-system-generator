import { randomInt } from '../mathUtils.js';
import { Variant3a } from './type3/variant3a_ExamOriginal.js';
import { Variant3b } from './type3/variant3b_FirstOrderDelay.js';
import { Variant3c } from './type3/variant3c_TwoRealPoles.js';
import { Variant3d } from './type3/variant3d_NonUnityDelay.js';
import { Variant3e } from './type3/variant3e_DiffEqDoubleIntegrator.js';

const VARIANT_MAP = {
    '3a': Variant3a,
    '3b': Variant3b,
    '3c': Variant3c,
    '3d': Variant3d,
    '3e': Variant3e
};

const VARIANT_KEYS = Object.keys(VARIANT_MAP);

export const Type3Module = {
    id: 'type3',
    generate(options = {}) {
        const key = options.variant && VARIANT_MAP[options.variant]
            ? options.variant
            : VARIANT_KEYS[randomInt(0, VARIANT_KEYS.length - 1)];

        return VARIANT_MAP[key].generate();
    },

    solve(params) {
        const handler = VARIANT_MAP[params.variant] || Variant3a;
        return handler.solve(params);
    }
};
