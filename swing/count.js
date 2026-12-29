// Only production visits contribute. Local previews and preloaded pages don't.
(() => {
  if (!['https://the14thclub.com', 'https://www.the14thclub.com'].includes(location.origin)) return;

  function source() {
    // The Facebook in-app browser can omit the referrer. Use only the fixed ad
    // tag and never send a click ID, full URL, arbitrary parameter or referrer.
    const params = new URLSearchParams(location.search);
    if (params.get('utm_source') === 'facebook' && params.get('utm_medium') === 'paid_social') {
      return 'facebookads';
    }
    if (!document.referrer) return 'direct';
    const groups = {
      tiktok: ['tiktok.com'], instagram: ['instagram.com'], facebook: ['facebook.com', 'fb.com', 'messenger.com'],
      reddit: ['reddit.com', 'redd.it'], youtube: ['youtube.com', 'youtu.be'], threads: ['threads.com', 'threads.net'],
      x: ['x.com', 'twitter.com', 't.co'], pinterest: ['pinterest.com', 'pin.it'], discord: ['discord.com', 'discord.gg'],
      search: ['google.com', 'google.co.uk', 'google.ca', 'bing.com', 'duckduckgo.com', 'yahoo.com', 'ecosia.org'],
      club: ['the14thclub.com']
    };
    try {
      const host = new URL(document.referrer).hostname;
      for (const [name, domains] of Object.entries(groups)) {
        if (domains.some(domain => host === domain || host.endsWith('.' + domain))) return name;
      }
      return 'other';
    } catch { return 'direct'; }
  }

  const channel = source();
  function count(event) {
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
    fetch('https://counts.the14thclub.com/swing/' + event + '/' + channel, {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      keepalive: true, cache: 'no-store', redirect: 'error'
    }).catch(() => {});
  }

  function countVisit() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', countVisit);
    count('visit');
  }
  document.addEventListener('visibilitychange', countVisit);
  countVisit();
  document.getElementById('download').addEventListener('click', event => {
    if (event.isTrusted && !event.defaultPrevented) count('tap');
  });
})();
