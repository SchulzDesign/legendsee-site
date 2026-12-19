// Legendsee site settings.
//
// This is the only file to edit when the name, domain, colors, or waitlist
// address change. The page reads these values on load.
//
// Rename:        change `brand` (for example "Legendsee" → "Legasee").
// Domain:        change `domain`, then update CNAME to the same host.
// Colors:        change a value below. Keys are the CSS variables.
// Waitlist: the page posts to ${supabaseUrl}/rest/v1/waitlist with the
// publishable key. That key is meant for the browser. The table only allows
// inserts. Leave waitlistEndpoint empty.
//
// To send signups somewhere else, set waitlistEndpoint to a full https URL.
// The page then posts { "email", "source": "landing" } there and does not
// send the Supabase key. http is accepted only for localhost.
window.SITE = {
  brand: "Legendsee",
  domain: "legendsee.com",
  supabaseUrl: "https://kcidzhwpswfsehaeqtau.supabase.co",
  supabaseKey: "sb_publishable_0TQVdDIG5CB0GWVMbGejww_3kX21Fam",
  waitlistEndpoint: "",
  colors: {
    "--paper": "#F6F1E7",
    "--paper-raised": "#FFFCF7",
    "--ink": "#1E2A22",
    "--mute": "#5C675F",
    "--line": "#E2D9CB",
    "--sage-50": "#EEF3EC",
    "--sage-100": "#DCE6D6",
    "--sage-300": "#A9C0A0",
    "--sage-500": "#6E8F68",
    "--sage-700": "#3F5C3C",
    "--sage-900": "#243528",
    "--clay": "#C46A45",
    "--danger": "#9B3D3D",
  },
};

(function applyColors() {
  var colors = (window.SITE && window.SITE.colors) || {};
  var root = document.documentElement;
  Object.keys(colors).forEach(function (name) {
    root.style.setProperty(name, colors[name]);
  });
})();
