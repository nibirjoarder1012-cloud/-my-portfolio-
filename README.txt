NIBIR PORTFOLIO - dynamic version + admin dashboard

Files
  index.html              website
  admin/index.html        admin dashboard  (yoursite.com/admin)
  css/                    design
  img/icons/              social icons (Simple Icons)
  js/firebase-config.js   Firebase config (ekhane bosate hobe)
  js/content.js           default content
  firestore.rules         security rules

1) EKHONI TEST (demo mode, kono setup lage na)
  index.html ar admin/index.html browser e khulun. Admin e change kore "Save & publish" din,
  tarpor site reload korun. Demo mode e data SUDHU oi browser e thake, login nai.
  Jodi file theke khulle change na dekhay, folder e ei command chalan:
      python -m http.server 8000
  tarpor http://localhost:8000 ar http://localhost:8000/admin khulun.

2) LIVE (sobai change dekhbe) - Firebase setup
  a. console.firebase.google.com e project banan.
  b. Build > Authentication > Sign-in method > Email/Password enable.
     Users tab > Add user (apnar email + strong password).
  c. Build > Firestore Database > Create database (production mode).
  d. Firestore > Rules tab e firestore.rules er sob lekha paste kore Publish.
  e. Firestore > Data: "admins" name e collection banan. Document ID = apnar user er
     UID (Authentication > Users theke copy). Jekono ekta field din, jemon role: "admin".
  f. (Kora hoyeche: my-portfolio-11e8b er config js/firebase-config.js e boshano ache.)
  f-old. Project settings > Your apps > Web (</>) app add kore config er
     apiKey, authDomain, projectId, appId js/firebase-config.js e bosan.
  g. Folder ta Vercel / Netlify / GitHub Pages / Firebase Hosting e upload din.
     (Authentication > Settings > Authorized domains e apnar domain add korun.)
  h. yoursite.com/admin e login kore ekbar "Save & publish" din.

  Demo mode e kora change automatic Firebase e jay na. Age Backup > Download backup,
  pore live admin e Backup > restore > Save.

3) LIVE KORAR AGE
  - Admin > General e public email din; khali rakhle email link dekhabe na.
  - GitHub, LinkedIn, Resume link din. Khali thakle button gulo faded thake.
  - Admin > Hero te apnar photo upload din (samne takano, background chara PNG).
    Tarpor slider diye photo, beanie ar chosma mukher sathe milie nin.

NOTE
  - Image upload auto compress hoy ar Firestore e thake (Firebase Storage lage na).
  - Contact form: live mode e message Admin > Messages e ashe; demo mode e public email
    set thakle visitor er email app khule. Spam beshi hole Firebase App Check chalu korun.
  - Returning visitor prothome cached content dekhe; Firebase live thakle notun change auto update hoy.
