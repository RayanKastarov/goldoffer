#!/usr/bin/env python3
"""Minimal idempotent repair for GoldOffer AI quota helper, no server replacement."""
from pathlib import Path
import sys, shutil, datetime
root = Path(__file__).resolve().parent
# Invoked from GoldOffer root: python check_and_fix.py ; script copied there
f = root / 'server' / 'pro-guards.js'
if not f.is_file():
    print('ERROR: server/pro-guards.js not found. Place script in GoldOffer project root.'); sys.exit(2)
s = f.read_text(encoding='utf-8')
if 'async function takeQuota' not in s or 'module.exports' not in s:
    print('ERROR: unexpected pro-guards.js contents; no changes.'); sys.exit(2)
new = s
old = '''async function takeQuota(GOAiUsage, sellerId, cap) {
  try {
    const r = await GOAiUsage.updateOne({ sellerId, day: dayKey(), count: { $lt: cap } }, { $inc: { count: 1 } }, { upsert: true });
    return !!(r.modifiedCount || r.upsertedCount);
  } catch (e) { if (e && e.code === 11000) return false; throw e; }
}'''
fixed = '''async function takeQuota(GOAiUsage, sellerId, cap, key) {
  if (!(cap > 0)) return false;
  try {
    const r = await GOAiUsage.updateOne({ sellerId, day: key || dayKey(), count: { $lt: cap } }, { $inc: { count: 1 } }, { upsert: true });
    return !!(r.modifiedCount || r.upsertedCount);
  } catch (e) { if (e && e.code === 11000) return false; throw e; }
}

async function releaseQuota(GOAiUsage, sellerId, key) {
  return GOAiUsage.updateOne({ sellerId, day: key || dayKey(), count: { $gt: 0 } }, { $inc: { count: -1 } });
}'''
if old in new:
    new = new.replace(old, fixed, 1)
    old_export = 'claimRun, takeQuota, dayKey, sanitizeQuestion'
    new_export = 'claimRun, takeQuota, releaseQuota, dayKey, sanitizeQuestion'
    if old_export not in new:
        print('ERROR: expected module.exports pattern not found; no changes.'); sys.exit(2)
    new = new.replace(old_export, new_export, 1)
elif ('async function takeQuota(GOAiUsage, sellerId, cap, key)' in new and
      'async function releaseQuota(GOAiUsage, sellerId, key)' in new and
      'claimRun, takeQuota, releaseQuota, dayKey' in new):
    print('OK: pro-guards.js already has monthly quota and refund functions. No changes made.'); sys.exit(0)
else:
    print('ERROR: unrecognized quota implementation; no changes. Please inspect manually.'); sys.exit(2)
backup = f.with_name('pro-guards.js.backup-' + datetime.datetime.now().strftime('%Y%m%d-%H%M%S'))
shutil.copy2(f, backup)
f.write_text(new, encoding='utf-8')
print('FIXED:', f)
print('BACKUP:', backup)
print('Run: node --check server/pro-guards.js')
print('Run: node test_plan_quotas.js')
