async function showSiteVisitors() {
  const counter = document.getElementById('site_visitors');
  const identityKey = 'site-visitor-identity';
  // Count the homepage independently of preview query strings and section links.
  const headers = { 'x-bsz-referer': window.location.origin + '/' };

  try {
    const identity = window.localStorage.getItem(identityKey);
    if (identity) headers.Authorization = 'Bearer ' + identity;
  } catch {
    // The counter can still run when browser storage is blocked.
  }

  try {
    const response = await fetch('https://bsz.iirose.cn/api', {
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers,
    });
    if (!response.ok) return;

    const result = await response.json();
    const visitors = result.data?.site_uv;
    if (!result.success || !Number.isSafeInteger(visitors) || visitors < 0) return;

    counter.textContent = visitors.toLocaleString('en-US');
    const identity = response.headers.get('Set-Bsz-Identity');
    if (identity) window.localStorage.setItem(identityKey, identity);
  } catch {
    // Leave the count unavailable when the service cannot be reached.
  }
}

showSiteVisitors();
