const DEFAULT_LIMIT = 9;
const MAX_LIMIT = 50;

/**
 * Parses ?page= & ?limit= query params and returns a ready-to-use
 * pagination object plus the skip count for Mongo.
 */
export function getPagination(query) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  return { page, limit, skip: (page - 1) * limit };
}

export function buildPaginationMeta({ page, limit, total }) {
  return {
    page,
    limit,
    total,
    totalPages: Math.max(Math.ceil(total / limit), 1),
  };
}

export default { getPagination, buildPaginationMeta };
