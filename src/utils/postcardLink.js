export const DEFAULT_POSTCARD_NOTE = 'Thought of you when I heard this track ✨';

const ITUNES_AUDIO_PREFIX = 'https://audio-ssl.itunes.apple.com/itunes-assets/';
const ITUNES_ART_PREFIX = 'https://is1-ssl.mzstatic.com/image/thumb/';

const PRESET_COLORS = {
  default: { color: '#dc2626', accent: '#2563eb' },
  romance: { color: '#db2777', accent: '#f472b6' },
  midnight: { color: '#0f172a', accent: '#38bdf8' },
  golden: { color: '#b45309', accent: '#f59e0b' },
  mint: { color: '#059669', accent: '#34d399' },
};

const compressUrl = (url, prefix, token) =>
  url && url.startsWith(prefix) ? `${token}${url.slice(prefix.length)}` : url;

const expandUrl = (val, prefix, token) =>
  val && val.startsWith(token) ? `${prefix}${val.slice(token.length)}` : val;

export function encodePostcardLink({
  track,
  note,
  themeId = 'default',
  color,
  accent,
  badge = 'love',
}) {
  const params = new URLSearchParams();
  const trackId = track?.id ? String(track.id) : '';
  const isNumericItunesId = /^\d+$/.test(trackId);

  if (isNumericItunesId) {
    params.set('i', trackId);
  } else {
    if (trackId) params.set('i', trackId);
    params.set('t', track?.title || 'Untitled');
    params.set('r', track?.artist || 'Unknown Artist');
    if (track?.preview) {
      params.set('p', compressUrl(track.preview, ITUNES_AUDIO_PREFIX, '~i:'));
    }
    if (track?.albumArt) {
      params.set('a', compressUrl(track.albumArt, ITUNES_ART_PREFIX, '~m:'));
    }
  }

  const trimmedNote = (note || '').trim();
  if (trimmedNote && trimmedNote !== DEFAULT_POSTCARD_NOTE) {
    params.set('n', trimmedNote);
  } else if (!trimmedNote) {
    params.set('n', '');
  }

  if (themeId && themeId !== 'default') {
    params.set('th', themeId);
  }

  if (themeId === 'activeTheme') {
    if (color) params.set('c', color);
    if (accent) params.set('x', accent);
  }

  if (badge && badge !== 'love') {
    params.set('b', badge);
  }

  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}#p?${params.toString()}`;
}

export async function decodePostcardHash(hash) {
  const isCompact = hash.startsWith('#p?');
  const isLegacy = hash.startsWith('#postcard?');
  if (!isCompact && !isLegacy) return null;

  const queryStr = hash.slice(hash.indexOf('?') + 1);
  const params = new URLSearchParams(queryStr);

  const id = params.get('i') || params.get('id') || `postcard-${Date.now()}`;
  const themeId = params.get('th') || params.get('themeId') || 'default';
  const preset = PRESET_COLORS[themeId] || PRESET_COLORS.default;

  const color = params.get('c') || params.get('color') || preset.color;
  const accent = params.get('x') || params.get('accent') || preset.accent;
  const badge = params.get('b') ?? params.get('badge') ?? 'love';
  const note = params.has('n')
    ? params.get('n')
    : params.has('note')
    ? params.get('note')
    : DEFAULT_POSTCARD_NOTE;

  let title = params.get('t') || params.get('title') || '';
  let artist = params.get('r') || params.get('artist') || '';
  let preview = expandUrl(params.get('p') || params.get('preview') || '', ITUNES_AUDIO_PREFIX, '~i:');
  let albumArt = expandUrl(params.get('a') || params.get('art') || '', ITUNES_ART_PREFIX, '~m:');

  if ((!title || !preview) && /^\d+$/.test(id)) {
    try {
      const res = await fetch(`https://itunes.apple.com/lookup?id=${id}`);
      const data = await res.json();
      const item = data?.results?.[0];
      if (item) {
        title = title || item.trackName || 'Untitled';
        artist = artist || item.artistName || 'Unknown Artist';
        preview = preview || item.previewUrl || '';
        albumArt =
          albumArt ||
          (item.artworkUrl100 ? item.artworkUrl100.replace('100x100bb', '400x400bb') : '');
      }
    } catch (err) {
      console.error('Failed to look up iTunes track for postcard:', err);
    }
  }

  if (!title && !artist) return null;

  return {
    id,
    title: title || 'Untitled',
    artist: artist || 'Unknown Artist',
    preview,
    albumArt,
    note,
    color,
    accent,
    themeId,
    badge,
  };
}
