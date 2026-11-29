export function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function round(value, decimals = 3) {
    const rounded = Number(Number(value).toFixed(decimals));
    return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatSign(val) {
    return val >= 0 ? `+ ${val}` : `- ${Math.abs(val)}`;
}