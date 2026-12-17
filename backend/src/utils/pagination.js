/**
 * Standard Paginated Response Helper (ADR-003)
 * Provides 100% backward compatibility for clients reading `res.data.data`
 * while exposing standard pagination metadata.
 */
const formatPaginatedResponse = (data, total, limit = 50, offset = 0) => {
  const parsedLimit = parseInt(limit, 10) || 50;
  const parsedOffset = parseInt(offset, 10) || 0;
  const page = Math.floor(parsedOffset / parsedLimit) + 1;
  const totalPages = Math.ceil(total / parsedLimit) || 1;
  const hasMore = parsedOffset + data.length < total;

  return {
    success: true,
    data,
    pagination: {
      total,
      page,
      limit: parsedLimit,
      offset: parsedOffset,
      totalPages,
      hasMore,
    },
  };
};

module.exports = {
  formatPaginatedResponse,
};
