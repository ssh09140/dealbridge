import { Link } from 'react-router-dom';

export default function Logo() {
  return <Link to="/" className="logo" aria-label="DealBridge 홈"><img src="/favicon.svg" alt="" width="30" height="30" /><span>DealBridge</span></Link>;
}
