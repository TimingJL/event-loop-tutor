import { useCallback, useEffect, useState } from 'react';
import { GuideDrawer } from './pages/GuidePage';
import { PracticePage } from './pages/PracticePage';

/** 操作台永遠在畫面上；網址是 #guide 或 #guide-xxx 時，說明從右邊滑出來。 */
export function App() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const guideOpen = hash.startsWith('#guide');
  const closeGuide = useCallback(() => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setHash('');
  }, []);

  return (
    <>
      <PracticePage keysEnabled={!guideOpen} inert={guideOpen} />
      {guideOpen && <GuideDrawer hash={hash} onClose={closeGuide} />}
    </>
  );
}
