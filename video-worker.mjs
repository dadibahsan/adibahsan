// video-worker.mjs — runs on Cloudflare, never in a visitor's browser.
//
// Why it exists: Cloudflare's plain file hosting always sends a video from the
// beginning, whole. Skipping, rewinding, and playing at all in Safari need the
// server to send just the part the player asks for ("bytes 5000 to 9000").
// This adds exactly that, for videos only. wrangler.jsonc sends nothing else
// here, so if this file broke, every page and picture would still work.

export default {
  async fetch(request, env, ctx) {
    try {
      return await serveVideo(request, env, ctx);
    } catch (error) {
      console.error('Video helper failed, sending the whole file instead:', error);
      return env.ASSETS.fetch(request);
    }
  },
};

async function serveVideo(request, env, ctx) {
  const wanted = request.headers.get('Range');
  if (request.method !== 'GET' || !wanted) {
    return announceRanges(await env.ASSETS.fetch(request));
  }

  // Cloudflare's cache can cut out a part by itself, and fastest of all.
  const key = new Request(request.url);
  const conditional = request.headers.get('If-Range');
  if (!conditional) {
    const cached = await caches.default.match(new Request(request.url, { headers: { Range: wanted } }));
    if (cached && cached.status === 206) return announceRanges(cached);
    if (cached && cached.body) await cached.body.cancel();
  }

  const file = await env.ASSETS.fetch(key);
  if (file.status !== 200) return file;
  if (conditional && conditional !== file.headers.get('ETag')) return announceRanges(file);

  // Cloudflare does not say how big the file is, so the build writes every
  // video's size into wrangler.jsonc.
  const size = env.VIDEO_SIZES[decodeURIComponent(new URL(request.url).pathname)];
  const part = size ? readRange(wanted, size) : null;
  if (!part) return announceRanges(file);

  const headers = new Headers(file.headers);
  headers.set('Accept-Ranges', 'bytes');
  if (part === 'outside') {
    await file.body.cancel();
    headers.set('Content-Range', 'bytes */' + size);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }

  // Keep a copy nearby, so the next request is answered by the cache above.
  ctx.waitUntil(env.ASSETS.fetch(key).then(function (copy) {
    if (copy.status !== 200) return undefined;
    const sized = new FixedLengthStream(size);
    const sent = copy.body.pipeTo(sized.writable);
    return Promise.all([sent, caches.default.put(key, new Response(sized.readable, copy))]);
  }).catch(function (error) { console.warn('Could not keep a copy of the video:', error); }));

  const length = part.end - part.start + 1;
  headers.set('Content-Range', 'bytes ' + part.start + '-' + part.end + '/' + size);
  headers.set('Content-Length', String(length));
  if (length === size) return new Response(file.body, { status: 206, headers });

  const out = new FixedLengthStream(length);
  ctx.waitUntil(copyPart(file.body, out.writable, part.start, length));
  return new Response(out.readable, { status: 206, headers });
}

function announceRanges(response) {
  if (response.status !== 200 && response.status !== 206) return response;
  const copy = new Response(response.body, response);
  copy.headers.set('Accept-Ranges', 'bytes');
  return copy;
}

// "bytes=100-199", "bytes=100-" or "bytes=-500". Anything else gets the whole
// file, which is always an allowed answer.
function readRange(text, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(text.trim());
  if (!match || (!match[1] && !match[2])) return null;
  let start;
  let end = size - 1;
  if (!match[1]) {
    if (Number(match[2]) === 0) return 'outside';
    start = Math.max(0, size - Number(match[2]));
  } else {
    start = Number(match[1]);
    if (match[2]) {
      if (Number(match[2]) < start) return null;
      end = Math.min(end, Number(match[2]));
    }
  }
  return start >= size ? 'outside' : { start: start, end: end };
}

// Passes the wanted bytes on as they arrive, so a whole video is never held
// in memory. A visitor closing the page simply ends it early.
async function copyPart(body, writable, start, length) {
  const reader = body.getReader();
  const writer = writable.getWriter();
  let skip = start;
  let left = length;
  try {
    while (left > 0) {
      const { done, value } = await reader.read();
      if (done) throw new Error('the file ended early');
      if (skip >= value.byteLength) { skip -= value.byteLength; continue; }
      const piece = value.subarray(skip, skip + left);
      skip = 0;
      left -= piece.byteLength;
      await writer.write(piece);
    }
    await writer.close();
  } catch (error) {
    await writer.abort(error).catch(function () {});
  }
  await reader.cancel().catch(function () {});
}
