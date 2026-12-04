# Project map: the one Wix step left (Dec 4, 2026)

The full-screen page is live at `project-map/index.html` (GitHub Pages). It loads the SAME map file as the Wix
/project-map embed, in a frame that fills the whole window, and answers the map's messages the way the Wix page does:

- map sends `MAP_READY` → this page sends `PROJECT_DATA` (from the address hash `#d=`)
- map sends `SAVE_ZONES` → this page opens the Wix page hidden with `?…&saveZones=<json>` so Wix saves them (same key check, same backend), then answers `ZONES_SAVED`

What the Wix /project-map page code still needs (frontend only, no backend publish):

```js
import wixLocation from 'wix-location';

// 1) Draw zone saves coming back from the full-screen page
const q = wixLocation.query;
if (q.saveZones) { /* call the SAME backend function the SAVE_ZONES message calls today, with q.id, q.k and JSON.parse(q.saveZones) */ }

// 2) Where the page now posts PROJECT_DATA to the embed (after the 🔑 MAP KEY check), forward instead:
function forwardFullScreen(data) {
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const back = wixLocation.baseUrl + '/project-map?id=' + encodeURIComponent(q.id) + '&k=' + encodeURIComponent(q.k);
  wixLocation.to('https://christo2345.github.io/agc-website/project-map/#d=' + b64 + '&w=' + encodeURIComponent(back));
}
```

Old /project-map links keep working: they land on Wix, pass the key check, and forward.
Master projects: the data the Wix page builds must include every store of the sub-projects (check the backend query).
