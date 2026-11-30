import { randomInt } from '../mathUtils.js';
import { Variant1a } from './type1/variant1a_ExamOriginal.js';
import { Variant1b } from './type1/variant1b_Circle.js';
import { Variant2 } from './type1/variant2_ThreeRealPoles.js';
import { Variant3 } from './type1/variant3_ThreePolesOneZero.js';
import { Variant4 } from './type1/variant4_ComplexPoles.js';
import { Variant5 } from './type1/variant5_FourthOrder.js';
import { Variant6 } from './type1/variant6_FourPolesOneZero.js';
import { Variant7 } from './type1/variant7_FourPolesComplexOneZero.js';

const VARIANT_MAP = {
    '1a': Variant1a,
    '1b': Variant1b,
    '2': Variant2,
    '3': Variant3,
    '4': Variant4,
    '5': Variant5,
    '6': Variant6,
    '7': Variant7
};

const VARIANT_KEYS = Object.keys(VARIANT_MAP);

export const Type1Module = {
    id: 'type1',
    generate(options = {}) {
        const key = options.variant && VARIANT_MAP[options.variant]
            ? options.variant
            : VARIANT_KEYS[randomInt(0, VARIANT_KEYS.length - 1)];

        const feedbackMode = options.feedback === 'unity' || options.feedback === 'non-unity'
            ? options.feedback
            : (randomInt(0, 1) === 0 ? 'non-unity' : 'unity');

        return {
            ...VARIANT_MAP[key].generate(),
            feedbackMode
        };
    },

    solve(params) {
        const handler = VARIANT_MAP[params.variant] || Variant1a;
        return handler.solve(params);
    }
};
