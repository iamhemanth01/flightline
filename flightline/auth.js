import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Fill these in from your Supabase project (Project Settings -> API Keys).
// Use the PUBLISHABLE key (sb_publishable_...), not the legacy anon (JWT) key
// or the secret key. The publishable key is safe to expose client-side —
// it only grants what your Row Level Security policies allow, which is why
// the SQL setup matters. Never put the secret (sb_secret_...) key here.
const SUPABASE_URL = 'https://lwczjbiiykwzlqrevwro.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_TklyL0fxQnkTHO04ygLfOw_30iJKWQp';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
window.supabase = supabase; // index.html uses this directly to read/write trips + profile

function setUser(session) {
  window.flightlineUser = session ? session.user : null;
  window.dispatchEvent(new CustomEvent('flightline:auth', { detail: window.flightlineUser }));
}

window.FlightlineAuth = {
  async signup(email, password) {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) { alert(error.message); return; }
    alert('Check your email to confirm your account, then sign in.');
  },
  async login(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { alert(error.message); return; }
  },
  async logout() {
    await supabase.auth.signOut();
  }
};

supabase.auth.onAuthStateChange((_event, session) => {
  setUser(session);
});

supabase.auth.getSession().then(({ data }) => {
  setUser(data.session);
});
