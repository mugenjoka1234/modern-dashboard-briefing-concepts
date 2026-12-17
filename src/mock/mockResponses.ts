import type { PersonaId } from '../fixtures/briefing-fixtures'

export interface MockResponse {
  keywords: string[]
  text: string
}

export const MOCK_RESPONSES: Record<PersonaId, MockResponse[]> = {
  devon: [
    {
      keywords: ['stock', 'inventory', 'last week', 'reorder'],
      text: "Last week Park Street Goods had 9 SKUs below reorder threshold — up from 7 today. The Leather Weekender Bag was the biggest issue: it hit zero on Amazon and Etsy on Wednesday and stayed there through the weekend. The Canvas Duffle was also trending low. I'd prioritize those two for your next purchase order.",
    },
    {
      keywords: ['channel', 'amazon', 'etsy', 'walmart', 'ebay', 'best'],
      text: "Online store led today at $1,840 (34% of revenue), followed by in-store at $2,180 (41%). Amazon was steady at $940 but Etsy slowed down after the oversell issue. Walmart API was down this morning and recovered by 9:14 AM — you lost an estimated $120–$180 in orders during that window.",
    },
    {
      keywords: ['payout', 'deposit', 'money', 'payment'],
      text: "Your next payout of $2,847 is scheduled for Monday. That covers today's $5,340 minus processing fees. You have $420 in pending balance from the last two hours that will roll into Tuesday's payout instead — it was captured after today's batch cutoff.",
    },
    {
      keywords: ['yesterday', 'compare', 'week', 'trend'],
      text: "Yesterday Park Street Goods did $5,820 across 118 orders — today came in at $5,340 and 114 orders, so you're down about 8%. The dip is mostly from the Etsy slowdown after the Weekender Bag oversell and the Walmart outage window this morning. Your 7-day average is $5,610, so today is slightly below normal but within range.",
    },
  ],
  rosa: [
    {
      keywords: ['stock', 'inventory', 'ingredient', 'restock', 'ran out', 'sold out'],
      text: "Pulled Pork sold out at 1 PM today — that's the second Friday in a row. You're moving about 18 portions on peak days. If you want to avoid the stockout, order enough for 22–25 portions on Fridays. The Grilled Chicken Bowl has been your most consistent seller: 18 today, running about 15–20 every service.",
    },
    {
      keywords: ['channel', 'ubereats', 'doordash', 'delivery', 'online'],
      text: "Lunch service breakdown: in-store accounted for $820 (66%), UberEats $280 (23%), DoorDash $140 (11%). UberEats is your strongest delivery channel — average ticket there is $21.40 vs $16.80 on DoorDash. Worth checking if DoorDash fees are eating into margins enough to reconsider.",
    },
    {
      keywords: ['queue', 'order', 'wait', 'ticket', 'time'],
      text: "Your peak queue today was 8 orders at 12:47 PM. Two of those had wait times over 18 minutes — both were delivery orders with the pulled pork bowl. Average ticket time during the rush was 11 minutes. Your walk-in customers moved faster at 7 minutes average.",
    },
    {
      keywords: ['tomorrow', 'prep', 'menu', 'specials'],
      text: "For tomorrow: update the online menu to remove Pulled Pork and add whatever your Saturday special is. You also left the old 'Friday Lunch Combo' live on DoorDash — that promo ended two weeks ago. I'd take that down tonight. UberEats menu looks current.",
    },
  ],
  marcus: [
    {
      keywords: ['stock', 'inventory', 'reorder', 'low'],
      text: "Three items are at reorder point right now: Brass Door Hook (0 units, still live on Amazon), Cabinet Knob Set (4 units, 2 days of stock at current velocity), and Drawer Pull Antique (3 units). The Brass Door Hook is the urgent one — you're showing it as in-stock on Amazon and could oversell tonight. I'd pause that listing first.",
    },
    {
      keywords: ['etsy', 'sync', 'channel', 'amazon', 'listing'],
      text: "Etsy sync has been stale for 14 hours — likely a token expiration. Your last successful sync was yesterday at 4 PM. In that window you've had 6 Amazon orders and 4 Etsy orders, so Etsy inventory counts are 10 units off across your active listings. A manual refresh should fix it; if not, re-authenticate the Etsy connection in channel settings.",
    },
    {
      keywords: ['today', 'revenue', 'orders', 'sales'],
      text: "Webb Supply Co. finished at $912 today — up 8% vs your $845 run rate. 25 orders, average $36.48. Etsy led with $312 despite the sync issue, Amazon second at $184. In-store had a strong afternoon at $365. Your best individual item was Brass Door Hook at 8 units sold — which is also why you're now at zero.",
    },
  ],
  taylor: [
    {
      keywords: ['invoice', 'unpaid', 'overdue', 'payment', 'money'],
      text: "You have three unpaid invoices totaling $680. Riverside Café is the most overdue at 6 days — that's INV-041 for $240. Blue Bottle Coffee owes $280 and it was due today. Stonewall Interiors is 2 days out at $160. Riverside is the one I'd escalate — at 6 days, a phone call is more effective than another email.",
    },
    {
      keywords: ['job', 'project', 'custom', 'deadline', 'this week'],
      text: "Two custom jobs are due this week: the Stonewall Interiors event banner (due Thursday, large format print) and the Blue Bottle Coffee menu card set (due Friday, 50-piece run). You've marked both as 'in progress' but haven't logged any hours yet. If either needs a vendor order, Wednesday is the latest you can place it and still hit Friday.",
    },
    {
      keywords: ['payout', 'deposit', 'cash', 'revenue'],
      text: "Your weekly payout of $420 deposits Monday — that covers this week's collected payments. You still have $680 outstanding so your actual cash position for the week is $420 received, $1,100 owed total. If Riverside and Blue Bottle pay by end of week, you'd be looking at a $700 payout next Monday instead.",
    },
  ],
  jamie: [
    {
      keywords: ['stock', 'lavender', 'reorder', 'candle', 'inventory'],
      text: "Lavender Candle sold out at 1 PM today — you lost about $60 in sales based on your afternoon velocity. It's your top seller at about 3–4 units per day. Your current supplier lead time is 5 days, so if you order tonight you'd have stock by Wednesday. Cedar Soy Candle is also getting low at 2 units — worth adding to that order.",
    },
    {
      keywords: ['today', 'sales', 'revenue', 'best'],
      text: "Today was your best day this week at $312 from 11 transactions — average sale was $28.36. Lavender Candle led before selling out, followed by Cedar Soy and Rose Wax Melts. Your afternoon window (2–5 PM) was your busiest: 6 of 11 sales happened then. That pattern has been consistent all week.",
    },
    {
      keywords: ['payout', 'deposit', 'bank', 'payment'],
      text: "Your $284 payout from yesterday deposits Monday on your weekly payout schedule. Today's $312 will be in next Monday's payout. No holds, no disputes. Your payout account is your Chase checking ending in 4821 — if you want to switch to daily payouts, that's available in payment settings and would cut your float from 7 days to 1–2 days.",
    },
    {
      keywords: ['week', 'trend', 'compare', 'best day'],
      text: "This week so far: Monday $220, Tuesday $240, Wednesday $195, Thursday $284, today $312 — total $1,251, which puts you on pace for about $1,400 for the week if Saturday holds. Last week's total was $1,180, so you're trending up about 18%. The Lavender stockout cost you some of that upside though — you could have hit $1,370+ today.",
    },
  ],
  jordan: [
    {
      keywords: ['invoice', 'overdue', 'outstanding', 'collect', 'payment'],
      text: "You have $4,800 in outstanding invoices right now. Maple & Stone Media is the oldest at 8 days — $1,200 at net-30 terms. Thornfield Events is $840 due tomorrow. Aldercroft Studio is $480 due in 3 days. The Invoice follow-up task can draft reminders for all three if you'd like — you'd review before they go out.",
    },
    {
      keywords: ['revenue', 'today', 'collected', 'income'],
      text: "Today you collected $420 across 2 transactions — a headshot session and a payment link. You're at 110% of your daily run rate. The $4,800 outstanding is the bigger story: if Maple & Stone and Thornfield both pay this week, that's a $2,040 cash injection.",
    },
  ],
}

