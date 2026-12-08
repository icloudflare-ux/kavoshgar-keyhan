// Never log raw SDK errors: their message/stack may contain request or key data.
export function safeAIDiagnostic(error: unknown) {
  const value = error && typeof error === 'object' ? error as Record<string, unknown> : {};
  const status = typeof value.status === 'number' && Number.isInteger(value.status) && value.status >= 400 && value.status <= 599 ? value.status : null;
  const category = value.name === 'AbortError' || value.name === 'TimeoutError' || status === 408 || status === 504
    ? 'timeout'
    : status === 400 ? 'provider_invalid_request'
    : status === 401 || status === 403 ? 'provider_auth_or_permission'
    : status === 404 ? 'provider_model_or_resource_not_found'
    : status === 429 ? 'provider_quota_or_rate_limit'
    : status !== null && status >= 500 ? 'provider_unavailable'
    : 'provider_network_or_unknown';
  return { providerStatus: status, category };
}
