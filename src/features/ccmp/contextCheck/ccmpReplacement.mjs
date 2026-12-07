function ccmpReplacementStartCheck(contextParams) {
    // ccmp applies to standalone glyphs as well: a single character can
    // decompose into several glyphs (for example إ into a stem and a hook),
    // so the ccmp range must open even when the whole context is one char.
    return contextParams.index === 0;
}

function ccmpReplacementEndCheck(contextParams) {
    return contextParams.index === contextParams.context.length - 1;
}

export default {
    startCheck: ccmpReplacementStartCheck,
    endCheck: ccmpReplacementEndCheck
};
