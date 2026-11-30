async function request<T = any>(method: string, url: string, options: Record<string, any> = {}): Promise<T> {
  const fetcher = import.meta.server ? useRequestFetch() : $fetch
  const res = await fetcher<{ data: T }>(`/api${url}`, { method: method as any, ...options })
  return res.data
}

export const api = {
  get: <T = any>(url: string, params?: Record<string, any>) => request<T>('GET', url, { params }),
  post: <T = any>(url: string, body?: any) => request<T>('POST', url, { body }),
  put: <T = any>(url: string, body?: any) => request<T>('PUT', url, { body }),
  delete: <T = any>(url: string) => request<T>('DELETE', url),
}
