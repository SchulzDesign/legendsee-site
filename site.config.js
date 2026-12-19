// Legendsee site settings.
//
// This is the only file to edit when the name, domain, colors, or waitlist
// address change. The page reads these values on load.
//
// Rename:        change `brand` (for example "Legendsee" → "Legasee").
// Domain:        change `domain`, then update CNAME to the same host.
// Colors:        change a value below. Keys are the CSS variables.
//                Forest & Cream tokens from Figma Design Exploration
//                bvzCo56MinnTHn52Pl90E2.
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
    // Figma Design Exploration bvzCo56MinnTHn52Pl90E2
    "--paper": "#FEFAE0", // color/surface/canvas → neutral/50 / ob/cream
    "--paper-raised": "#FFFDF7", // color/surface/raised → neutral/0
    "--ink": "#1E1C18", // color/text/primary → neutral/950
    "--mute": "#635B4B", // color/text/muted → neutral/700
    "--line": "#D8CEB0", // color/border/warm → neutral/150
    "--line-control": "#8F8775", // color/border/control → neutral/500
    "--sage-50": "#F5F8ED", // theme/accent-faint → olive/50
    "--sage-100": "#D9E2C1", // color/action/selected-bg → olive/100
    "--sage-300": "#A6B186", // color/nav/indicator → olive/300
    "--sage-500": "#768350", // olive/500
    "--sage-700": "#606C38", // color/action/primary → olive/600 / ob/olive
    "--sage-900": "#283618", // color/action/forest → forest/700 / ob/forest
    "--clay": "#CC5E39", // clay/500
    "--danger": "#993000", // color/status/error/text → clay/700
  },
};

(function applySite() {
  var site = window.SITE || {};
  var colors = site.colors || {};
  var root = document.documentElement;
  Object.keys(colors).forEach(function (name) {
    root.style.setProperty(name, colors[name]);
  });
  root.setAttribute("data-brand", String(site.brand || "Legendsee").toLowerCase());
})();
