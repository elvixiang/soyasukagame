// =====================================================================
// SOYA SUKA GAME: kalimat pelanggan. Bahasa sehari-hari, anak mall.
// Sumber: customer-lines.js di project (29 Des 2026). Isi LINES sama dengan file itu;
// baris bertanda "+" adalah tambahan karena ada di menu atau alur game tapi belum ada kalimatnya.
// LINES_EN = padanan untuk mode English, urutannya harus sama dengan LINES.
// Setelah mengubah kalimat, suaranya harus direkam ulang: lihat tools/voice/README.md.
// =====================================================================
export const LINES = {
  greetReply: ['Halo kak!', 'Hai kak, sore!', 'Halo, mau lihat menu dulu ya kak.', 'Siang kak!', 'Halo mbak!', 'Hai! Rame juga ya.'],
  mode: {
    dineIn: ['Makan di sini ya kak.', 'Dine in aja.', 'Di sini aja kak, mau duduk.', 'Makan sini ya.'],
    takeAway: ['Dibawa pulang ya kak.', 'Take away ya.', 'Bungkus aja kak.', 'Dibawa ya, buru-buru nih.'],
  },
  order: [
    'Aku mau {items} ya kak.',
    'Pesan {items} ya.',
    '{items}, satu-satu ya kak.',
    'Hmm... {items} deh.',
    'Yang {items} ada kan kak? Itu aja.',
    'Boleh {items}?',
  ],
  diy: [
    'Aku mau DIY bowl, base-nya {base}, topping {tops}, syrup-nya {syrup}.',
    'DIY ya kak. {base}, terus {tops}, pakai {syrup}.',
    'Bikin sendiri deh: {base}, toppingnya {tops}. Syrup {syrup} ya.',
  ],
  modifier: {
    lessSugar: ['Less sugar ya kak.', 'Gulanya dikit aja.', 'Jangan terlalu manis ya.'],
    lessIce: ['Esnya dikit ya.', 'Less ice ya kak.'],
    noIce: ['Nggak pakai es ya.'],
    noSugar: ['Nggak pakai gula ya.'], // +
    hot: ['Yang hot ya kak.'], // +
    extra: ['Tambah {item} ya.'], // +
  },
  upsell: {
    yes: ['Boleh deh!', 'Oke, tambah satu.', 'Wah boleh, sekalian.', 'Iya deh, penasaran.'],
    no: ['Nggak usah kak, itu aja.', 'Udah cukup kok.', 'Lain kali deh.', 'Nggak dulu, makasih.'],
  },
  pay: {
    qris: ['QRIS ya kak.', 'Scan aja ya.', 'Pakai QRIS bisa kan?'],
    debit: ['Debit ya kak.', 'Pakai kartu ya.', 'Gesek debit aja.'],
    wrongMethod: ['Eh kak, aku tadi bilang {pay}.', 'Bukan kak, {pay} aja.'],
  },
  waiting: [
    'Nomor {num} masih lama nggak ya?',
    'Kak, nomor {num} udah jadi belum?',
    'Masih nunggu nomor {num} nih.',
    'Lumayan rame ya hari ini.',
    'Wangi banget soymilk-nya.',
  ],
  called: ['Itu nomorku!', 'Wah {num}, punyaku.', 'Makasih kak!', 'Akhirnya!'],
  pickupThanks: ['Makasih kak!', 'Cantik banget bowl-nya.', 'Thank you!', 'Mantap, makasih ya.', 'Wah lucu daifuku-nya.'],
  complain: {
    wrongItem: ['Kak, ini bukan pesananku. Aku pesan {item}.', 'Lho, kok {item}-nya beda?', 'Kak, aku pesannya {item} deh kayaknya.'],
    missingTop: ['Kak, topping-ku kurang satu.', 'Mochi-nya mana ya kak?', 'Kok toppingnya nggak lengkap?'],
    tooLong: ['Lama banget sih kak.', 'Udah nunggu dari tadi lho.', 'Kak, punyaku belum juga?'],
    tooSweet: ['Kak, ini kemanisan buat aku.', 'Aku tadi minta less sugar lho.'],
    spilled: ['Kak, cup-nya bocor.', 'Ini tumpah dikit kak.'], // belum dipakai: belum ada kejadian tumpah di game
    askedBag: ['Kak, aku tadi minta dibungkus.'], // +
    askedTray: ['Kak, aku tadi bilang makan di sini.'], // +
  },
  smResolved: ['Oke deh, makasih udah dibantu.', 'Nggak apa-apa kak, makasih.', 'Oke, aku tunggu ya.', 'Sip, makasih kak.'],
  smTooLate: ['Udah lah, aku pergi aja.', 'Nggak jadi deh.', 'Lain kali aja.'],
  feedback: {
    good: ['Enak banget, nggak terlalu manis.', 'Soymilk-nya lembut!', 'Suka tempatnya, adem.', 'Bakal balik lagi sih.'],
    ok: ['Lumayan kak.', 'Enak, tapi tadi agak lama.', 'Oke kok.'],
    bad: ['Tadi nunggunya lama banget.', 'Pesananku sempat salah.', 'Agak kurang dingin.'],
  },
  passerby: {
    looking: {
      drink: ['Haus nih, ada minuman seger nggak?', 'Ada yang dingin-dingin?', 'Cari minum yang nggak terlalu manis.'],
      dessert: ['Pengen yang manis-manis.', 'Cari dessert buat abis makan.', 'Ada yang lucu buat difoto?'],
      healthy: ['Ada yang sehat nggak?', 'Cari yang low sugar.', 'Aku lagi kurangin susu sapi nih.'],
      kids: ['Anakku mau jajan, yang cocok buat anak apa ya?', 'Buat bocil ada?'],
      budget: ['Yang murah apa ya?', 'Lagi hemat nih, ada yang di bawah 30 ribu?'],
      curious: ['Ini jual apa ya?'], // +
      hurry: ['Buru-buru nih.'], // +
    },
    yes: ['Wah boleh, aku coba!', 'Oke aku masuk deh.', 'Menarik, ayo.', 'Boleh lihat menunya?'],
    no: ['Nanti deh kak.', 'Lagi kenyang, makasih.', 'Lagi buru-buru.', 'Lain kali ya.'],
  },
  crew: { call: ['Nomor {num}, pesanan sudah siap. Semoga suka!'] }, // + diucapkan kru, bukan pelanggan
  words: { and: 'sama', num: 'nomor {n}', bowl: 'DIY bowl' },
};

