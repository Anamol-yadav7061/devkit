(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const toastEl = $('toast');

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('show'), 1800);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast('Copied to clipboard');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('Copied to clipboard'); }
      catch { toast('Copy failed'); }
      document.body.removeChild(ta);
    }
  }

  // ---------- Navigation ----------
  const toolMeta = {
    json: { title: 'JSON Formatter', sub: 'Beautify, minify, and validate JSON instantly.' },
    base64: { title: 'Base64 Encode / Decode', sub: 'Convert plain text to Base64 and back.' },
    url: { title: 'URL Encode / Decode', sub: 'Make URLs safe or decode them back to readable text.' },
    uuid: { title: 'UUID & Password Generator', sub: 'Generate UUIDs and strong passwords in one click.' },
    timestamp: { title: 'Timestamp Converter', sub: 'Convert Unix timestamps and human dates both ways.' },
    lorem: { title: 'Lorem Ipsum Generator', sub: 'Generate placeholder text for your designs.' }
  };

  function showTool(name) {
    document.querySelectorAll('.tool-panel').forEach(p => p.classList.toggle('active', p.id === 'tool-' + name));
    document.querySelectorAll('.tool-nav-item').forEach(b => b.classList.toggle('active', b.dataset.tool === name));
    const meta = toolMeta[name];
    if (meta) {
      $('toolTitle').textContent = meta.title;
      $('toolSub').textContent = meta.sub;
    }
  }

  document.querySelectorAll('[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => showTool(btn.dataset.tool));
  });

  // ---------- JSON ----------
  const jsonInput = $('jsonInput');
  const jsonOutput = $('jsonOutput');
  const jsonStatus = $('jsonStatus');

  function setJsonStatus(msg, ok) {
    jsonStatus.textContent = msg;
    jsonStatus.className = 'status ' + (ok === true ? 'ok' : ok === false ? 'err' : 'muted');
  }

  function jsonFormat(minify) {
    const raw = jsonInput.value.trim();
    if (!raw) { setJsonStatus('Please enter some JSON.', false); return; }
    try {
      const obj = JSON.parse(raw);
      jsonOutput.value = minify ? JSON.stringify(obj) : JSON.stringify(obj, null, 2);
      setJsonStatus(minify ? 'Minified successfully.' : 'Formatted successfully.', true);
    } catch (e) {
      jsonOutput.value = '';
      setJsonStatus('Invalid JSON: ' + e.message, false);
    }
  }

  // ---------- Base64 ----------
  const b64Text = $('b64Text');
  const b64Out = $('b64Out');
  const b64Status = $('b64Status');
  function setB64Status(msg, ok) {
    b64Status.textContent = msg;
    b64Status.className = 'status ' + (ok === true ? 'ok' : ok === false ? 'err' : 'muted');
  }
  function b64Encode() {
    try {
      const bytes = new TextEncoder().encode(b64Text.value);
      let bin = '';
      bytes.forEach(b => bin += String.fromCharCode(b));
      b64Out.value = btoa(bin);
      setB64Status('Encoded to Base64.', true);
    } catch (e) {
      setB64Status('Encode failed: ' + e.message, false);
    }
  }
  function b64Decode() {
    try {
      const raw = b64Out.value.trim();
      const bin = atob(raw);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      b64Text.value = new TextDecoder().decode(bytes);
      setB64Status('Decoded from Base64.', true);
    } catch (e) {
      setB64Status('Decode failed: invalid Base64.', false);
    }
  }

  // ---------- URL ----------
  const urlInput = $('urlInput');
  const urlOutput = $('urlOutput');
  const urlStatus = $('urlStatus');
  function setUrlStatus(msg, ok) {
    urlStatus.textContent = msg;
    urlStatus.className = 'status ' + (ok === true ? 'ok' : ok === false ? 'err' : 'muted');
  }

  // ---------- UUID ----------
  function uuidv4() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    // fallback
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // ---------- Password ----------
  const pwdLen = $('pwdLen');
  const pwdLenLabel = $('pwdLenLabel');
  pwdLen.addEventListener('input', () => { pwdLenLabel.textContent = pwdLen.value; });

  function generatePassword() {
    const length = Math.max(8, Math.min(64, parseInt(pwdLen.value, 10) || 16));
    let chars = '';
    if ($('pwdUpper').checked) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if ($('pwdLower').checked) chars += 'abcdefghijklmnopqrstuvwxyz';
    if ($('pwdNums').checked) chars += '0123456789';
    if ($('pwdSyms').checked) chars += '!@#$%^&*()-_=+[]{};:,.<>?/|~';
    if (!chars) { toast('Select at least one character set.'); return; }
    const arr = new Uint32Array(length);
    if (crypto && crypto.getRandomValues) crypto.getRandomValues(arr);
    else for (let i = 0; i < length; i++) arr[i] = Math.floor(Math.random() * 1e9);
    let out = '';
    for (let i = 0; i < length; i++) out += chars[arr[i] % chars.length];
    $('pwdOut').textContent = out;
  }

  // ---------- Timestamp ----------
  function pad(n) { return String(n).padStart(2, '0'); }
  function formatLocal(d) {
    return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function formatUtc(d) {
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth()+1) + '-' + pad(d.getUTCDate()) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()) + ' UTC';
  }
  function tsToDate() {
    const raw = $('tsInput').value.trim();
    if (!raw) { toast('Enter a timestamp.'); return; }
    if (!/^-?\d+$/.test(raw)) { toast('Invalid timestamp.'); return; }
    let n = Number(raw);
    // if milliseconds (13 digits-ish)
    if (Math.abs(n) < 100000000000) n = n * 1000;
    const d = new Date(n);
    if (isNaN(d.getTime())) { toast('Invalid timestamp.'); return; }
    $('tsLocal').textContent = formatLocal(d);
    $('tsUtc').textContent = formatUtc(d);
    $('tsIso').textContent = d.toISOString();
  }
  function dateToTs() {
    const v = $('dateInput').value;
    if (!v) { toast('Pick a date and time.'); return; }
    const d = new Date(v);
    if (isNaN(d.getTime())) { toast('Invalid date.'); return; }
    $('outSec').textContent = String(Math.floor(d.getTime() / 1000));
    $('outMs').textContent = String(d.getTime());
  }

  // ---------- Lorem ----------
  const LOREM = [
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
    'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.',
    'Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra.',
    'Praesent dapibus, neque id cursus faucibus, tortor neque egestas augue, eu vulputate magna eros eu erat.',
    'Aliquam erat volutpat. Nam dui mi, tincidunt quis, accumsan porttitor, facilisis luctus, metus.',
    'Phasellus ultrices nulla quis nibh. Quisque a lectus. Donec consectetuer ligula vulputate sem tristique cursus.'
  ];
  function generateLorem() {
    const n = Math.max(1, Math.min(20, parseInt($('loremCount').value, 10) || 3));
    const paras = [];
    for (let i = 0; i < n; i++) {
      const count = 3 + (i % 3);
      let p = [];
      for (let j = 0; j < count; j++) p.push(LOREM[(i + j) % LOREM.length]);
      paras.push(p.join(' '));
    }
    $('loremOut').value = paras.join('\n\n');
  }

  // ---------- Actions ----------
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const a = btn.dataset.action;
    switch (a) {
      case 'json-sample':
        jsonInput.value = JSON.stringify({ name: "DevKit", version: 1, features: ["json", "base64", "uuid"], active: true, meta: { madeBy: "Anamol" } }, null, 2);
        setJsonStatus('Sample loaded.', null);
        break;
      case 'json-clear': jsonInput.value = ''; jsonOutput.value = ''; setJsonStatus('Cleared.', null); break;
      case 'json-format': jsonFormat(false); break;
      case 'json-minify': jsonFormat(true); break;
      case 'json-validate':
        try { JSON.parse(jsonInput.value); setJsonStatus('Valid JSON ✔', true); }
        catch (err) { setJsonStatus('Invalid JSON: ' + err.message, false); }
        break;
      case 'json-copy': copyText(jsonOutput.value || jsonInput.value); break;

      case 'b64-clear': b64Text.value = ''; b64Out.value = ''; setB64Status('Cleared.', null); break;
      case 'b64-encode': b64Encode(); break;
      case 'b64-decode': b64Decode(); break;
      case 'b64-copy': copyText(b64Out.value); break;

      case 'url-clear': urlInput.value = ''; urlOutput.value = ''; setUrlStatus('Cleared.', null); break;
      case 'url-encode': urlOutput.value = encodeURIComponent(urlInput.value); setUrlStatus('Encoded.', true); break;
      case 'url-decode':
        try { urlOutput.value = decodeURIComponent(urlInput.value); setUrlStatus('Decoded.', true); }
        catch (err) { setUrlStatus('Decode failed: invalid input.', false); }
        break;
      case 'url-copy': copyText(urlOutput.value); break;

      case 'uuid-generate': {
        const n = Math.max(1, Math.min(50, parseInt($('uuidCount').value, 10) || 5));
        const list = []; for (let i = 0; i < n; i++) list.push(uuidv4());
        $('uuidOut').value = list.join('\n');
        break;
      }
      case 'uuid-copy': copyText($('uuidOut').value); break;
      case 'pwd-generate': generatePassword(); break;
      case 'pwd-copy': copyText($('pwdOut').textContent === 'Click generate' ? '' : $('pwdOut').textContent); break;

      case 'ts-to-date': tsToDate(); break;
      case 'ts-now': $('tsInput').value = String(Math.floor(Date.now() / 1000)); tsToDate(); break;
      case 'date-to-ts': dateToTs(); break;

      case 'lorem-generate': generateLorem(); break;
      case 'lorem-copy': copyText($('loremOut').value); break;
    }
  });

  // defaults
  $('dateInput').value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,16);
  $('tsInput').value = String(Math.floor(Date.now()/1000));
  tsToDate();
  generateLorem();
  generatePassword();
})();
