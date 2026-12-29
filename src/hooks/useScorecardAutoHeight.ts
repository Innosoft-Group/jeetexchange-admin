import { useCallback, useEffect, useRef, useState } from 'react';

const RETRY_INTERVAL_MS = 250;
const MAX_RETRIES = 20;

/**
 * Sizes the cross-origin scorecard iframe using the embed's own postMessage
 * protocol. `contentHeight` stays null until the embed answers, so callers can
 * keep their fixed-height fallback for providers that don't support it.
 */
const useScorecardAutoHeight = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const retryRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [contentHeight, setContentHeight] = useState<number | null>(null);

  const stopRetry = useCallback(() => {
    if (retryRef.current) clearInterval(retryRef.current);
    retryRef.current = null;
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const frameWindow = iframeRef.current?.contentWindow;
      if (!frameWindow || event.source !== frameWindow) return;

      const data = event.data;
      if (data?.type !== 'scoreboard:resize' || data.version !== 1) return;
      if (!Number.isFinite(data.height) || data.height <= 0) return;

      stopRetry();
      setContentHeight(Math.ceil(data.height));
    };

    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      stopRetry();
    };
  }, [stopRetry]);

  const handleLoad = useCallback(() => {
    stopRetry();
    // A newly loaded page may not support the protocol, so start from the fallback.
    setContentHeight(null);

    const connect = () =>
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'scoreboard:resize:connect', version: 1 },
        '*'
      );

    // The embed starts listening only once its app mounts, which can be after load.
    connect();
    let retries = 0;
    retryRef.current = setInterval(() => {
      retries += 1;
      connect();
      if (retries >= MAX_RETRIES) stopRetry();
    }, RETRY_INTERVAL_MS);
  }, [stopRetry]);

  return { iframeRef, contentHeight, handleLoad };
};

export default useScorecardAutoHeight;
