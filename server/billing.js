'use strict';
// Decides whether a finished Stripe Checkout session still entitles its owner to a paid plan.
// A Checkout session stays "complete" and "paid" forever, also after the subscription is cancelled,
// so the subscription itself has to be asked. Errors are passed on: the caller must not guess.
const LIVE_STATUSES = ['active', 'trialing', 'past_due'];

async function checkoutEntitlement(stripe, session, plans) {
  const none = { live: false, plan: null };
  if (!session || session.status !== 'complete') return none;
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') return none;
  if (session.metadata && session.metadata.kind === 'credits') return none;
  const id = session.subscription && (session.subscription.id || session.subscription);
  if (!id) return none;
  const sub = await stripe.subscriptions.retrieve(String(id));
  if (!sub || !LIVE_STATUSES.includes(sub.status)) return none;
  const known = [sub.metadata && sub.metadata.plan, session.metadata && session.metadata.plan]
    .find(p => p && Object.prototype.hasOwnProperty.call(plans, p));
  return { live: true, plan: known || 'pro' };
}

module.exports = { checkoutEntitlement, LIVE_STATUSES };
