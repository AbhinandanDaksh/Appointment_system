import { apiClient } from './client'


export function fetchSlots(params = {}) {
  return apiClient.get('/slots', {
    params: {
      status: params.status,
      fromDate: params.fromDate,
      toDate: params.toDate,
      page: params.page,
      pageSize: params.pageSize,
    },
  })
}
