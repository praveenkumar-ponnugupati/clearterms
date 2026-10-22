// One adapter for every AI provider that speaks the OpenAI Chat Completions format
// (Gemini, OpenAI, Ollama, OpenRouter, Groq, ...). Each provider is just a preset:
// a base URL, a default model and how it handles JSON output.
// Works in the browser (window.ClearTermsLLM) and in Node (require('./llm-adapter')).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ClearTermsLLM = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // jsonMode: 'schema' = response_format json_schema, 'object' = response_format json_object,
  // 'none' = rely on the prompt alone. Model names change often; check them with listModels().
  const PRESETS = {
    gemini: {
      label: 'Google Gemini',
      baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai',
      model: 'gemini-3.5-flash',
      // Tried in order when the default model is overloaded, unavailable or out of free quota.
      fallbackModels: ['gemini-3.5-flash-lite'],
      jsonMode: 'schema',
      keyHelp: 'https://aistudio.google.com/apikey'
    },
    openai: {
      label: 'OpenAI',
      baseURL: 'https://api.openai.com/v1',
      model: 'gpt-5-mini',
      jsonMode: 'schema',
      keyHelp: 'https://platform.openai.com/api-keys'
    },
    ollama: {
      label: 'Ollama (runs on your computer, free)',
      baseURL: 'http://localhost:11434/v1',
      model: 'llama3.1',
      jsonMode: 'object',
      noKey: true,
      local: true // only reachable when ClearTerms runs on the same computer
    },
    openrouter: {
      label: 'OpenRouter',
      baseURL: 'https://openrouter.ai/api/v1',
      model: '',
      jsonMode: 'object',
      keyHelp: 'https://openrouter.ai/keys'
    }
  };

  class LLMError extends Error {
    constructor(message, { status = 0, kind = 'unknown', detail = '', retryAfterMs = 0, quotaExhausted = false } = {}) {
      super(message);
      this.name = 'LLMError';
      this.status = status; // HTTP status from the provider, 0 if no response
      this.kind = kind;     // 'auth' | 'rate_limit' | 'bad_request' | 'timeout' | 'network' | 'provider' | 'empty'
      this.detail = detail; // provider's own error text, for logs only (keys redacted)
      this.retryAfterMs = retryAfterMs;
      this.quotaExhausted = quotaExhausted; // a usage quota ran out (for example the free tier's daily limit): retrying soon will not help
    }
  }

  // Resolve a preset name plus overrides into a full config.
  function resolveConfig({ provider = 'gemini', baseURL, model, apiKey, jsonMode } = {}) {
    const preset = PRESETS[provider] || {};
    const config = {
      provider,
      baseURL: (baseURL || preset.baseURL || '').replace(/\/+$/, ''),
      model: model || preset.model || '',
      apiKey: apiKey || '',
      jsonMode: jsonMode || preset.jsonMode || 'none',
      noKey: Boolean(preset.noKey)
    };
    if (!config.baseURL) throw new LLMError('No AI service address is set.', { kind: 'bad_request' });
    if (!config.model) throw new LLMError('No AI model is set.', { kind: 'bad_request' });
    if (!config.apiKey && !config.noKey) throw new LLMError('No API key is set for the AI service.', { kind: 'auth' });
    return config;
  }

  function responseFormat(jsonMode, schema) {
    if (!schema || jsonMode === 'none') return undefined;
    if (jsonMode === 'object') return { type: 'json_object' };
    return { type: 'json_schema', json_schema: { name: schema.name, strict: true, schema: schema.schema } };
  }

  const redact = (text, key) => (key ? String(text).split(key).join('[key]') : String(text));

  async function request(config, path, init, timeoutMs, fetchImpl) {
    const doFetch = fetchImpl || fetch;
    let res;
    try {
      res = await doFetch(config.baseURL + path, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
          ...(init.headers || {})
        },
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (err) {
      if (err && (err.name === 'TimeoutError' || err.name === 'AbortError')) throw new LLMError('The AI took too long to reply.', { kind: 'timeout' });
      throw new LLMError('Could not reach the AI service.', { kind: 'network', detail: redact(err && err.message, config.apiKey) });
    }
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      // Some providers (Gemini) wrap the error object in an array.
      const error = (Array.isArray(body) ? body[0] : body || {}).error;
      const detail = (error && (error.message || JSON.stringify(error))) || `HTTP ${res.status}`;
      // Gemini answers a bad key with HTTP 400 ("API key not valid. Please pass a valid API key.").
      const badKey = res.status === 400 && /api[ _-]?key/i.test(detail);
      const kind = res.status === 401 || res.status === 403 || badKey ? 'auth' : res.status === 429 ? 'rate_limit' : res.status >= 400 && res.status < 500 ? 'bad_request' : 'provider';
      const message = kind === 'auth' ? 'The AI key was not accepted.'
        : kind === 'rate_limit' ? 'The AI service is busy or its usage limit was reached.'
        : kind === 'bad_request' ? 'The AI service rejected the request.'
        : 'The AI service could not answer just now.';
      const retryAfter = Number((res.headers && res.headers.get && res.headers.get('retry-after')) || 0);
      const quotaExhausted = kind === 'rate_limit' && /quota/i.test(detail);
      throw new LLMError(message, { status: res.status, kind, detail: redact(detail, config.apiKey), retryAfterMs: retryAfter > 0 ? Math.min(retryAfter, 30) * 1000 : 0, quotaExhausted });
    }
    return body;
  }

  // Retry rate limits, provider errors and network failures; never retry bad keys, bad requests or timeouts.
  const RETRYABLE = new Set(['rate_limit', 'provider', 'network']);
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

  async function withRetries(fn, retries, baseDelayMs) {
    for (let attempt = 0; ; attempt++) {
      try { return await fn(); }
      catch (err) {
        if (!(err instanceof LLMError) || !RETRYABLE.has(err.kind) || err.quotaExhausted || attempt >= retries) throw err;
        await sleep(err.retryAfterMs || Math.min(baseDelayMs * 2 ** attempt, 20000));
      }
    }
  }

  // Send a chat completion. Returns { text, usage, model, finishReason }.
  // schema: optional { name, schema } for JSON output.
  async function chatCompletion(options) {
    const { messages, schema, maxTokens = 8000, timeoutMs = 120000, fetchImpl, retries = 2, retryDelayMs = 1000 } = options;
    const config = resolveConfig(options);
    const payload = { model: config.model, messages, max_tokens: maxTokens };
    const format = responseFormat(config.jsonMode, schema);
    if (format) payload.response_format = format;
    // Backup models apply only to the preset's default model (or when the caller lists them),
    // so a model the user picked on purpose is never swapped silently.
    const preset = PRESETS[config.provider] || {};
    const fallbacks = options.fallbackModels || (config.model === preset.model ? preset.fallbackModels || [] : []);
    const models = [config.model, ...fallbacks.filter(m => m !== config.model)];
    let body;
    for (let i = 0; i < models.length; i++) {
      payload.model = models[i];
      try {
        body = await withRetries(() => request(config, '/chat/completions', { method: 'POST', body: JSON.stringify(payload) }, timeoutMs, fetchImpl), i === 0 ? retries : Math.min(retries, 1), retryDelayMs);
        break;
      } catch (err) {
        // Move on when this model is overloaded, missing, or out of quota (each model has its own free quota).
        const unavailable = err instanceof LLMError && (err.kind === 'provider' || err.status === 404 || err.quotaExhausted);
        if (!unavailable || i === models.length - 1) throw err;
      }
    }
    const choice = (body.choices && body.choices[0]) || {};
    const content = choice.message && choice.message.content;
    const text = typeof content === 'string' ? content
      : Array.isArray(content) ? content.map(part => part.text || '').join('') : '';
    if (!text.trim()) throw new LLMError('The AI returned an empty answer.', { kind: 'empty', detail: choice.finish_reason || '' });
    return { text, usage: body.usage || null, model: body.model || payload.model, finishReason: choice.finish_reason || null };
  }

  // List model IDs the key can use, to check a preset's default is still available.
  async function listModels(options) {
    const config = resolveConfig({ ...options, model: options.model || 'unused' });
    const body = await request(config, '/models', { method: 'GET' }, options.timeoutMs || 30000, options.fetchImpl);
    return (body.data || []).map(m => String(m.id || '').replace(/^models\//, '')).filter(Boolean).sort();
  }

  return { PRESETS, LLMError, resolveConfig, chatCompletion, listModels };
});
