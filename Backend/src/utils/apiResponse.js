export function ok(res, data, status = 200) {
  return res.status(status).json({
    success: true,
    data,
  })
}

export function fail(res, code, message, status = 400, details) {
  const body = {
    success: false,
    error: { code, message },
  }
  if (details !== undefined) body.error.details = details
  return res.status(status).json(body)
}
