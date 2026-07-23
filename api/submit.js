const { createClient } = require('@supabase/supabase-js')
const { Resend } = require('resend')

const MOOD_SCORE = { 'Sehr Begeistert': 5, 'Begeistert': 4, 'Neutral': 3, 'Unzufrieden': 2, 'Mangelhaft': 1 }
const CAT_SCORE  = { 'Sehr Gut': 5, 'Gut': 4, 'Neutral': 3, 'Unzufrieden': 2, 'Mangelhaft': 1 }
const CAT_KEYS   = ['kat_kommunikation', 'kat_qualitaet', 'kat_termintreue', 'kat_kostensicherheit', 'kat_beratung']
const CAT_LABELS = ['Kommunikation & Umgang', 'Qualität', 'Termintreue', 'Kostensicherheit', 'Fachliche Beratung']

function avgCatScore(d) {
  const scores = CAT_KEYS.map(k => CAT_SCORE[d[k]]).filter(Boolean)
  if (!scores.length) return null
  return (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
}

function ratingBadge(val) {
  const colors = { 'Sehr Gut': '#22863a', 'Gut': '#4a9a5e', 'Neutral': '#a18568', 'Unzufrieden': '#e07030', 'Mangelhaft': '#c0392b' }
  const c = colors[val] || '#666'
  return `<span style="display:inline-block;padding:2px 8px;background:${c};color:#fff;border-radius:2px;font-size:11px;font-weight:600;">${val || '—'}</span>`
}

function emailTemplate(d) {
  const avg = avgCatScore(d)
  const moodScore = MOOD_SCORE[d.erfahrung]
  const stars = moodScore ? '★'.repeat(moodScore) + '☆'.repeat(5 - moodScore) : '—'

  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#eef0ea;font-family:'Helvetica Neue',Arial,sans-serif;color:#141619;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;background:#eef0ea;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border:1px solid #d5d6d0;border-radius:8px;overflow:hidden;">

  <tr><td style="background:#141619;padding:22px 32px;">
    <p style="margin:0;color:rgba(255,255,255,.4);font-size:10px;font-weight:400;letter-spacing:0.2em;text-transform:uppercase;">// ENERGETICS</p>
    <p style="margin:6px 0 0;color:#fff;font-size:18px;font-weight:700;text-transform:uppercase;letter-spacing:-0.02em;">Neues Kunden Feedback</p>
  </td></tr>

  <tr><td style="padding:32px;">

    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    <tr>
      <td width="50%" style="padding-right:8px;">
        <div style="background:#f6f7f3;border:1px solid #d5d6d0;border-radius:4px;padding:14px 16px;">
          <p style="margin:0;font-size:10px;color:#666;text-transform:uppercase;letter-spacing:0.15em;font-weight:600;">Name</p>
          <p style="margin:5px 0 0;font-size:15px;font-weight:600;color:#141619;">${d.name}</p>
        </div>
      </td>
      <td width="50%" style="padding-left:8px;">
        <div style="background:#f6f7f3;border:1px solid #d5d6d0;border-radius:4px;padding:14px 16px;">
          <p style="margin:0;font-size:10px;color:#666;text-transform:uppercase;letter-spacing:0.15em;font-weight:600;">Bauvorhaben</p>
          <p style="margin:5px 0 0;font-size:15px;font-weight:600;color:#141619;">${d.bauvorhaben}</p>
        </div>
      </td>
    </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    <tr>
      <td width="33%" style="padding-right:6px;">
        <div style="background:#141619;border-radius:4px;padding:16px;text-align:center;">
          <p style="margin:0;font-size:20px;color:#a18568;letter-spacing:2px;">${stars}</p>
          <p style="margin:6px 0 0;font-size:10px;color:rgba(255,255,255,.5);text-transform:uppercase;letter-spacing:0.1em;">Gesamteindruck</p>
          <p style="margin:4px 0 0;font-size:13px;color:#fff;font-weight:600;">${d.erfahrung || '—'}</p>
        </div>
      </td>
      <td width="33%" style="padding:0 3px;">
        <div style="background:#f6f7f3;border:1px solid #d5d6d0;border-radius:4px;padding:16px;text-align:center;">
          <p style="margin:0;font-size:26px;font-weight:700;color:#141619;">${avg || '—'}</p>
          <p style="margin:4px 0 0;font-size:10px;color:#666;text-transform:uppercase;letter-spacing:0.1em;">Ø Kategorie</p>
        </div>
      </td>
      <td width="33%" style="padding-left:6px;">
        <div style="background:#f6f7f3;border:1px solid #d5d6d0;border-radius:4px;padding:16px;text-align:center;">
          <p style="margin:0;font-size:14px;font-weight:700;color:#141619;">${d.empfehlung || '—'}</p>
          <p style="margin:4px 0 0;font-size:10px;color:#666;text-transform:uppercase;letter-spacing:0.1em;">Empfehlung</p>
        </div>
      </td>
    </tr>
    </table>

    <p style="margin:0 0 10px;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.15em;color:#666;">// Kategorien</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
    ${CAT_KEYS.map((k, i) => `
    <tr>
      <td style="padding:6px 0;border-bottom:1px solid #eef0ea;">
        <span style="font-size:13px;color:#141619;">${CAT_LABELS[i]}</span>
        <span style="float:right;">${ratingBadge(d[k])}</span>
      </td>
    </tr>`).join('')}
    </table>

    ${d.gefallen ? `
    <p style="margin:0 0 6px;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.15em;color:#666;">// Was hat gefallen</p>
    <p style="margin:0 0 20px;font-size:14px;color:#141619;line-height:1.6;padding:14px 16px;background:#f6f7f3;border-left:3px solid #a18568;border-radius:0 4px 4px 0;">${d.gefallen}</p>
    ` : ''}

    ${d.besser ? `
    <p style="margin:0 0 6px;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.15em;color:#666;">// Was besser machen</p>
    <p style="margin:0 0 20px;font-size:14px;color:#141619;line-height:1.6;padding:14px 16px;background:#f6f7f3;border-left:3px solid #d5d6d0;border-radius:0 4px 4px 0;">${d.besser}</p>
    ` : ''}

    ${d.freitext ? `
    <p style="margin:0 0 6px;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.15em;color:#666;">// Freitext</p>
    <p style="margin:0 0 20px;font-size:14px;color:#141619;line-height:1.6;padding:14px 16px;background:#f6f7f3;border-left:3px solid #d5d6d0;border-radius:0 4px 4px 0;">${d.freitext}</p>
    ` : ''}

  </td></tr>

  <tr><td style="padding:20px 32px;border-top:1px solid #d5d6d0;background:#f6f7f3;">
    <a href="${process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : ''}/dashboard.html" style="display:inline-block;padding:10px 20px;background:#141619;color:#fff;text-decoration:none;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.15em;border-radius:2px;">Dashboard öffnen →</a>
    <p style="margin:12px 0 0;font-size:11px;color:#aaa;">Datum: ${d.datum || new Date().toLocaleDateString('de-DE')}</p>
  </td></tr>

</table>
</td></tr></table>
</body></html>`
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const d = req.body
    if (!d || !d.name || !d.bauvorhaben) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // ── Save to Supabase ──
    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
      const { error } = await supabase.from('feedback_submissions').insert({
        name:                   d.name,
        datum:                  d.datum || null,
        bauvorhaben:            d.bauvorhaben,
        erfahrung:              d.erfahrung || null,
        kat_kommunikation:      d.kat_kommunikation || null,
        kat_qualitaet:          d.kat_qualitaet || null,
        kat_termintreue:        d.kat_termintreue || null,
        kat_kostensicherheit:   d.kat_kostensicherheit || null,
        kat_beratung:           d.kat_beratung || null,
        gefallen:               d.gefallen || null,
        besser:                 d.besser || null,
        empfehlung:             d.empfehlung || null,
        freitext:               d.freitext || null,
        einwilligung_marketing: !!d.einwilligung_marketing,
        nennung:                d.nennung || null,
        ds_ort:                 d.ds_ort || null,
        ds_unterschrift:        d.ds_unterschrift || null,
      })
      if (error) {
        console.error('Supabase error:', error)
        return res.status(500).json({ error: 'Database error', detail: error.message })
      }
    }

    // ── Send notification email (non-blocking) ──
    if (process.env.RESEND_API_KEY && process.env.NOTIFICATION_EMAIL) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY)
        await resend.emails.send({
          from:    'Energetics Feedback <onboarding@resend.dev>',
          to:      process.env.NOTIFICATION_EMAIL,
          subject: `Neues Feedback von ${d.name} — ${d.bauvorhaben}`,
          html:    emailTemplate(d),
        })
      } catch (emailErr) {
        console.error('Email error (non-fatal):', emailErr)
      }
    }

    return res.status(200).json({ success: true })
  } catch (err) {
    console.error('Submit error:', err)
    return res.status(500).json({ error: 'Submission failed' })
  }
}
