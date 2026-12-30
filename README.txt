Huluchereta - plain HTML, CSS and JavaScript (no framework, no build step)

RUN
  Open it through WAMP (see README.md). copy the whole folder to WAMP's www folder (C:\wamp64\www\huluchereta) and open http://localhost/huluchereta/

DATABASE
  Import database/huluchereta.sql in phpMyAdmin first (see README.md).

FIRST LOGIN
  Open setup-admin.php once to create your own Super Admin, then delete that file.
  No demo data is included.

BEFORE USING FOR REAL
  1. js/api.js already talks to the PHP backend (api folder).
  2. Email codes: set EMAIL_VERIFY_ENDPOINT in js/data.js.

IMAGES
  images/ holds your logo (also the favicon) and the slideshow photos.
  Change the photo list or speed at the top of js/data.js.

FILES
  index.html            page shell
  css/styles.css        all styling
  js/data.js            option lists and sample data
  js/utils.js           validation and safe HTML helper
  js/icons.js           SVG icons
  js/api.js             calls to the PHP API
  database/             huluchereta.sql (import into MySQL)
  api/                  PHP backend
  js/state.js           app data
  js/views-*.js         screens
  js/actions.js         button and form logic
  js/app.js             drawing the page and handling events
