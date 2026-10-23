// Fetches a public web page or document for the page's "From a link" tab (POST /api/fetch-url).
// The browser cannot download other sites itself (CORS), so the server does it and returns the raw file;
// the page then reads it with the same code it uses for uploads.
// Only public http(s) addresses are allowed: every address a host name resolves to is checked at connect
// time, on every redirect, so the server cannot be pointed at itself, a private network or cloud metadata.
const http = require('node:http');
const https = require('node:https');
const dns = require('node:dns');
const net = require('node:net');
const zlib = require('node:zlib');

const MAX_BYTES = 4_000_000; // Vercel responses are capped at 4.5 MB
const MAX_REDIRECTS = 5;
const TIMEOUT_MS = 15_000;
const TYPES = {
  'application/pdf': 'pdf',
  'text/html': 'html',
  'application/xhtml+xml': 'html',
  'text/plain': 'txt',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx'
};

const blocked = new net.BlockList();
for (const [ip, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]]) blocked.addSubnet(ip, bits, 'ipv4');
for (const [ip, bits] of [['::', 128], ['::1', 128], ['64:ff9b::', 96], ['100::', 64], ['2001:db8::', 32],
  ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) blocked.addSubnet(ip, bits, 'ipv6');

function isPublic(address) {
  const family = net.isIP(address);
  if (family === 6) {
    const mapped = address.toLowerCase().match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPublic(mapped[1]);
    if (/^::ffff:/i.test(address)) return false;
  }
  return family !== 0 && !blocked.check(address, family === 6 ? 'ipv6' : 'ipv4');
}

function fail(message, status = 400) { return Object.assign(new Error(message), { status }); }

// Used as the socket's DNS lookup, so the checked address is the one actually connected to.
function publicLookup(hostname, options, callback) {
  dns.lookup(hostname, { all: true, family: options.family || 0 }, (error, addresses) => {
    if (error) return callback(fail('That website could not be found. Check the link.'));
    if (!addresses.length || !addresses.every(a => isPublic(a.address))) return callback(fail('That link points to a private address, which is not allowed.'));
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
}

function checkUrl(raw) {
  let url;
  try { url = new URL(String(raw || '').trim()); } catch { throw fail('Enter a full link that starts with https://'); }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw fail('Only http and https links can be opened.');
  if (url.username || url.password) throw fail('Links with a user name or password are not allowed.');
  if (url.port && !['80', '443'].includes(url.port)) throw fail('Links to unusual ports are not allowed.');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host) && !isPublic(host)) throw fail('That link points to a private address, which is not allowed.');
  return url;
}

function get(url) {
  return new Promise((resolve, reject) => {
    const client = url.protocol === 'https:' ? https : http;
    const req = client.get(url, {
      lookup: publicLookup,
      timeout: TIMEOUT_MS,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ClearTerms/0.2; agreement reader)',
        Accept: 'text/html,application/xhtml+xml,application/pdf,text/plain;q=0.9,*/*;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br'
      }
    }, resolve);
    req.on('timeout', () => req.destroy(fail('That website took too long to answer.', 504)));
    req.on('error', error => reject(error.status ? error : fail('That website could not be reached.', 502)));
  });
}

function readBody(res) {
  const encoding = String(res.headers['content-encoding'] || '').toLowerCase();
  const stream = encoding === 'gzip' ? res.pipe(zlib.createGunzip())
    : encoding === 'deflate' ? res.pipe(zlib.createInflate())
    : encoding === 'br' ? res.pipe(zlib.createBrotliDecompress()) : res;
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    stream.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BYTES) { res.destroy(); stream.destroy(); reject(fail('That file is larger than 4 MB. Download it and upload it instead.', 413)); return; }
      chunks.push(chunk);
    });
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', () => reject(fail('That website sent a file that could not be read.', 502)));
  });
}

// Returns { url, kind, type, body } where kind is pdf, html, txt or docx.
async function fetchDocument(raw) {
  let url = checkUrl(raw);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const res = await get(url);
    if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
      res.resume();
      url = checkUrl(new URL(res.headers.location, url).href);
      continue;
    }
    if (res.statusCode === 401 || res.statusCode === 403) { res.resume(); throw fail('That page needs a sign-in or blocks automated readers. Open it in your browser, then copy the text or save it as a PDF.', 422); }
    if (res.statusCode === 404) { res.resume(); throw fail('That page was not found. Check the link.', 422); }
    if (res.statusCode < 200 || res.statusCode >= 300) { res.resume(); throw fail(`That website answered with an error (${res.statusCode}).`, 502); }
    if (Number(res.headers['content-length']) > MAX_BYTES) { res.resume(); throw fail('That file is larger than 4 MB. Download it and upload it instead.', 413); }
    let type = String(res.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (!TYPES[type] && /\.pdf$/i.test(url.pathname)) type = 'application/pdf';
    if (!TYPES[type]) { res.resume(); throw fail('That link is not a web page, PDF, Word or text file.', 415); }
    const body = await readBody(res);
    return { url: url.href, kind: TYPES[type], type, body };
  }
  throw fail('That link redirects too many times.', 502);
}

module.exports = { fetchDocument, isPublic, checkUrl };