const FALLBACK: Record<PersonaId, string> = {
  devon: "I'm looking at Park Street Goods right now. You have 812 SKUs across 5 channels, $5,340 in revenue today, and 7 items below reorder threshold. The most urgent thing is the Leather Weekender Bag oversell on Etsy — that needs to be paused before any new orders come in overnight.",
  rosa: "Rosa's Kitchen wrapped service today at $2,340 from 67 transactions — up 18% vs last Friday. The main thing before tomorrow is updating your online menu: Pulled Pork should come down, and the old DoorDash Friday promo is still showing.",
  marcus: "Webb Supply Co. finished at $912 today, up 8% vs run rate. The Brass Door Hook is at zero and still live on Amazon — that's the one thing that needs action tonight. Etsy sync also needs a manual refresh; it's been stale 14 hours.",
  taylor: "Kim Custom Prints has $680 in outstanding invoices — Riverside Café is 6 days overdue at $240. You also have two custom jobs due this week. I'd start with the Riverside call since the invoice is the oldest.",
  jamie: "Jamie's Candle Co. had a great day — $312, your best this week. The one thing to handle tonight is reordering Lavender Candle. It sold out at 1 PM and at 3–4 units per day, you need 5 days lead time to avoid another stockout.",
  jordan: "Reyes Creative Studio has $4,800 in outstanding invoices across 6 clients. The most overdue is Maple & Stone Media at $1,200, now 8 days past due. Thornfield Events is due tomorrow at $840 — send a reminder today.",
}

export function getResponse(personaId: PersonaId, input: string): string {
  const lower = input.toLowerCase()
  const responses = MOCK_RESPONSES[personaId]
  const match = responses.find(r => r.keywords.some(kw => lower.includes(kw)))
  return match ? match.text : FALLBACK[personaId]
}
