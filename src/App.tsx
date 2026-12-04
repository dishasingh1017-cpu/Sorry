/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect} from 'react';

export default function App() {
  useEffect(() => {
    window.location.replace('/sorry-card/index.html');
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center bg-pink-50 text-pink-950 font-sans">
      <a href="/sorry-card/index.html" className="underline text-sm">
        Open Sorry Card
      </a>
    </main>
  );
}
