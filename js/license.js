/**
 * QD 二维码设计器 - 激活码验证
 * 格式: QD-XXXX-XXXX-XXXX
 * 
 * 部署前生成真实激活码:
 *   python generate_keys.py 10
 *   将哈希粘贴到下方 ACTIVATION_HASHES 数组
 */
const ACTIVATION_HASHES = [
  '936f8cdcd38ac4e185b8565019d6739c6e7802fa09310f6cacd64a1bb9bb1533',
  '51b448e253fd3d5bab8743a1edbd804ba12a6de00ea497cb6439ddd41f2d4dd5',
  'a12a088d5ae0b94a2d6514e0a630ec3ac236212bed686a564713b0ee5792ec0b',
  '9b314f52cb5868484c681ac131871f0b13e8575af6af25f08652aeef800dac1d',
  'fb248b9e0679f6967df0a61fd92f3464c7982ba389f90f3d2f58eceb51ff2976',
  '44dbda450ec864e195bbbee525bcbc3e7287b28d5d64c2ab5e054ad5ee10ef42',
  'd0fb26f2840f7f761f0f109d3b38ff4cdf14ef99f04d57485defae2085f52cd1',
  'b4a68faa1bf555a6b2260fe01fc815dc92d7b7a9468bdeccf7a6f31a3e21bff6',
  '645d794452fa7a6425fc57ab5534e27ae97e12e0ddbb563ff932453bacd3f80e',
  '8ce364135454838432085d486bd9ad9edd887f8c54007df1469d08c952aba268',
];

const LICENSE_STORAGE_KEY = 'qd_license';
const LICENSE_SALT = 'qd_2024_pro';

async function verifyActivationCode(code) {
  const p = /^QD-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
  if (!p.test(code.trim().toUpperCase())) return false;
  const h = await sha256(code.trim().toUpperCase() + LICENSE_SALT);
  return ACTIVATION_HASHES.includes(h);
}

function isProActivated() {
  try {
    const d = localStorage.getItem(LICENSE_STORAGE_KEY);
    return d && JSON.parse(d).activated === true;
  } catch(e) { return false; }
}

function saveActivation(code) {
  localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify({
    activated: true, code, activatedAt: Date.now()
  }));
}

async function sha256(msg) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(msg));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

window.ToolboxLicense = { verify: verifyActivationCode, isPro: isProActivated, save: saveActivation };