export const LINES_EN = {
  greetReply: ['Hi there!', 'Hi, good afternoon!', 'Hi, let me look at the menu first.', 'Good afternoon!', 'Hello!', 'Hey! Busy today, huh?'],
  mode: {
    dineIn: ['For here, please.', 'Dine in, please.', "I'll eat here, I need a seat.", 'Eating here, thanks.'],
    takeAway: ['To go, please.', 'Take away, please.', 'Just pack it up, please.', "To go, I'm in a hurry."],
  },
  order: [
    "I'd like {items}, please.",
    "I'll have {items}, please.",
    '{items}, one of each, please.',
    'Hmm... {items}, I think.',
    "Do you have {items}? That's all.",
    'Could I get {items}?',
  ],
  diy: [
    "I'd like a DIY bowl with {base}, topped with {tops}, and {syrup}.",
    'A DIY bowl, please. {base}, then {tops}, with {syrup}.',
    "I'll build my own: {base}, topped with {tops}. With {syrup}, please.",
  ],
  modifier: {
    lessSugar: ['Less sugar, please.', 'Just a little sugar.', 'Not too sweet, please.'],
    lessIce: ['Just a little ice.', 'Less ice, please.'],
    noIce: ['No ice, please.'],
    noSugar: ['No sugar, please.'],
    hot: ['Hot, please.'],
    extra: ['Add {item}, please.'],
  },
  upsell: {
    yes: ['Sure!', 'Okay, add one.', 'Oh nice, why not.', "Alright, I'm curious."],
    no: ["No thanks, that's all.", "That's enough, thanks.", 'Maybe next time.', 'Not today, thanks.'],
  },
  pay: {
    qris: ['QRIS, please.', "I'll scan it.", 'Can I use QRIS?'],
    debit: ['Debit, please.', "I'll pay by card.", 'Just debit, thanks.'],
    wrongMethod: ['Oh, I said {pay}.', 'No, {pay} please.'],
  },
  waiting: [
    'Will {num} take much longer?',
    'Excuse me, is {num} ready yet?',
    'Still waiting for {num}.',
    "It's pretty busy today.",
    'That soy milk smells so good.',
  ],
  called: ["That's my number!", 'Oh, {num}, that is mine.', 'Thank you!', 'Finally!'],
  pickupThanks: ['Thank you!', 'The bowl looks beautiful.', 'Thanks a lot!', 'Great, thanks.', 'Aw, the daifuku is so cute.'],
  complain: {
    wrongItem: ['Sorry, this is not my order. I ordered {item}.', 'Hey, my {item} looks different.', 'Excuse me, I think I ordered {item}.'],
    missingTop: ['Sorry, one topping is missing.', 'Where is my mochi?', 'Some of my toppings are missing.'],
    tooLong: ['This is taking so long.', "I've been waiting for a while.", 'Excuse me, is mine still not ready?'],
    tooSweet: ['This is too sweet for me.', 'I asked for less sugar.'],
    spilled: ['The cup is leaking.', 'This spilled a little.'],
    askedBag: ['Sorry, I asked for take away.'],
    askedTray: ['Sorry, I said dine in.'],
  },
  smResolved: ['Okay, thanks for helping.', "It's fine, thank you.", "Okay, I'll wait.", 'Great, thank you.'],
  smTooLate: ["Forget it, I'm leaving.", 'Never mind.', 'Maybe another time.'],
  feedback: {
    good: ['So good, and not too sweet.', 'The soy milk is so smooth!', 'I like this place, it is cozy.', "I'll definitely be back."],
    ok: ['Pretty good.', 'Tasty, but it took a while.', 'It was okay.'],
    bad: ['The wait was way too long.', 'They got my order wrong.', 'It was not cold enough.'],
  },
  passerby: {
    looking: {
      drink: ["I'm thirsty, anything refreshing?", 'Got anything cold?', 'I want a drink that is not too sweet.'],
      dessert: ["I'm craving something sweet.", 'Looking for dessert after a meal.', 'Anything cute for a photo?'],
      healthy: ['Anything healthy?', 'Looking for something low sugar.', "I'm cutting down on cow's milk."],
      kids: ['My kid wants a snack, what is good for children?', 'Anything for little kids?'],
      budget: ['What is the cheapest one?', 'Saving money, anything under 30 thousand?'],
      curious: ['What do they sell here?'],
      hurry: ["I'm in a hurry."],
    },
    yes: ["Oh nice, I'll try it!", "Okay, I'm coming in.", "Sounds good, let's go.", 'Can I see the menu?'],
    no: ['Maybe later.', "I'm full, thanks.", "I'm in a hurry.", 'Another time.'],
  },
  crew: { call: ['Number {num}, your order is ready. Enjoy!'] },
  words: { and: 'and', num: 'number {n}', bowl: 'DIY bowl' },
};
