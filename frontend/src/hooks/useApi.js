import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

/**
 * useApi — lightweight wrapper for one-off API calls (mutations).
 * For data fetching with caching, use React Query directly.
 *
 * @param {Function} apiFn  - async function to call
 * @param {object}   options
 * @param {string}   options.successMessage - toast shown on success
 * @param {string}   options.errorMessage   - fallback toast on error
 * @param {Function} options.onSuccess      - callback with response data
 *
 * @returns {{ execute, loading, error, data }}
 */
export function useApi(apiFn, options = {}) {
  const { successMessage, errorMessage, onSuccess } = options;

  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [data,    setData]    = useState(null);

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const result = await apiFn(...args);
        setData(result);
        if (successMessage) toast.success(successMessage);
        if (onSuccess) onSuccess(result);
        return result;
      } catch (err) {
        const message =
          err?.response?.data?.message || errorMessage || 'Something went wrong';
        setError(message);
        toast.error(message);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiFn, successMessage, errorMessage, onSuccess]
  );

  return { execute, loading, error, data };
}
