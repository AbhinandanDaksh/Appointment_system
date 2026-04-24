export function createSlotService(slotRepo) {
  return {
    async list(query) {
      
      const status = query.status
      const fromDate = query.fromDate
      const toDate = query.toDate

     
      const page = Number(query.page) || 1
      const pageSize = Number(query.pageSize) || 20

      const limit = pageSize
      const offset = (page - 1) * pageSize

      
      const items = await slotRepo.list({
        status,
        fromDate,
        toDate,
        limit,
        offset,
      })

      const total = await slotRepo.count({
        status,
        fromDate,
        toDate,
      })

      return {
        items,
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize) || 1,
      }
    },
  }
}