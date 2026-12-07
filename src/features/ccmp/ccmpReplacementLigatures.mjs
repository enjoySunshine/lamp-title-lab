import { ContextParams } from '../../tokenizer.mjs';
import applySubstitution from '../applySubstitution.mjs';

// @TODO: use commonFeatureUtils.js for reduction of code duplication
// once #564 has been merged.

/**
 * Update context params
 * @param {any} tokens a list of tokens
 * @param {number} index current item index
 */
function getContextParams(tokens, index) {
    const context = tokens.map(token => token.activeState.value);
    return new ContextParams(context, index || 0);
}

/**
 * Resolve the scripts under which ccmp lookups should be queried.
 *
 * ccmp is a script-independent composition/decomposition feature, but in a
 * GSUB table its lookups are attached to concrete script records. We only
 * consider scripts that were actually enabled for this shaping run (tracked
 * in featuresTags), so that a script-specific ccmp lookup of another script
 * cannot touch the current glyph stream. When no script-level tag is enabled
 * (for example callers that only request the generic ccmp pipeline), the
 * font's default script is used, matching the historical 'DFLT' behaviour.
 * @return {string[]} enabled script tags exposing a ccmp feature
 */
function getCcmpScripts() {
    const font = this.query && this.query.font;
    const gsub = font && font.tables && font.tables.gsub;
    if (!gsub || !gsub.scripts) return [];
    const enabledScripts = Object.keys(this.featuresTags || {})
        .filter(script => (this.featuresTags[script] || []).indexOf('ccmp') !== -1)
        .map(script => script.toLowerCase());
    const scripts = [];
    for (let i = 0; i < gsub.scripts.length; i++) {
        const record = gsub.scripts[i];
        const tag = record.tag;
        const lowerTag = tag.toLowerCase();
        const langSys = record.script && record.script.defaultLangSys;
        const featureIndexes = langSys ? langSys.featureIndexes : [];
        const hasCcmp = featureIndexes.some(index => gsub.features[index] &&
            gsub.features[index].tag === 'ccmp');
        if (!hasCcmp) continue;
        const enabled = enabledScripts.length === 0 ?
            lowerTag === 'dflt' : enabledScripts.indexOf(lowerTag) !== -1;
        if (enabled && scripts.indexOf(tag) === -1) scripts.push(tag);
    }
    return scripts;
}

/**
 * Apply ccmp replacement ligatures to a context range
 * @param {ContextRange} range a range of tokens
 */
function ccmpReplacementLigatures(range) {
    const tag = 'ccmp';
    const scripts = getCcmpScripts.call(this);
    const tokens = this.tokenizer.getRangeTokens(range);
    const contextParams = getContextParams(tokens);
    for(let index = 0; index < contextParams.context.length; index++) {
        contextParams.setCurrentIndex(index);
        for(let s = 0; s < scripts.length; s++) {
            const script = scripts[s];
            if (!this.query.getFeature({tag, script, contextParams})) {
                continue;
            }
            const substitutions = this.query.lookupFeature({
                tag, script, contextParams
            });
            if (substitutions && substitutions.length) {
                for(let i = 0; i < substitutions.length; i++) {
                    applySubstitution(substitutions[i], tokens, index);
                }
            }
        }
    }
}

export default ccmpReplacementLigatures;
