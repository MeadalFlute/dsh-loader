function object(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
        ? value : undefined;
}
/** 标识只用于精确定位已验证消息，不从标识附近推断 schema。 */
export function responsesToolMarker(id) {
    return `[dsh-responses-tools:${id}]`;
}
function fail(reason) {
    throw new Error(`dsh-loader: Responses additional_tools 映射失败：${reason}`);
}
function count(text, marker) {
    return text.split(marker).length - 1;
}
function markerCounts(value) {
    const counts = new Map();
    for (const [marker] of JSON.stringify(value).matchAll(/\[dsh-responses-tools:[a-zA-Z0-9_-]{1,128}\]/g)) {
        counts.set(marker, (counts.get(marker) ?? 0) + 1);
    }
    return counts;
}
function contentText(value, type) {
    if (!Array.isArray(value) || value.length !== 1) {
        return undefined;
    }
    const block = object(value[0]);
    return block?.type === type && typeof block.text === 'string' ? block.text : undefined;
}
/** 每次 llm/stream 独享一份映射；重试复用已验证的 input，不能跨请求继承。 */
export class ResponsesToolProjection {
    records;
    projectedInputs = new Map();
    preferTopLevel;
    /** 快照并验证可信来源，后续重试不再读取可变插件状态。 */
    constructor(messages, records, options = {}) {
        this.records = structuredClone(records);
        this.preferTopLevel = options.preferTopLevel === true;
        const ids = new Set();
        const messageIds = new Set();
        const markers = markerCounts(messages);
        const byId = new Map();
        const duplicateIds = new Set();
        for (const value of messages) {
            const message = object(value);
            if (!message) {
                continue;
            }
            if (byId.has(message.id)) {
                duplicateIds.add(message.id);
            }
            byId.set(message.id, message);
        }
        for (const record of this.records) {
            const { addition, messageId, sourceKind, text } = record;
            if (addition.version !== 1 || !/^[a-zA-Z0-9_-]{1,128}$/.test(addition.id)) {
                fail('声明版本或标识无效');
            }
            if (ids.has(addition.id) || messageIds.has(messageId)) {
                fail(`重复声明 ${addition.id}`);
            }
            ids.add(addition.id);
            messageIds.add(messageId);
            const message = byId.get(messageId);
            const source = object(message?.source);
            if (duplicateIds.has(messageId) || message?.role !== 'user' || source?.kind !== sourceKind
                || JSON.stringify(source.responsesToolAddition) !== JSON.stringify(addition)
                || contentText(message.content, 'text') !== text) {
                fail(`来源或完整内容不匹配 ${addition.id}`);
            }
            const marker = responsesToolMarker(addition.id);
            if (count(text, marker) !== 1 || markers.get(marker) !== 1) {
                fail(`声明标识缺失或重复 ${addition.id}`);
            }
            const names = new Set();
            if (!Array.isArray(addition.tools) || !addition.tools.length) {
                fail(`空声明 ${addition.id}`);
            }
            for (const tool of addition.tools) {
                if (tool.type !== 'function' || !tool.name || typeof tool.description !== 'string'
                    || !object(tool.parameters) || tool.strict !== false || names.has(tool.name)) {
                    fail(`工具定义无效 ${addition.id}`);
                }
                names.add(tool.name);
            }
        }
    }
    /** 原位置替换声明，保留其它参数；已验证的输出允许原样重试。 */
    rewrite(body) {
        let parsed;
        try {
            parsed = JSON.parse(body);
        }
        catch {
            return fail('请求体不是 JSON');
        }
        const request = object(parsed);
        if (!request || !Array.isArray(request.input)) {
            fail('Responses 请求缺少 input 数组');
        }
        const topLevel = new Set();
        if (this.preferTopLevel && Array.isArray(request.tools)) {
            for (const value of request.tools) {
                const tool = object(value);
                if (tool?.type === 'function' && typeof tool.name === 'string') {
                    topLevel.add(tool.name);
                }
            }
        }
        const topLevelKey = JSON.stringify([...topLevel].sort());
        const inputKey = JSON.stringify(request.input);
        const known = this.projectedInputs.get(inputKey);
        if (known?.has(topLevelKey)) {
            return body;
        }
        if (known) {
            fail('已转换的 input 与当前顶层工具不匹配');
        }
        const input = [...request.input];
        const markers = markerCounts(input);
        const positions = new Map();
        input.forEach((value, index) => {
            const message = object(value);
            if (message?.role !== 'user' || (message.type !== undefined && message.type !== 'message')) {
                return;
            }
            const text = typeof message.content === 'string' ? message.content : contentText(message.content, 'input_text');
            if (text !== undefined) {
                positions.set(text, index);
            }
        });
        let previousIndex = -1;
        const omitted = new Set();
        for (const record of this.records) {
            const marker = responsesToolMarker(record.addition.id);
            if (markers.get(marker) !== 1) {
                fail(`input 标识缺失或重复 ${record.addition.id}`);
            }
            const index = positions.get(record.text);
            if (index === undefined || index <= previousIndex) {
                fail(`input 内容或顺序不匹配 ${record.addition.id}`);
            }
            previousIndex = index;
            const tools = record.addition.tools.filter(tool => !topLevel.has(tool.name));
            if (tools.length > 0) {
                input[index] = { type: 'additional_tools', role: 'developer', tools };
            }
            else {
                omitted.add(index);
            }
        }
        const projected = omitted.size === 0 ? input : input.filter((_, index) => !omitted.has(index));
        const projectedKey = JSON.stringify(projected);
        const scopes = this.projectedInputs.get(projectedKey) ?? new Set();
        scopes.add(topLevelKey);
        this.projectedInputs.set(projectedKey, scopes);
        return JSON.stringify({ ...request, input: projected });
    }
}
//# sourceMappingURL=responses-tools.js.map