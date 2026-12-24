const ONESIGNAL_APP_ID = 'c543a4c6-6818-4c5a-9fec-b5b32f632479';
const ALLOWED_ORIGIN = 'https://tschierstedt.github.io';

const corsHeaders = {
  'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: corsHeaders });
  }

  const apiKey = process.env.ONESIGNAL_REST_API_KEY;
  if (!apiKey) {
    return new Response('ONESIGNAL_REST_API_KEY fehlt', { status: 500, headers: corsHeaders });
  }

  try {
    const { title, message, url } = await req.json();
    if (!title && !message) {
      return new Response('Kein Inhalt', { status: 400, headers: corsHeaders });
    }

    const res = await fetch('https://api.onesignal.com/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Key ${apiKey}`
      },
      body: JSON.stringify({
        app_id: ONESIGNAL_APP_ID,
        target_channel: 'push',
        included_segments: ['Total Users'],
        headings: { de: title || 'Los Dartos', en: title || 'Los Dartos' },
        contents: { de: message || title, en: message || title },
        url: url || 'https://tschierstedt.github.io/los-dartos-sync/'
      })
    });

    const data = await res.json();
    return new Response(JSON.stringify({ ok: res.ok, data }), {
      status: res.ok ? 200 : 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
};
