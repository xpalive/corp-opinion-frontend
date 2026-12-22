import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'

// 后端统一返回，这里 T 就是业务数据类型
export interface ResponseData<T> {
  code: number
  data: T
  msg: string
}

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
})

service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// 拦截器只做校验，返回完整 AxiosResponse
// 这里只是通用壳，只能 unknown，不绑定业务 T
service.interceptors.response.use(
  (response: AxiosResponse) => {
    if (response.data instanceof Blob) {
      return response
    }
    const res = response.data as ResponseData<unknown>
    if (res.code !== 200) {
      if (res.code === 401) {
        localStorage.removeItem('token')
      }
      return Promise.reject(new Error(res.msg || '请求异常'))
    }
    return response
  },
  (error) => {
    console.error('http error:', error)
    return Promise.reject(error)
  },
)

// get
export function get<T>(
  url: string,
  params?: unknown,
  config?: Omit<InternalAxiosRequestConfig, 'params'>,
): Promise<T> {
  return service.get(url, { params, ...config }).then((resp) => resp.data?.data as T)
}
// post
export function post<T>(
  url: string,
  data?: unknown,
  config?: Partial<Omit<InternalAxiosRequestConfig, 'data'>>,
): Promise<T> {
  return service.post(url, data, config).then((resp) => resp.data?.data as T)
}

// put
export function put<T>(
  url: string,
  data?: unknown,
  config?: Omit<InternalAxiosRequestConfig, 'data'>,
): Promise<T> {
  return service.put(url, data, config).then((resp) => resp.data?.data as T)
}
// delete
export function del<T>(
  url: string,
  data?: unknown,
  config?: Omit<InternalAxiosRequestConfig, 'data'>,
): Promise<T> {
  return service.delete(url, { data, ...config }).then((resp) => resp.data?.data as T)
}

// 上传：FormData
export function upload<T>(
  url: string,
  formData: FormData,
  config?: Partial<Omit<InternalAxiosRequestConfig, 'data'>>,
): Promise<T> {
  return service.post(url, formData, config).then((resp) => resp.data?.data as T)
}

// 下载 blob，不经过 ResponseData 解析，responseType 固定 blob
export async function downloadBlob(
  url: string,
  data?: unknown,
  config?: Omit<InternalAxiosRequestConfig, 'data' | 'responseType'>,
): Promise<void> {
  const resp = await service.post(url, data, { ...config, responseType: 'blob' })
  const blob = resp.data
  const disposition = resp.headers['content-disposition']
  let fileName = 'file'
  if (disposition) {
    const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i)
    const match = disposition.match(/filename="?([^";]+)"?/)
    if (utf8Match) {
      fileName = decodeURIComponent(utf8Match[1])
    } else if (match) {
      fileName = match[1]
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = fileName
  a.click()
  URL.revokeObjectURL(a.href)
}
