"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api/client";

const identity = (record) => record;

function requestController(sessionSignal) {
  const controller = new AbortController();
  sessionSignal.addEventListener("abort", () => controller.abort(), { signal: controller.signal });
  return controller;
}

export function useApiCollection(resource, sessionSignal, normalize = identity) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const inFlight = useRef(null);
  const requests = useRef(new Set());
  const mutationQueue = useRef(Promise.resolve());
  const revision = useRef(0);

  const fetchItems = useCallback(() => {
    if (sessionSignal.aborted) return Promise.reject(sessionSignal.reason);
    if (inFlight.current) return inFlight.current.promise;

    const controller = requestController(sessionSignal);
    const { signal } = controller;
    setLoading(true);
    setError(null);

    async function load() {
      try {
        let records;
        let startedAt;
        // A list response may have been read before a mutation committed.
        do {
          startedAt = revision.current;
          signal.throwIfAborted();
          records = await apiRequest(resource, { signal });
          signal.throwIfAborted();
        } while (startedAt !== revision.current);

        const next = records.map(normalize);
        setItems(next);
        return next;
      } catch (error) {
        if (!signal.aborted) setError(error.message);
        throw error;
      } finally {
        controller.abort();
        if (inFlight.current?.controller === controller) {
          inFlight.current = null;
          setLoading(false);
        }
      }
    }

    const promise = load();
    inFlight.current = { controller, promise };
    return promise;
  }, [resource, sessionSignal, normalize]);

  useEffect(() => {
    fetchItems().catch(() => {});
    const activeRequests = requests.current;

    return () => {
      inFlight.current?.controller.abort();
      inFlight.current = null;
      for (const controller of activeRequests) controller.abort();
    };
  }, [fetchItems]);

  const getById = useCallback(async (id) => {
    sessionSignal.throwIfAborted();
    const controller = requestController(sessionSignal);
    const { signal } = controller;
    requests.current.add(controller);
    try {
      signal.throwIfAborted();
      const record = await apiRequest(`${resource}/${encodeURIComponent(id)}`, {
        signal,
      });
      signal.throwIfAborted();
      return normalize(record);
    } finally {
      controller.abort();
      requests.current.delete(controller);
    }
  }, [resource, sessionSignal, normalize]);

  const mutate = useCallback((method, id, body) => {
    if (sessionSignal.aborted) return Promise.reject(sessionSignal.reason);
    const controller = requestController(sessionSignal);
    const { signal } = controller;
    requests.current.add(controller);
    const path = method === "POST" ? resource : `${resource}/${encodeURIComponent(id)}`;

    // Apply successful writes in request order, including edits to the same row.
    const result = mutationQueue.current.then(async () => {
      signal.throwIfAborted();
      const data = await apiRequest(path, { method, body, signal });
      signal.throwIfAborted();
      revision.current += 1;

      if (method === "DELETE") {
        setItems((current) => current.filter((item) => item.id !== data.id));
        return data;
      }

      const record = normalize(data);
      setItems((current) => current.some((item) => item.id === record.id)
        ? current.map((item) => item.id === record.id ? record : item)
        : [record, ...current]);
      return record;
    }).finally(() => {
      controller.abort();
      requests.current.delete(controller);
    });

    // The next write can still run after a rejected write.
    mutationQueue.current = result.catch(() => {});
    return result;
  }, [resource, sessionSignal, normalize]);

  const create = useCallback((data) => mutate("POST", undefined, data), [mutate]);
  const update = useCallback((id, updates) => mutate("PATCH", id, updates), [mutate]);
  const remove = useCallback((id) => mutate("DELETE", id), [mutate]);

  return { items, loading, error, fetchItems, getById, create, update, remove };
}
