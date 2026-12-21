import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import Button from '../../../shared/ui/Button';
import useAuth from '../../auth/hooks/useAuth';
import { chatRoomApi } from '../../chat/api/chatRoomApi';
import { useToast } from '../../../shared/ui/ToastProvider';

export default function ChatStartButton({ businessId, compact = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function start() {
    if (!user) { navigate('/login', { state: { from: `/businesses/${businessId}`, source: location.pathname } }); return; }
    setBusy(true);
    try { const { roomId } = await chatRoomApi.create(businessId); navigate(`/chat/${roomId}`); }
    catch (error) { toast(error.message); }
    finally { setBusy(false); }
  }
  if (Number(user?.businessId) === Number(businessId)) return <span className="own-business-label">내 업체</span>;
  return <Button variant={compact ? 'soft' : 'primary'} size={compact ? 'sm' : 'md'} onClick={start} busy={busy}><MessageSquare size={16} />채팅하기</Button>;
}
