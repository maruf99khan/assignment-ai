/** Consistent JSON envelope for every successful response. */
export const ok = (res, data, status = 200, meta) =>
  res.status(status).json({ success: true, data, ...(meta ? { meta } : {}) });

export const created = (res, data) => ok(res, data, 201);

/** 204 with no body (cleanest for deletes). */
export const noContent = (res) => res.status(204).end();

export default { ok, created, noContent };
