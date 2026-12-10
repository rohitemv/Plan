'use strict';
const U = require('../lib/util');
// Public settings only. Nothing secret goes here.
module.exports = (req, res) => U.send(res, 200, {
  pixelId: U.env('META_PIXEL_ID', ''),
  cashfreeMode: U.env('CASHFREE_ENV', 'sandbox') === 'production' ? 'production' : 'sandbox',
  bookingUrl: U.env('BOOKING_URL', ''),
});
