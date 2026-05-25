const db = require('../config/db');

// ─────────────────────────────────────────────────────────────────────────────
// Ayve — role-aware smart assistant
//
// Resolution order:
//   1. chatbot_kb table  (static FAQ — guaranteed answer for every quick hint)
//   2. Dynamic DB query handlers  (live data: events, registrations, revenue…)
//   3. Contextual fallback  (helpful suggestions, never a dead-end)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Look up the chatbot_kb table for a matching entry.
 * Splits each row's keywords CSV and tests whether any phrase
 * in those keywords appears as a substring of the user message.
 *
 * Returns the row with the lowest priority number that matches,
 * or null if nothing matches OR if the table doesn't exist yet.
 */
async function lookupKB(msg, role) {
  try {
    // Fetch rows that apply to this role or to everyone
    const [rows] = await db.query(
      `SELECT intent, keywords, response, role_target, priority
       FROM chatbot_kb
       WHERE role_target = 'All' OR role_target = ?
       ORDER BY priority ASC`,
      [role]
    );

    for (const row of rows) {
      const kbWords = row.keywords.toLowerCase().split(',').map(k => k.trim());

      // Check if ANY kb phrase appears as a substring of the message
      const matched = kbWords.some(phrase => {
        if (phrase.length < 3) return false;
        return msg.includes(phrase);
      });

      if (matched) return row;
    }
  } catch (kbErr) {
    // Table may not exist yet (seed not run) — silently skip KB lookup
    // and fall through to dynamic handlers
    console.warn('Ayve KB lookup skipped (table may not exist):', kbErr.code || kbErr.message);
  }
  return null;
}

/**
 * POST /api/chat
 * Ayve — role-aware smart assistant backed by live DB data + knowledge base
 */
