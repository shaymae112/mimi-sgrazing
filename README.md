# Mimi's website

Upload everything in this folder to the GitHub repository that serves mimisgrazing.com, replacing the old `index.html`.
Leave the `CNAME` file in the repository where it is: it connects your domain.

## Before you publish
Open `config.js` and add your WhatsApp number and email. Until you do, those links stay hidden.
`minDaysAhead` sets the earliest event date customers can pick.

## How orders work
`order.html` uses the same order service as the current order page, so requests go to the same Orders sheet.
Prices, cheeses, cold cuts, boxes and board sizes in the order builder come from the sheet.
The size tables and "from" prices on `menu.html` and `index.html` are typed in, so update them if the sheet changes.

## Loading screen and motion
Both live in `motion.js`. Visitors who have reduced motion switched on get a still version.

## Changing photos
Replace a file in `img/` with one of the same name.

## Videos
`video/film.mp4` (wide screens) and `video/film-tall.mp4` (phones) play on the homepage. `video/reel-1.mp4` to `reel-4.mp4` are your reels: they play on the homepage, Our story, the gallery and the contact page.
To swap one, save the new video under the same name, MP4, and replace the matching `.jpg` too: it shows while the video loads. In the gallery, a reel plays with sound when someone taps it. Reels should be vertical. Keep each file under about 6 MB.

## Music on the homepage
The homepage film plays `video/film-sound.m4a`, an original piece made for this site. To use another song:
1. Make sure you have permission to use it on a business website. A streaming subscription doesn't cover this, and nor does Instagram's music library.
2. Put the file (MP3 or M4A) in the `video` folder.
3. In `config.js`, change `filmSound` to its name, for example `"video/my-song.mp3"`.

Browsers only allow sound after a visitor taps or clicks, so on most visits it starts then. The Sound button turns it on and off.

## Lighter copies for phones
`img/m`, `cut/m` and `video/m` hold smaller copies so phones load quickly. Upload them with everything else. If you swap a photo or a reel, replace its smaller copies too (same names), or phones will keep showing the old one.

## The board
The homepage board is your real photograph shown in 3D by `board3.js`: the camera is tilted, and each piece of food falls into its place as you scroll. It uses `pieces.js`, `img/board-empty.jpg`, `img/board-top.jpg` and the `cut/` folder. Upload all of them. If a device can't show 3D, a flat version of the same photograph fills up instead. The menu and order pages use the same photographs to show what a customer has chosen.

## Catering form
The form on `catering.html` sends to the same service as your orders. It needs one addition there first: follow the steps at the top of `Catering-form.gs`, which was sent to you separately. Keep that file out of the website folder. Until then, the form hands the customer's answers to WhatsApp, email or Instagram instead.

## Landing headline
The handwritten word follows the film: the times are in `motion.js`, next to "drizzled". Change them if you change the film.

## Enquiry form
The form on `contact.html` opens the message in WhatsApp if `config.js` has your number, otherwise in email if it has your address, otherwise it copies the message and opens your Instagram chat.
The round WhatsApp shortcut on every page except Order appears once the number is added.
