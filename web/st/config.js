/* The Santa Tree – ONE place for the things we change often.
   Everything here is read by index.html / deco.js. To release, hide or lock something, change it here and republish.
   (Texts in 8 languages live in ui-text.js and premium-text.js; decoration pictures in deco-img.js and deco-premium.js.) */
window.SANTA_CONFIG={
  version:'v1-candidate-3',

  /* ---- what is premium (needs the season pass) -------------------------------------------------
     freeDays: days 1–3 are free with everything. From the next day on, the things marked true below need the pass.
     The ordinary ornaments, garlands, presents, snow, sky, spin and tree colours stay free. */
  /* ---- which days are finished and shown (nav.js) --------------------------------------------
     days:4 = days 1–4 work as usual; day 5 and later say "Coming soon" in the overview and cannot be opened.
     Raise the number as you finish days (25 = everything). Preview mode (the tick box at the bottom of the page) always opens every day, so you can keep working on later days. */
  /* openEarly = how many days are open before their own date (1 = day 1 is always there). Every other day appears on its date –
     also the free days 2 and 3. Days that have not arrived are hidden in the overview; a lock there only means "season pass". */
  /* 1 Dec: the walk in through Santa's front door after the film (walkin.js). walkin:false = off; banner:false = no green tree banner. */
  intro:{ walkin:true, banner:true },
  release:{ days:4, openEarly:2 },   // 28 Nov: days 1 and 2 are open from the start; day 3 can be peeked at (locked) until its date

  /* A small tilt of the tree (tilt.js): the visitor can look at the tree a little from above or from below (slider in the Spin menu).
     It only bends the film picture and moves the decorations with it – the film, the tracking and saved trees are untouched.
     on:false = switched off completely (everything is exactly as before).  above / below = how far, in degrees (keep above ≤ 10, below ≤ 6:
     beyond that the picture starts to look stretched).  follow = how much the tree follows the mouse up and down on a computer (0 = not at all). */
  tilt:{ on:true, above:27, below:16, follow:.2 },
  /* Turn the tree by dragging it (turn.js): drag left/right on the tree; with a mouse, up/down tilts it too (phones: the page scrolls up/down as usual).
     on:false = off.  speed: 1 = the branches follow the finger; 2 = twice as fast.  resume: seconds before it turns on its own again. */
  turn:{ on:true, speed:1, resume:1.2 },

  /* The season-pass price shown on the page, by the visitor's country. Only used outside WordPress (the preview):
     on WordPress the prices come from Santa Tree → Settings, and the server always decides what is charged. Keep the two the same. */
  pricing:{ regions:{ se:{price:35,currency:'SEK'}, eu:{price:3,currency:'EUR'}, gb:{price:2.5,currency:'GBP'}, row:{price:3.5,currency:'USD'} },
    eu:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE'] },

  freeDays:3,          // before December: days 1–3 can be peeked at with everything
  refundBy:20,         // 30 Nov: refunds must be asked for within 14 days of buying and no later than this December day (1 Dec: the 20th – 4 days before the season ends on Christmas Eve; terms.html says the same)
  freeLongUntil:13,    // 30 Nov: a first visit up to this December day gives 3 free days from that day; later first visits give 1 free day (index.html freeOK)
  /* 30 Nov, evening: SALES OFF for now – nothing can be bought, so everything is free (decorations, delights, looks, music, all puzzles).
     The days still open on their own dates as usual. The Unlock buttons, the payment sheet and the card's "Card + gift" option are hidden.
     Set on:true to sell the season pass and gifts again (then the rules under premium below apply). */
  sales:{ on:false },
  /* 1 Dec: the Minimalist Challenge above the day dots (minimal.js). prem:true = needs the season pass (a padlock shows) once sales are on. on:false = gone */
  minimal:{ on:true, prem:false },

  premium:{
    music:true,         // all tracks in the playlist
    delights:true,      // ✦ decorations (photo-real ones), the living ones (animals, stove) and walking Santa
    looks:true,         // the pink and light-blue tree, the white pearl sky, the black, wine-red and birch bookcase
    presents:false      // set true to put the Christmas Eve presents (teddy bears) behind the pass too
  },
  /* which decorations count as "delights" (checked in deco.js: item.adv / item.live / kind 'santa') */
  delightKinds:{adv:true, live:true, santa:true},

  /* ---- NEW DECORATIONS (add after go live – see CHANGE-GUIDE.md) --------------------------------
     One line per decoration. Put the picture (webp/png, see-through background) in the folder new/ and add:
       {id:'rockinghorse', kind:'hang', src:'new/rockinghorse.webp', day:12, w:1.3, adv:true,
        name:{en:'Rocking horse', sv:'Gunghäst', de:'Schaukelpferd', fi:'Keinuhevonen', nb:'Gyngehest', da:'Gyngehest', es:'Caballito de balancín', pt:'Cavalinho de balanço'}}
     kind: 'hang' (on the tree) or 'floor' (stands on the floor; front:true = only in the front row, in front of the presents)
     day: 1–24 = the day it is offered (it is added as an extra choice that day)   w: size (hang 1 = a bauble; floor = % of the width)
     ar: picture height ÷ width for hanging pieces (default 1.36)   adv:true = a ✦ decoration (season pass from day 4)   hide:true = take it away again
     Names are optional in other languages (English is used where one is missing). */
  newDecorations:[
    {id:'frostflake', day:5, kind:'hang', src:'room/deco/frostflake.webp', ar:410/300, w:1.5, name:{en:'Frosted silver snowflake'}},
    /* 28 Nov: the antique gold filigree star replaces the drawn straw star on every day it was offered (2, 11, 13, 19, 23 – deco.js PLAN) */
    {id:'goldstar', day:2, kind:'hang', src:'room/deco/goldstar.webp', ar:469/420, w:1.45, name:{en:'Antique gold filigree star',sv:'Antik guldstjärna i filigran',de:'Antiker goldener Filigranstern',fi:'Antiikkinen kultainen filigraanitähti',nb:'Antikk gullstjerne i filigran',da:'Antik guldstjerne i filigran',es:'Estrella antigua de filigrana dorada',pt:'Estrela antiga de filigrana dourada'}},
    /* 28 Nov: the red satin bow replaces the drawn red bow on every day it was offered (2, 16, 23 and the spare list – deco.js PLAN) */
    {id:'redbow', day:2, kind:'hang', src:'room/deco/redbow.webp', ar:420/360, w:1.25, name:{en:'Red satin bow',sv:'Röd satinrosett',de:'Rote Satinschleife',fi:'Punainen satiinirusetti',nb:'Rød satengsløyfe',da:'Rød satinsløjfe',es:'Lazo de satén rojo',pt:'Laço de cetim vermelho'}},
    /* 2 Dec: Christmas balloons (red, dark red, gold, brown, green) – no string to the tree: free:true = place them anywhere, up to the ceiling */
    /* 2 Dec: a seafoam glass balloon dog for the tree, on day 3 instead of the white light garland */
    {id:'balloondog', day:3, kind:'hang', src:'room/deco/balloondog.webp', ar:402/300, w:1.45, name:{en:'Glass balloon dog',sv:'Ballonghund i glas',de:'Ballonhund aus Glas',fi:'Lasinen ilmapallokoira',nb:'Ballonghund i glass',da:'Ballonhund i glas',es:'Perro globo de cristal',pt:'Cão-balão de vidro'}},
    {id:'balloons', day:3, kind:'floor', free:true, adv:true, src:'room/deco/balloons.webp', ar:738/420, w:15, name:{en:'Christmas balloons',sv:'Julballonger',de:'Weihnachtsballons',fi:'Jouluilmapallot',nb:'Juleballonger',da:'Juleballoner',es:'Globos navideños',pt:'Balões de Natal'}},
  ],

  /* ---- playlist ------------------------------------------------------------------------------
     f = file (a seamless loop of exactly len seconds), n = name.
     from:[month,day] = shown with its date and not playable before that day (calendar of the visitor's country).
     ready:false = only written on the playlist, not playable yet (the file exists; set ready:true to release it). */
  tracks:[
    {k:'waltz',       f:'music-waltz.mp4',      len:55.385,n:'Snowlight Waltz'},   // 3 Dec: first in the menu, and what plays on a first visit (index.html)
    {k:'quietroom',   f:'music-giftroom.mp4',   len:60.952,n:'The Quiet Room'},   // 3 Dec: also plays in Santa's gift room under the floor hatch
    {k:'nocturne',    f:'music-nocturne.mp4',   len:45.714,n:'Kitchen Nocturne'},  // 3 Dec: its darker, more dramatic sister
    {k:'romp',        f:'music-kitchen.mp4',    len:41.739,n:'Kitchen Romp'},      // 3 Dec: the kitchen's piano piece
    {k:'candle',      f:'music.mp4',            len:22.0,  n:'Candlelight'},
    {k:'shimmer',     f:'music-shimmer.mp4',    len:17.25, n:'Quiet Shimmer'},
    {k:'starlight',   f:'music-starlight.mp4',  len:18.0,  n:'Starlight'},
    {k:'sleighbells', f:'music-sleighbells.mp4',len:16.0,  n:'Sleigh Bell Hop'},
    {k:'neon',        f:'music-neon.mp4',       len:20.0,  n:'Neon Snowfall'},
    {k:'bunny',       f:'music-bunny.mp4',      len:20.0,  n:'Skating Bunny'},
    {k:'lucia',       f:'music-lucia.mp4',      len:22.0,  n:'Lucia', from:[12,13], ready:false}
  ],
  musicVolume:.55,

  /* ---- languages ---------------------------------------------------------------------------
     ai = the languages translated with AI (marked "AI" in the language lists). Remove a code from the list when a native speaker has checked it. */
  languages:{ ai:['de','fi','nb','da','es','pt'] },

  /* ---- the room around the tree --------------------------------------------------------------
     The tree stands a little to the right of the middle; the left side is kept free for the bookcase (the secret door).
     shift = how far right of the middle the tree stands, as a share of the page width (clamped in theme.css).
     bookcase: when the picture is ready put it in the folder and set src (a picture with a see-through background, standing on the floor line).
     guide:true (or add ?guide=1 to the address) draws a dotted frame where the bookcase will stand. */
  room:{
    shiftVw:7.5, shiftMaxPx:130, shiftPhoneVw:4,
    /* 28 Nov: the new bookcase sways a little (9 frames from Mathilda's animation, room/shelf3d/v0–v8.webp). on:false = still picture; sway:false = no slow sway on phones */
    shelf3d:{ on:true },
    /* 30 Nov: room sounds (sfx.js) – paper when the envelope opens, a wooden tick when a drawer opens, a chime when an Advent candle lights.
       on:false = no sounds; volume 0–1. Always off with reduced motion, and off when the room's sound button is off. */
    sfx:{ on:true, volume:.5 },
    /* 30 Nov: Santa's Shelf Puzzle (sudoku.js) – the carved box on the floor instead of the story book, if the visitor chooses it (the ⇄ button by the floor item).
       on:false = no puzzle box and no choice; floorImg / floorOpenImg = other pictures for the box.
       level = the level a visitor starts on: 'easy', 'medium' or 'advanced' (they can switch in the puzzle). */
    sudoku:{ on:true, level:'medium' },
    /* 30 Nov: Santa's coat stand right of the door (coatstand.js). Tap: the coat opens, a fairy flies out and slips under the door.
       fairyImg = another picture for the fairy (default room/fairy.webp); h = height compared with the door. */
    coat:{ on:true, h:1.0, dx:.06 },   // dx = moved right by this share of its width (1 Dec: room for the door bell)
    /* 1 Dec (roomprops.js): the door bell between door and coat stand (tap: it swings and rings), two mini spruces on the floor by the fire extinguisher
       (drag them; tap shows × = put in the drawer; double-tap puts one back where it started). bell:false / spruces:false = without them */
    props:{ on:true, bell:true, spruces:true, sofa:true, ant:true, paintingStart:'birch' },   /* 1 Dec: paintingStart = the painting a new visitor sees first (birch woods); 'none' = bare wall. A visitor's own choice always wins. */
      // sofa = the leather sofa end in the lower right corner (wider screens); ant = tap the little door
    /* 30 Nov: the lantern can be dragged around the left-hand side (lantern.js); double-tap puts it back. on:false = it stays put. */
    lanternMove:{ on:true },
    /* 30 Nov: the calmer navigation (nav2.js): three labelled controls Style · Atmosphere · View, one "Make a wish" cloud, less text. on:false = the old navigation. */
    nav2:{ on:true },
    /* 30 Nov: "See Santa's house from outside" in the Atmosphere panel (outside.js). */
    outside:{ on:true },
    /* 30 Nov: look closer – zoom into the room (zoom.js): View → "Look closer", pinch, or Ctrl+scroll. max = the closest zoom. */
    zoom:{ on:true, max:3.2 },
    /* 30 Nov: "Remind me" – a daily email in December (remind.js + the plugin's class-stp-remind.php). on:false = no button. */
    remind:{ on:false },   /* 30 Nov, evening: OFF for now – Mathilda has a problem to solve first. Everything is kept; set on:true (and STP_REMIND_ON in santa-tree-pass.php) to bring it back. */
    /* 30 Nov: the presents in the left sideboard drawer pop out and fly back (gifts.js). size = the film's width as part of the sideboard width; rest = seconds on the floor. */
    gifts:{ on:true, size:0.62, rest:1.8 },
    roomdeco:{ on:true, lights:'multi', garland:true },   // first visit: one colourful string of lights in the ceiling ('warm' | 'multi' | 'off') and the spruce garland on the wall rail
    /* 29 Nov: two kinds of tree in the Tree menu – Nordmann fir (the film) and Norway spruce (nine photos, room/spruce3d/v0–v8.webp, blended like the bookcase,
       in every colour; Ice stays the film). on:false = only the fir; sway:false = no slow sway on phones; look:false = a stopped fir does not turn a few degrees with the mouse */
    spruce3d:{ on:true, sway:true, look:true },
    bookcase:{
      src:null, bottomPct:15,
      /* pictures (a see-through background); the small one in the room is seen from the side, the large one from the front */
      side:'room/shelf-side.webp', front:'room/shelf-front.webp', alcove:'room/shelf-alcove.webp', bookClosed:'room/book-closed.webp', bookOpen:'room/book-open.webp',
      lantern:'room/lantern.webp',   // the candle lantern by the light (animated; can be switched off in the Room menu)
      styles:{   // the Room menu: walnut = the pictures above. prem = needs the pass (premium.looks)
        black:{prem:true, side:'room/black/shelf-side.webp', front:'room/black/shelf-front.webp', alcove:'room/black/shelf-alcove.webp', bookClosed:'room/black/book-closed.webp', bookOpen:'room/black/book-open.webp'},
        wine:{prem:true, side:'room/wine/shelf-side.webp', front:'room/wine/shelf-front.webp', alcove:'room/wine/shelf-alcove.webp'},
        birch:{prem:true, side:'room/birch/shelf-side.webp', front:'room/birch/shelf-front.webp', alcove:'room/birch/shelf-alcove.webp'},
        teak:{prem:true, side:'room/teak/shelf-side.webp', front:'room/teak/shelf-front.webp', alcove:'room/teak/shelf-alcove.webp'},   // 28 Nov: 70s teak (sideboard room/sb-teak*.webp, window room/window-teak.webp)
        pink:{prem:true, side:'room/pink/shelf-side.webp', front:'room/pink/shelf-front.webp', alcove:'room/pink/shelf-alcove.webp'},   // pink leather (the sideboard uses room/sb-pink.webp and room/sb-open-pink.webp)
        green:{prem:true, side:'room/green/shelf-side.webp', front:'room/green/shelf-front.webp', alcove:'room/green/shelf-alcove.webp'}   // 1 Dec: bright green velvet (sideboard room/sb-green*.webp, door room/door-closed-green*.webp, window room/window-green.webp)
      },
      openDay:24,    // the bookcase opens on this day (a secret door, hinged on the left; the light from behind shows along its right edge)
      /* things standing in the shelves: {cell:'r2c3', src:'room/lamp.webp', w:60, dx:0, dy:0} – r = row 1–6 from the top, c = column 1–6 from the left, w = width in % of the cell, dx/dy = nudge in % of the cell width */
      objects:[
        /* hide:true takes one away (and it can be brought back with hide:false); to swap one, change src or cell. Free cells: every cell not listed here (r1c3 holds the three books in the picture). */
        {id:'books', cell:'r1c3', src:'room/obj/books-three.webp', w:57},   // 28 Nov: three old leather books standing (red, tan, green). The cut-out from the old picture is room/obj/books3.webp
        {id:'stopwatch', cell:'r4c6', src:'room/obj/stopwatch.webp', anim:'room/obj/stopwatch-run.webp', animMs:3000, w:50},   // 28 Nov: antique stopwatch – tap it in the large bookcase view and the hand sweeps round for 3 seconds (anim = the moving picture, animMs = how long)
        {id:'bookstack', cell:'r6c1', src:'room/obj/books-stack.webp', w:86, dx:8},   // 28 Nov: two old books lying on top of each other, with a red ribbon (in the large view they peek out from behind the story book)
        {id:'snowflake', cell:'r1c1', src:'room/obj/snowflake.webp', w:72},
        {id:'snowman', cell:'r1c2', src:'room/obj/snowman.webp', w:64},
        {id:'reindeer', cell:'r1c5', src:'room/obj/reindeer.webp', w:79},
        {id:'gingerbread', cell:'r1c6', src:'room/obj/gingerbread.webp', w:80},
        {id:'stollen', cell:'r2c1', src:'room/obj/stollen.webp', w:80},
        {id:'mittens', cell:'r2c3', src:'room/obj/mittens.webp', w:80},
        {id:'robin', cell:'r2c4', src:'room/obj/robin.webp', w:80},
        {id:'elf', cell:'r2c6', src:'room/obj/elf-stamp.webp', w:50},   // 28 Nov: the stamping elf (animated, slowed to half speed; the old still elf is room/obj/elf.webp)
        {id:'bells', cell:'r3c2', src:'room/obj/bells.webp', w:75},
        {id:'chapel', cell:'r3c3', src:'room/obj/chapel.webp', w:70},
        {id:'compass', cell:'r3c5', src:'room/obj/compass.webp', w:60, hide:true},   // the old compass picture (hidden: replaced by the pocket compass below)
        {id:'pocketcompass', cell:'r3c5', src:'room/obj/pocketcompass.webp', w:58},   // for the story
        {id:'stone', cell:'r5c2', src:'room/obj/stone.webp', w:68},   // the glowing love stone, seen from the side (3/4 view). The straight-on picture is room/obj/stone-front.webp – use it as src if the story needs it
        {id:'matchbox', cell:'r6c4', src:'room/obj/matchbox.webp', w:74},   // for the story (Swedish matchbox)
        {id:'lantern', cell:'r3c6', src:'room/obj/lantern.webp', w:49},
        {id:'hare', cell:'r4c1', src:'room/obj/hare.webp', w:57},
        {id:'fox', cell:'r4c2', src:'room/obj/fox.webp', w:66},
        {id:'icecube', cell:'r4c4', src:'room/obj/icecube.webp', w:80},
        {id:'clock', cell:'r4c5', src:'room/obj/clock.webp', w:80},
        {id:'sleigh', cell:'r5c1', src:'room/obj/sleigh.webp', w:80},
        {id:'presents', cell:'r5c3', src:'room/obj/presents.webp', w:80},
        {id:'skate', cell:'r5c4', src:'room/obj/skate.webp', w:80},
        {id:'moon', cell:'r5c6', src:'room/obj/moon.webp', w:62},
        {id:'kittens', cell:'r6c2', src:'room/obj/kittens-turn.webp', w:82},   // 28 Nov: three kittens in a basket turning their heads (animated loop; the old picture is room/obj/kittens.webp)
        {id:'chest', cell:'r6c3', src:'room/obj/chest.webp', w:80},
        {id:'book', cell:'r6c5', src:'room/obj/book.webp', w:64},
        {id:'key', cell:'r6c6', src:'room/obj/key.webp', w:33, show:[[25,99]]},   // 28 Nov: on day 1 the key is in the mice picture below   // stolen by the mice on day 1, back on the shelf on day 25
        /* the story's things: from / to = first / last day they stand there (story.js) */
        {id:'mice', cell:'r6c6', src:'room/obj/mice-key.webp', w:98, from:1, to:1},   // 28 Nov: the two mice in sweaters with key 24, tickling (animated; the old picture is room/obj/mice-chat.webp)
        {id:'envelope', cell:'r1c4', src:'room/obj/envelope.svg', w:70, from:2, to:4},
        {id:'torch', cell:'r2c2', src:'room/obj/torch.svg', w:34, from:5},
        {id:'owl', cell:'r2c5', src:'room/obj/owl.webp', w:60, from:12},
        {id:'tinysantas', cell:'r3c1', src:'room/obj/elf.webp', w:36, from:10, to:10},   // placeholder until the tiny-Santa picture arrives
        {id:'pig', cell:'r3c4', src:'room/obj/pig-side.webp', w:78, from:18},
        {id:'mrsclaus', cell:'r5c5', src:'room/obj/mrsclaus.webp', w:44, from:16},
        {id:'phone', cell:'r4c3', src:'room/obj/phone.webp', w:74},   // the telephone (for the story); roomHide('phone') hides it, or add hide:true
      ]
    },
    /* the door right of the bookcase (always there; it opens later) and its key (hidden: it is stolen on day 1).
       h = door height as a share of the bookcase height, gap = space between bookcase and door, lift = height above the floor line (both as a share of the bookcase height) */
    /* the fire extinguisher by the right end of the sideboard. days:[] = there every day; days:[3,10,17] = only on those days. h = height as a share of the sideboard, right = shift to the right (share of the sideboard width) */
    extinguisher:{ src:'room/extinguisher.webp', h:.62, right:.08, bottom:.01, days:[] },
    door:{ closed:'room/door-closed-nolever.webp', styles:{ birch:'room/door-closed-birch-nolever.webp', black:'room/door-closed-black-nolever.webp', teak:'room/door-closed-teak-nolever.webp', green:'room/door-closed-green-nolever.webp' },   /* 1 Dec: teak, green velvet and black leather doors are their own pictures */   /* 27 Nov: door pictures without the lever – the lever is its own picture (…-lever.webp, roomfx.js) so it can be pressed when the door is tapped. The original pictures are still in room/ */ open:'room/door-open.webp', key:'room/door-key.webp', keyStolenDay:1, h:.432, gap:.22, lift:.32, stretch:1.2,   // stretch = extra height only (1.2 = 20% taller, same width, same floor position)
      /* the door takes the colour of the room: a CSS filter per Room-menu style (the picture itself is walnut). Empty = as the picture. */
      tint:{ walnut:'', black:'', wine:'hue-rotate(-38deg) saturate(1.15) brightness(.85)', birch:'', pink:'hue-rotate(-42deg) saturate(1.15) brightness(2.0)', teak:'', green:'' } },
    /* the window on the right-hand wall (always there; the moose looks into it, day 9). x / y = foot line centre, w = width, in % of the picture – keep equal to the moose's place in deco.js (LIVE.moose) */
    /* storm = the snow outside the window (winsnow.js): follows the Snow menu; "Blizzard" = a hard storm blowing almost sideways. on:false = no snow outside; angle: 1 = about 8° below horizontal, 0 = straight sideways, 2 = steeper; gusts:false = steady wind; swirl:false = no whirls in the Blizzard */
    window:{ storm:{ on:true, angle:1, gusts:true, swirl:true }, src:'room/window-empty.webp', x:83.73, y:52.55, w:19.55,   /* 1 Dec: 15 % larger, grown to the left and downwards (was x:85, y:49.8, w:17) */
      /* the frame takes the colour of the room: one picture per Room-menu style (walnut = src above) */
      styles:{ black:'room/window-black.webp', wine:'room/window-wine.webp', birch:'room/window-birch.webp', pink:'room/window-pink.webp', teak:'room/window-teak.webp', green:'room/window-green.webp' } },
    /* the newspaper that lies by the book on the days listed (it is read by tapping it; the texts are in news.js). Add or remove days here. */
    news:{ floor:'room/news-floor.webp', read:'room/news-read.webp', days:[4,9,13,18,22] },
    /* the room as one lit space (depth.js / depth.css): wall, floor, light, small depth movement.
       on:false = the page looks as before (no wall or floor).   floorLine = where the wall meets the floor, as a share of the sideboard's height from its top (higher number = lower line)
       dado = height of the wall panelling in % of the wall   doorOnFloor = the door stands on the floor line (false = uses door.lift above)
       parallax = things move a little with the pointer / tilt / scroll   dust = dust in the lantern light */
    depth:{ on:true, floorLine:.675, dado:34, doorOnFloor:true, parallax:true, dust:true,
      /* 29 Nov (depthplus.js): lean = ornaments, the Advent candlestick and the moose lean a little as you look around; glow = soft glow behind the
         Advent flames and the tree lights; phoneTilt = iPhones ask once (with a tap) to follow the phone's tilt. Each true by default – false = off. */
      lean:true, glow:true, phoneTilt:true,
      floor:'room/floor-rough.svg',   // the floor picture: dark rough planks (a tile that repeats, planks running top to bottom). Swap the file to change the floor.
      /* 27 Nov evening: the floors to choose from in the Room menu (floorpick.js). src = the picture, tile = size of one tile (smaller = narrower planks). floors:false = no choice */
      floors:{ dark:{ src:'room/floor-rough.svg', tile:'46%' }, oak:{ src:'room/floor-oak.webp', tile:'24%' }, tiles:{ src:'room/floor-tile70.webp', tile:'6%' }, olive:{ src:'room/floor-olive.webp', tile:'30%' }, stripes:{ src:'room/floor-stripes.webp', tile:'12%' }, swirl:{ src:'room/floor-swirl.webp', tile:'15%' }, pink:{ src:'room/floor-pink.webp', tile:'26%' } },   // 1 Dec: dusty pink fluffy carpet   // 28 Nov evening: retro rainbow wool carpet   // 28 Nov: 70s olive carpet, striped 70s plastic carpet (stripes run across the room)
      /* 27 Nov evening: the right side wall from just before the fire extinguisher, with a second door (scenery only) – rightwall.js.
         on:false = no right wall   door:false = no door   doorAt = where the door starts, in door widths from the corner   depth = higher number = flatter side wall */
      rightWall:{ on:true, door:true, doorAt:.9, depth:.9 } },
    guide:false
  }
};