const chat = async (req, res) => {
  try {
    const { message } = req.body;
    const role     = req.user?.role;
    const userId   = req.user?.id;
    const userName = req.user?.name || 'there';
    const firstName = userName.split(' ')[0];
    const msg      = (message || '').toLowerCase().trim();

    if (!msg) {
      return res.json({ success: true, reply: `Hi ${firstName}! 👋 I'm **Ayve**. Ask me anything!` });
    }

    // ════════════════════════════════════════════════════════════════
    // STEP 1 — Check Knowledge Base (static FAQ)
    // ════════════════════════════════════════════════════════════════
    const kbMatch = await lookupKB(msg, role);
    if (kbMatch) {
      // Replace {name} placeholder with user's first name
      const reply = kbMatch.response.replace(/\{name\}/g, firstName);
      return res.json({ success: true, reply });
    }

    // ════════════════════════════════════════════════════════════════
    // STEP 2 — Dynamic DB query handlers (all original logic preserved)
    // ════════════════════════════════════════════════════════════════

    // ── STUDENT handlers ─────────────────────────────────────────────
    if (role === 'Student') {

      // ── My certificates / achievements ──────────────────────────
      if (/\b(certificate|achievement|prize|award|result|my result|my certificate|my achievement)\b/.test(msg)) {
        const [rows] = await db.query(
          `SELECT pa.result, pa.certificate_issued, e.event_name, e.event_date, e.event_type
           FROM participant pa
           JOIN registration r ON pa.registration_id = r.registration_id
           JOIN event e ON r.event_id = e.event_id
           WHERE r.student_id = ? AND pa.participation_status = 'Participated'
           ORDER BY e.event_date DESC`, [userId]
        );
        if (!rows.length) {
          return res.json({ success: true, reply: "You haven't participated in any events yet. Register for events to earn achievements! 🎓" });
        }
        const list = rows.map(r =>
          `• **${r.event_name}** (${r.event_type})\n  ${r.result || 'Participated'} ${r.certificate_issued ? '🏅 *Certificate issued*' : '⏳ *Certificate pending*'}`
        ).join('\n\n');
        return res.json({ success: true, reply: `**Your Achievements:**\n\n${list}` });
      }

      // ── My registrations ────────────────────────────────────────
      if (/\b(my registration|my reg|registered event|enrolled|my event|show my registration)\b/.test(msg)) {
        const [rows] = await db.query(
          `SELECT e.event_name, r.status, e.event_date, e.event_type
           FROM registration r
           JOIN event e ON r.event_id = e.event_id
           WHERE r.student_id = ?
           ORDER BY r.registration_date DESC LIMIT 6`, [userId]
        );
        if (!rows.length) {
          return res.json({ success: true, reply: "You haven't registered for any events yet. Browse events to get started! 📅" });
        }
        const list = rows.map(r =>
          `• **${r.event_name}** — ${r.status}\n  📅 ${new Date(r.event_date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}`
        ).join('\n\n');
        return res.json({ success: true, reply: `**Your Recent Registrations:**\n\n${list}` });
      }

      // ── Upcoming events list ─────────────────────────────────────
      if (/\b(upcoming event|all event|browse event|available event|list event|show event|events? list|show upcoming)\b/.test(msg)) {
        const [rows] = await db.query(
          `SELECT e.event_name, e.event_date, e.event_type, e.registration_fee, e.event_status,
           v.venue_name
           FROM event e LEFT JOIN venue v ON e.venue_id = v.venue_id
           WHERE e.event_status = 'Upcoming'
           ORDER BY e.event_date ASC LIMIT 5`
        );
        if (!rows.length) {
          return res.json({ success: true, reply: "There are no upcoming events right now. Check back later! 📅" });
        }
        const list = rows.map(e =>
          `• **${e.event_name}** (${e.event_type})\n  📅 ${new Date(e.event_date).toLocaleDateString('en-IN', { dateStyle: 'long' })} | 📍 ${e.venue_name || 'TBD'} | 💰 ₹${e.registration_fee}`
        ).join('\n\n');
        return res.json({ success: true, reply: `**Upcoming Events:**\n\n${list}` });
      }

      // ── Specific event info ──────────────────────────────────────
      const aboutMatch = msg.match(/(?:about|info|details?|tell me about|describe|what is|what's|when is)\s+(.+)/);
      if (aboutMatch) {
        const keyword = `%${aboutMatch[1].replace(/[?!.,]/g, '').trim()}%`;
        const [rows] = await db.query(
          `SELECT e.*, v.venue_name, v.location, o.organizer_name
           FROM event e
           LEFT JOIN venue v ON e.venue_id = v.venue_id
           LEFT JOIN organizer o ON e.organizer_id = o.organizer_id
           WHERE e.event_name LIKE ? LIMIT 1`, [keyword]
        );
        if (!rows.length) {
          return res.json({ success: true, reply: `I couldn't find an event matching "*${aboutMatch[1]}*". Try with a different keyword, or check the Events page.` });
        }
        const e = rows[0];
        const reply = `**${e.event_name}** 🎉\n\n📌 Type: ${e.event_type}\n📅 Date: ${new Date(e.event_date).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' })}\n📍 Venue: ${e.venue_name || 'TBD'} (${e.location || ''})\n👤 Organizer: ${e.organizer_name || 'TBD'}\n💰 Fee: ₹${e.registration_fee}\n🏷 Status: **${e.event_status}**\n👥 Capacity: ${e.capacity} seats\n\n📝 ${e.description || 'No description yet.'}`;
        return res.json({ success: true, reply });
      }

      // ── Fee queries ──────────────────────────────────────────────
      if (/\b(fee|cost|price|charge|how much|pay|amount)\b/.test(msg)) {
        const [rows] = await db.query(
          `SELECT event_name, registration_fee, event_status FROM event
           WHERE event_status = 'Upcoming' ORDER BY registration_fee ASC`
        );
        if (!rows.length) return res.json({ success: true, reply: "No upcoming events at the moment." });
        const list = rows.map(e => `• **${e.event_name}**: ${Number(e.registration_fee) === 0 ? '🆓 Free' : `₹${e.registration_fee}`}`).join('\n');
        return res.json({ success: true, reply: `**Registration Fees — Upcoming Events:**\n\n${list}` });
      }

      // ── Venue/location ───────────────────────────────────────────
      if (/\b(venue|location|hall|auditorium|theatre|where|campus venue|show.*venue|all venue)\b/.test(msg)) {
        const [rows] = await db.query(`SELECT * FROM venue ORDER BY venue_name`);
        if (!rows.length) return res.json({ success: true, reply: "No venues have been added yet." });
        const list = rows.map(v =>
          `• **${v.venue_name}** — ${v.location || 'Location TBD'}\n  👥 ${v.capacity} seats${v.has_projector ? ' | 📽 Projector' : ''}`
        ).join('\n\n');
        return res.json({ success: true, reply: `**Campus Venues:**\n\n${list}` });
      }
    }

    // ── ORGANIZER handlers ───────────────────────────────────────────
    if (role === 'Organizer') {

      // ── Free venues on a date ────────────────────────────────────
      const datePatterns = [
        msg.match(/(?:free|available|empty|vacant|open)\s+venue.*?(?:on\s+)?(.+)/i),
        msg.match(/venue.*?(?:free|available|empty|vacant).*?(?:on\s+)?(\d{4}-\d{2}-\d{2}|\w+\s+\d+)/i),
      ].find(Boolean);

      if (datePatterns || /\b(free venue|available venue|venue.*free|which venue|unoccupied|free venues today)\b/.test(msg)) {
        const [allVenues] = await db.query(`SELECT * FROM venue ORDER BY venue_name`);
        let occupiedIds = [];
        let parsedDate = null;

        if (datePatterns) {
          try {
            parsedDate = new Date(datePatterns[1]);
            if (isNaN(parsedDate.getTime())) parsedDate = null;
          } catch (_) { parsedDate = null; }
        }

        // "today" keyword
        if (!parsedDate && /\btoday\b/.test(msg)) {
          parsedDate = new Date();
        }

        if (parsedDate) {
          const dateStr = parsedDate.toISOString().split('T')[0];
          const [occ] = await db.query(
            `SELECT DISTINCT venue_id FROM event
             WHERE DATE(event_date) = ? AND event_status != 'Cancelled' AND venue_id IS NOT NULL`,
            [dateStr]
          );
          occupiedIds = occ.map(o => o.venue_id);
        }

        const free = parsedDate ? allVenues.filter(v => !occupiedIds.includes(v.venue_id)) : allVenues;
        const dateLabel = parsedDate
          ? ` on **${parsedDate.toLocaleDateString('en-IN', { dateStyle: 'long' })}**`
          : '';
        if (!free.length) {
          return res.json({ success: true, reply: `All venues are booked${dateLabel}. Try a different date! 📅` });
        }
        const list = free.map(v =>
          `• **${v.venue_name}** — ${v.location || 'TBD'}\n  👥 ${v.capacity} seats${v.has_projector ? ' | 📽 Projector' : ''}`
        ).join('\n\n');
        return res.json({ success: true, reply: `**Available Venues${dateLabel}:**\n\n${list}\n\n*Contact Admin to book a venue for your event.*` });
      }

      // ── All venues ───────────────────────────────────────────────
      if (/\b(venue|hall|auditorium|all venue|show venue|venue list|all venues)\b/.test(msg)) {
        const [rows] = await db.query(`SELECT * FROM venue ORDER BY venue_name`);
        if (!rows.length) return res.json({ success: true, reply: "No venues found. Ask Admin to add venues." });
        const list = rows.map(v =>
          `• **${v.venue_name}**\n  📍 ${v.location || 'TBD'} | 👥 ${v.capacity} seats${v.has_projector ? ' | 📽 Projector' : ''}`
        ).join('\n\n');
        return res.json({ success: true, reply: `**All Campus Venues:**\n\n${list}` });
      }

      // ── My event registrations ───────────────────────────────────
      if (/\b(registration|how many|enrolled|students?\s+register|my event registration|event registration)\b/.test(msg)) {
        const [rows] = await db.query(
          `SELECT e.event_name, COUNT(r.registration_id) as count, e.event_status
           FROM event e LEFT JOIN registration r ON r.event_id = e.event_id
           WHERE e.organizer_id = ?
           GROUP BY e.event_id ORDER BY e.event_date DESC LIMIT 6`, [userId]
        );
        if (!rows.length) return res.json({ success: true, reply: "You haven't created any events yet." });
        const list = rows.map(e => `• **${e.event_name}** (${e.event_status}): **${e.count}** registration${e.count !== 1 ? 's' : ''}`).join('\n');
        return res.json({ success: true, reply: `**Your Event Registrations:**\n\n${list}` });
      }

      // ── My events ─────────────────────────────────────────────────
      if (/\b(my event|my schedule|my upcoming|event status|show my event)\b/.test(msg)) {
        const [rows] = await db.query(
          `SELECT event_name, event_date, event_status, capacity FROM event
           WHERE organizer_id = ? ORDER BY event_date DESC LIMIT 6`, [userId]
        );
        if (!rows.length) return res.json({ success: true, reply: "You have no events yet. Create your first event from the Events section! 🎯" });
        const list = rows.map(e =>
          `• **${e.event_name}** — **${e.event_status}**\n  📅 ${new Date(e.event_date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}`
        ).join('\n\n');
        return res.json({ success: true, reply: `**Your Events:**\n\n${list}` });
      }
    }

    // ── ADMIN handlers ───────────────────────────────────────────────
    if (role === 'Admin') {

      if (/\b(total student|how many student|student count|number of student)\b/.test(msg)) {
        const [[row]] = await db.query('SELECT COUNT(*) as cnt FROM student');
        return res.json({ success: true, reply: `📊 There are currently **${row.cnt} students** registered in the system.` });
      }
      if (/\b(total event|how many event|event count|number of event)\b/.test(msg)) {
        const [[{ cnt }]] = await db.query('SELECT COUNT(*) as cnt FROM event');
        const [[{ upcoming }]] = await db.query("SELECT COUNT(*) as upcoming FROM event WHERE event_status = 'Upcoming'");
        const [[{ completed }]] = await db.query("SELECT COUNT(*) as completed FROM event WHERE event_status = 'Completed'");
        return res.json({ success: true, reply: `📊 **${cnt} total events** — **${upcoming} upcoming**, **${completed} completed**.` });
      }
      if (/\b(revenue|income|total money|earning|payment total|how much.*earn|total revenue)\b/.test(msg)) {
        const [[{ total }]] = await db.query("SELECT COALESCE(SUM(amount),0) as total FROM payment WHERE payment_status = 'Success'");
        return res.json({ success: true, reply: `💰 **Total Revenue Collected: ₹${Number(total).toLocaleString('en-IN')}**` });
      }
      if (/\b(pending|unconfirmed|approval|pending reg|pending registration)\b/.test(msg)) {
        const [[{ cnt }]] = await db.query("SELECT COUNT(*) as cnt FROM registration WHERE status = 'Pending'");
        return res.json({ success: true, reply: `⏳ There are **${cnt} pending registrations** awaiting your approval. Go to Registrations to manage them.` });
      }
      if (/\b(organizer|how many organizer)\b/.test(msg)) {
        const [[{ cnt }]] = await db.query('SELECT COUNT(*) as cnt FROM organizer');
        return res.json({ success: true, reply: `👤 **${cnt} organizers** are registered in the system.` });
      }
      if (/\b(feedback|rating|average rating|avg rating)\b/.test(msg)) {
        const [[{ cnt, avg }]] = await db.query('SELECT COUNT(*) as cnt, AVG(rating) as avg FROM feedback');
        return res.json({ success: true, reply: `💬 **${cnt} feedback entries** submitted.\nAverage rating: **${avg ? Number(avg).toFixed(1) : 'N/A'} ⭐**` });
      }
      if (/\b(venue|how many venue|venue count)\b/.test(msg)) {
        const [[{ cnt }]] = await db.query('SELECT COUNT(*) as cnt FROM venue');
        return res.json({ success: true, reply: `📍 **${cnt} venues** registered in the system.` });
      }
      if (/\b(sponsor|sponsorship)\b/.test(msg)) {
        const [[{ cnt }]] = await db.query('SELECT COUNT(*) as cnt FROM sponsor');
        const [[{ confirmed }]] = await db.query("SELECT COUNT(*) as confirmed FROM sponsor WHERE sponsorship_status = 'Confirmed'");
        return res.json({ success: true, reply: `🏢 **${cnt} total sponsors** — **${confirmed} confirmed**.` });
      }
    }

    // ════════════════════════════════════════════════════════════════
    // STEP 3 — Contextual fallback (never a dead-end)
    // ════════════════════════════════════════════════════════════════
    const fallbacks = {
      Student: `I didn't quite catch that, **${firstName}**! 🤔 Here are some things I can help with:\n\n• *"Show upcoming events"* — view all upcoming events\n• *"My registrations"* — check your registrations\n• *"How to register?"* — step-by-step guide\n• *"My certificates"* — view your achievements\n• *"Payment methods"* — supported payment modes\n• *"Show all venues"* — campus venue list\n\nOr try: *"Tell me about [event name]"*`,

      Organizer: `I didn't quite catch that, **${firstName}**! 🤔 Here are some things I can help with:\n\n• *"Free venues today"* — check venue availability\n• *"All venues"* — full venue list\n• *"My event registrations"* — registration counts\n• *"My events"* — your event schedule\n• *"How to create an event?"* — event creation guide\n• *"Sponsor information"* — sponsorship details`,

      Admin: `I didn't quite catch that, **${firstName}**! 🤔 Here are some things I can help with:\n\n• *"How many students?"* — student count\n• *"Total revenue"* — revenue summary\n• *"Pending registrations"* — approval queue\n• *"How many events?"* — event statistics\n• *"System overview"* — full dashboard summary\n• *"Average rating"* — feedback stats`,
    };
    return res.json({ success: true, reply: fallbacks[role] || fallbacks.Admin });

  } catch (err) {
    console.error('Ayve chat error:', err);
    return res.status(500).json({ success: false, reply: "Something went wrong on my end. Please try again! 🔄" });
  }
};

module.exports = { chat };
