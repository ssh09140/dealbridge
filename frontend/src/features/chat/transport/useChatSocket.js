import { useEffect, useRef, useState } from 'react';
import { DEMO_MODE } from '../../../app/config';
import { chatSocketClient } from './chatSocketClient';

export default function useChatSocket({ onMessage, onReconnect }) {
  const [status, setStatus] = useState(DEMO_MODE ? 'demo' : 'connecting');
  const callbacks = useRef({ onMessage, onReconnect });
  callbacks.current = { onMessage, onReconnect };
  useEffect(() => {
    if (DEMO_MODE) return;
    let connectedBefore = false;
    return chatSocketClient.connect({
      onMessage: message => callbacks.current.onMessage(message),
      onStatus: next => {
        setStatus(next);
        if (next === 'connected') {
          if (connectedBefore) callbacks.current.onReconnect();
          connectedBefore = true;
        }
      },
    });
  }, []);
  return { status, canSend: status === 'demo' || status === 'connected' };
}
