# Squidgepot

A squishy toy game. Drop soft toys into the jar; two the same squidge into a bigger one. Endless jar, 100 orders, a different daily jar, five toy sets, a sticker book, a squishy maker, a room to decorate, a squeeze table, and races against the computer or a friend. Everything but friend races works offline once installed. Nothing costs money, and progress stays on the device.

**Play or install:** https://lukel00.github.io/Squidgepot/ (on Android, open it in Chrome and tap Install; on iPhone, open it in Safari, then Share and Add to Home Screen)

| File | What it does |
|---|---|
| toys.js | shapes, colours and faces of the toys |
| sets.js | the sea, space, food and season toys, the maker and the secret squishies |
| phys.js | soft bodies in the jar |
| gl.js | drawing and the fourteen fillings |
| table.js | the big toy on the squeeze table |
| scene.js | the room, jar and table |
| audio.js | all sounds and music, made in code |
| orders.js | the 100 orders |
| game.js | rules, the jar, touch and saving |
| screens.js | results, sticker book, maker, room, settings |
| studio.js | tools of the squeeze table, two toys at once, drawing on your own squishy |
| duel.js, direct.js | racing the computer or a friend |
| app.js, sw.js | installing and offline play |

Friend races use [PeerJS](https://github.com/peers/peerjs) (MIT, peerjs-LICENSE). Its public server introduces the two devices by a six-letter code, then they talk straight to each other, so each can see the other's internet address. No names are sent and there is no chat.

The lettering is Grandstander, under the SIL Open Font License (fonts/OFL.txt).
