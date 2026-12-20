// 拾い出しシートの欄 → 単価表の項目番号(紙の順番どおり)。欄を足すならここに1行足す(見積アプリのビルドは不要)。
// 🔑 金額はここに書かない(このファイルは公開される)。単価はログインした人だけが DB から読む。
// check: 'パカ' など「要確認」は sheet_review:true を付け、対応表(シート欄と単価表の対応.md)で確認してもらう。
(function (root) {
  const O = (l, no, x) => Object.assign({ l, no }, x || {});
  const B = (t) => ({ band: t });
  const G = (id, t, opts, x) => Object.assign({ id, t, opts }, x || {});   // c:1 = 台数を増減できる
  const KARAN = '※吐水部根本パッキン水漏れ有り';
  const T = (id, t, vals) => ({ id, t, vals, tag: 1 });                    // 行にならないメモ(間取図や段取り用)

  const SIDE = [
    B('表の横'),
    G('dosma', '玄関土間CF', [O('貼替', 347, { room: '玄関' }), O('施工', 348, { room: '玄関' })]),
    G('tatami', '畳(帖)', [O('表替', 354), O('カラー畳', 355), O('縁無し', 357), O('新規', 358)], { c: 1 }),
    // 襖は表と裏を分けて数える(ura)。裏は反り止め。契約書の特約で入居者負担の時は「特約」(tokuyaku)= 表の行を入居者に(11/27 過去の見積の書き方から)
    G('fusuma', '襖(面)', [O('大', 359), O('小', 360), O('本襖 大', 361), O('本襖 小', 362), O('本襖 特大', 363), O('板襖 大', 364), O('板襖 小', 366), O('板襖 特大', 365)], { c: 1, ura: 1, tokuyaku: 1 }),
    G('shoji', '障子(面)', [O('大', 367), O('小', 368), O('幅広 大', 408), O('幅広 小', 409)], { c: 1 }),
  ];

  const MARU = [
    B('鏡磨き・エアコン洗浄'),
    G('kagami', '鏡磨き', [O('普通', 257), O('縦長', 259), O('ワイド', 258)]),
    G('acw', 'エアコン洗浄', [O('普通', 246), O('ロボット', 247)], { c: 1 }),
    B('ワックス剥離・処分品'),
    G('wax', 'ワックス剥離', [O('要', 'wax'), O('㎡で', 377, { qtyIn: '㎡' })], { c: 0 }),   // qtyIn = 押したら数字を打つ(打つまで行にならない)
    G('shobun', '処分品', [O('物干', 248), O('風呂フタ', 251), O('ガス台', 249), O('ガスストーブ', 250)]),
    B('消耗品交換'),
    // カラン根本(水栓の吐水部の根本のパッキン)は単価表の別の品目(82)。摘要は単価表の備考と同じ字(12/20「パッキンにカラン根本ってのを追加したい 台所と浴室」)
    G('pakkin', 'パッキン', [O('台所', 80, { room: '台所' }), O('洗濯', 80, { room: '洗面所', specs: '洗濯' }), O('化粧台', 80, { room: '洗面所', specs: '化粧台' }), O('浴室', 80, { room: '浴室' }), O('カラン根本 台所', 82, { room: '台所', specs: KARAN }), O('カラン根本 浴室', 82, { room: '浴室', specs: KARAN })], { c: 1 }),
    G('denchi', '電池', [O('AC', 86), O('照明', 85), O('ガス', 87), O('チャイム', 88)], { c: 1 }),
    G('kiku', 'キク', [O('小', 93), O('大', 94)], { c: 1 }),
    G('kago', 'カゴ', [O('小', 96), O('大', 97)], { c: 1 }),
    G('chokkan', '直管', [O('10W', 109), O('15W', 110), O('20W', 111), O('40W', 112)], { c: 1 }),
    // 電球は、どこの電球かを選ぶ(11/23 山田「電球はどこのとか選ばなきゃいけないから、パッキンとか電池と同じスタイル」)。場所は過去の見積で多かった順
    // k = 保存の名前を決め打ちにする印。前の版の「40W」「クリプトン」(場所なし)で保存した下書きは、「ほか」として読める
    G('led', 'LED電球 40W', [O('浴室', 103, { room: '浴室' }), O('トイレ', 103, { room: 'トイレ' }), O('玄関', 103, { room: '玄関' }), O('玄関外', 103, { room: '玄関', specs: '玄関外' }), O('洗面', 103, { room: '洗面所' }), O('台所', 103, { room: '台所' }), O('ほか', 103, { k: 'led:40W' })], { c: 1 }),
    G('kry', 'LED電球 クリプトン', [O('レンジフード', 104, { room: '台所', specs: 'レンジフード' }), O('トイレ', 104, { room: 'トイレ' }), O('洗面', 104, { room: '洗面所' }), O('玄関', 104, { room: '玄関' }), O('ほか', 104, { k: 'led:クリプトン' })], { c: 1 }),
    B('火災警報器交換'),
    G('kasai', '火災警報器', [O('交換', 78), O('新設', 79)], { c: 1 }),
    B('水回り補修工事'),
    G('dseal', '台所シール', [O('普通', 53), O('幅広', 53, { specs: '幅広' }), O('ステン脱着', 412)]),
    G('bseal', '浴室シール', [O('腰下', 54), O('全面', 57), O('腰下+洗面ボール', 56), O('腰下+リモコン', 55), O('腰下+洗面ボール+物置台', 422), O('床コの字', 416)]),
    T('bseal2', '浴室の形', ['トイレ一体']),
    G('kseal', '化粧台シール', [O('やりかえ', 58), O('新規', 59)]),
    G('nozzle', '洗濯水栓ノズル', [O('有', 71)]),
    G('shower', 'シャワーホース', [O('有', 69)]),
    G('ball', 'ボールタップ', [O('丸', 68), O('パカ', 415)], { c: 1 }),
    G('kagami2', '鏡交換', [O('大', 50), O('普通', 48), O('縦長', 51), O('新設', 49)]),
    B('交換・補修工事'),
    G('hos', 'ホスクリーン', [O('普通', 14), O('コンクリ', 15)]),
    G('plate', 'コンセントプレート', [O('普通', 23), O('W', 24), O('神保', 399)], { c: 1 }),
    G('prop', 'プロペラ換気扇', [O('20', 8), O('25', 9)], { c: 1 }),
    G('amido', '網戸', [O('普通', 4), O('上下分割', 5), O('幅広', 6)], { c: 1 }),
    G('touch', 'タッチアップ', [O('有', null, { name: 'タッチアップ補修', unit: '式', askPrice: 1 })]),
    G('cross2', 'クロス補修', [O('洗浄', 260), O('クラック', 375), O('入隅', null, { name: 'クロス入隅補修', unit: '式', askPrice: 1 }), O('補修', null, { name: 'クロス補修', unit: '式', askPrice: 1 })]),
    B('塗装工事'),
    G('shikii', '敷居', [O('普通', 141), O('ワイド', 142), O('台所〜洋室', 140)]),
    G('mado3', '窓枠3方', [O('掃き出し', 128), O('腰窓', 134)], { c: 1 }),
    G('mado4', '窓枠4方', [O('掃き出し', 125), O('腰窓', 131)], { c: 1 }),
    G('agari', '上がり框', [O('有', 137)]),
    B('大工工事'),
    G('daiku', '大工', [O('床鳴り', 154), O('床沈み込み', 155), O('扉カット', 166)], { c: 1 }),
    B('リノッタ'),
    G('renota1', 'カラーズ', [O('6畳以下', 271), O('7畳', 272), O('8畳', 273), O('10畳以下', 274), O('12畳以下', 275)]),
    G('renota2', 'シック', [O('6畳以下', 276), O('7畳', 277), O('8畳', 278), O('10畳以下', 279), O('12畳以下', 280)]),
    T('rt1', '天井 木造', ['クロス', 'ジプトン']),
    T('rt2', '天井 RC', ['クロス', '凹凸']),
    T('rt3', '壁スイッチ', ['有', '無']),
  ];

  const TEIAN = [
    // スイッチ・コンセントをコスモへ(11/27 山田「会議でスイッチコンセントのコスモ提案いれてきたいって共有した」)。紙のシートには無い欄。
    // 過去の見積と同じ形にする: 部屋は「各室」、数量は箇所の合計(見て回りながら＋で数える。赤い数字を押すと 1〜12 から選べる)
    B('スイッチ・コンセント交換提案(コスモ)'),
    G('cosw', 'スイッチ(コスモへ交換)', [O('普通', 186, { room: '各室' }), O('換気扇タイマー付', 187, { room: '各室' })], { c: 1, nums: 12 }),
    G('cocon', 'コンセント(コスモへ交換)', [O('普通', 188, { room: '各室' }), O('TV', 194, { room: '各室' }), O('モジュラー', 195, { room: '各室' })], { c: 1, nums: 12 }),   // モジュラー=電話のコンセント(2026-11-28 山田「モジュラーコンセントも」)
    B('照明交換提案'),
    G('turi', 'キッチン吊元灯', [O('普通', 167), O('ワイド', 168), O('ヒモ式', 211), O('ワイド ヒモ式', 417)]),
    G('base', '台所ベースライト', [O('20W', 175), O('40W', 174)]),
    G('yled', '洋室LED', [O('シーリング6畳', 170), O('シーリング8畳', 171), O('シーリング10畳', 172), O('ペンダント', 173)], { c: 1 }),
    G('mini', 'ミニシーリング', [O('玄関', 169, { room: '玄関' }), O('廊下', 169, { room: '廊下' }), O('トイレ', 169, { room: 'トイレ' }), O('洗面', 169, { room: '洗面所' })]),
    // 図に手で書いていた照明を、押すだけで入るように(2026-12-20 社長「手書きを極力なくしたい」)。3つとも単価表にある行。ダウンライトと浴室照明は「追加」の多い行(FREQ)から、こちらへ移した
    G('dl', 'ダウンライト', [O('交換', 398)], { c: 1 }),
    G('ubase', '埋込ベースライト', [O('20W', 397)], { c: 1 }),
    G('yokuled', '浴室照明', [O('交換', 62, { room: '浴室' })]),
    B('水回り設備交換提案'),
    G('dsuisen', '台所水栓', [O('壁付', 178), O('台付', 180), O('シングルレバー', 179), O('台付+開口', 181)]),
    G('bsuisen', '浴室水栓', [O('壁付', 182), O('台付', 183)]),
    B('化粧台交換提案'),
    G('kesho', '化粧台', [O('500', 223), O('600', 224), O('750', 225), O('三面鏡750', 226), O('三面鏡900', 227)]),
    B('電気工事提案'),
    G('bkan', '浴室換気扇', [O('単室', 200), O('単室 要開口', 201), O('親子', 202), O('親子 要開口', 203), O('強弱切替', 205)]),
    G('tkan', 'トイレ換気扇', [O('プラグコード', 29, { specs: 'プラグコード' }), O('直結', 29, { specs: '直結' })]),
    G('tenkan', '台所天井付換気扇', [O('有', 204)]),
    G('door', 'TVドアホン', [O('チャイムから', 196), O('インターホンから', 197), O('給電工事あり', 198)]),
    G('acplug', 'エアコン専用コンセント', [O('要', 199)]),
    G('hood', 'レンジフード', [O('600', 207), O('750', 208)]),
    T('hood2', 'レンジフードの高さ', ['普通', '低い', '高い']),
    B('フローリング工事'),
    G('floor', 'フローリング', [O('1F6畳', 228), O('2F6畳', 229), O('1F8畳', 232), O('2F8畳', 233), O('1F6畳+板間', 230), O('2F6畳+板間', 231), O('1F8畳+板間', 234), O('2F8畳+板間', 235), O('置き床6畳', 236)]),
    B('便座交換提案'),
    G('benza', '便座', [O('普通', 217), O('普通+コンセント', 220), O('温', 218), O('洗浄', 219), O('カス', 222)]),
    B('シート施工提案'),
    G('sheet', 'シート', [O('流し台の面', 239), O('取手', 240), O('浴室 壁4面', 244), O('浴室 床', 245), O('玄関 内', null, { name: '玄関扉内面シート施工', unit: '式', askPrice: 1 }), O('玄関 外', null, { name: '玄関扉外面シート施工', unit: '式', askPrice: 1 })], { c: 1 }),
    B('エアコン交換提案'),
    G('acx', 'エアコン交換', [O('2.2k', 212), O('2.5k', 213), O('2.8k(100V)', 214), O('2.8k(200V)', 215), O('古いので提案', 401)]),
    T('acx2', '室外機の場所', ['壁天', '地']),
    T('acx3', '手配', ['設備業者']),
  ];

  // タブの並び(2026-12-20「提案と補修をいったりきたりするのが結構めんどう」「水回りとか電気とかでジャンルごとに」)。
  // 欄そのもの(MARU・TEIAN)と見積の行の順(ALL_GROUPS)は変えない。ここは画面に並べる順だけ。同じ物を見て決める欄(パッキンと水栓交換・電球と照明交換・洗浄とエアコン交換)を隣に置く
  const GID = new Map([...MARU, ...TEIAN].filter((g) => g.id).map((g) => [g.id, g]));
  const LAY = (rows) => rows.reduce((a, [band, ...ids]) => a.concat([B(band)], ids.map((id) => GID.get(id))), []);
  const GENRE = {
    mizu: LAY([
      ['消耗品交換', 'pakkin', 'kiku', 'kago'],
      ['水回り補修工事', 'dseal', 'bseal', 'bseal2', 'kseal', 'nozzle', 'shower', 'ball'],
      ['鏡', 'kagami', 'kagami2'],
      ['水回り設備交換提案', 'dsuisen', 'bsuisen'],
      ['化粧台交換提案', 'kesho'],
      ['便座交換提案', 'benza'],
    ]),
    denki: LAY([
      ['電池・電球交換', 'denchi', 'chokkan', 'led', 'kry'],
      ['火災警報器交換', 'kasai'],
      ['スイッチ・コンセント', 'plate', 'cosw', 'cocon', 'acplug'],
      ['照明交換提案', 'turi', 'base', 'yled', 'mini', 'dl', 'ubase', 'yokuled'],
      ['換気扇・レンジフード', 'prop', 'bkan', 'tkan', 'tenkan', 'hood', 'hood2'],
      ['TVドアホン', 'door'],
      ['エアコン', 'acw', 'acx', 'acx2', 'acx3'],
    ]),
    maru: LAY([
      ['ワックス剥離・処分品', 'wax', 'shobun'],
      ['交換・補修工事', 'hos', 'amido', 'touch', 'cross2'],
      ['塗装工事', 'shikii', 'mado3', 'mado4', 'agari'],
      ['大工工事', 'daiku'],
      ['フローリング工事', 'floor'],
      ['シート施工提案', 'sheet'],
      ['リノッタ', 'renota1', 'renota2', 'rt1', 'rt2', 'rt3'],
    ]),
  };
  const GENRE_OF = {}; Object.keys(GENRE).forEach((t) => GENRE[t].forEach((g) => { if (g && g.id) GENRE_OF[g.id] = t; }));   // 欄の id → タブ

  // シートに欄はないが、原状回復の見積で多い行(2026年4月以降・件数の多い順)
  const FREQ = [36, 31, 44, 120, 37, 67, 425, 413, 89, 122, 72, 90, 11];   // 186・188(コスモ)は提案の欄に移した(11/27)。398・62(ダウンライト・浴室照明)も提案の照明の欄へ(12/20)

  // 修繕で開いた時だけ、丸付けの一番上に出す欄(過去の修繕の見積で一番多い行=出張費)
  const SHUZEN = [
    B('修繕'),
    G('shucho', '出張費', [O('有', 394)]),
  ];

  const HC = { '1K': 304, '1R': 307, '1DK': 312, '1LDK': 309, '2K': 314, '2DK': 316, '2LDK': 317, '3K': 320, '3DK': 321, '3LDK': 322, '4K': 324, '4DK': 325, '4LDK': 326 };
  const HC_LOFT = { '1K': 306, '1R': 308, '1DK': 313, '1LDK': 310, '2K': 315, '2LDK': 318 };
  const HC_STAIR = { '1LDK': 311, '2DK': 311, '2LDK': 319, '3DK': 319, '3LDK': 323, '4DK': 323 };
  const HC_KODATE = 327;   // 戸建て・貸家のハウスクリーニング(㎡単価)。間取りの行は使わない
  // 延べ床の㎡で入れるハウスクリーニング。デザイナーズ・テナントは見積の間取りの字で決める(物件の名前では決めない)。戸建ては doc.kodate
  const HC_M2 = { '戸建て': HC_KODATE, 'デザイナーズ': 424, 'テナント': 406 };
  const hcM2Kind = (doc) => { const m = String((doc && doc.madori) || ''); return /デザイナーズ/.test(m) ? 'デザイナーズ' : /テナント/.test(m) ? 'テナント' : (doc && doc.kodate) ? '戸建て' : ''; };
  // メゾネット(1・2F使用)。間取りの字に「メゾネット」とある時だけ。単価表にあるのはこの4つ
  const HC_MEZO = { '1K': 329, '1LDK': 330, '2LDK': 331, '3LDK': 332 };
  const isMezo = (madori) => /メゾネット/.test(String(madori || ''));
  const WAX = { '1K': 252, '1R': 252, '1DK': 253, '1LDK': 254, '2K': 255, '2LDK': 256 };
  // 全面の㎡の「よくある値」(過去の見積の中央値・ばらつきが小さいものだけ。押さない限り入らない)
  const ROOM_HINT = {"2K":{"トイレ":{"wall":9.0,"ceil":2.0}},"1K":{"トイレ":{"wall":9.0,"ceil":2.0},"洋室":{"ceil":12.0},"台所":{"ceil":6.0}},"1LDK":{"トイレ":{"wall":9.0},"玄関":{"wall":14.0,"ceil":3.0}},"2LDK":{"トイレ":{"wall":9.0},"洗面所":{"wall":9.0}},"1DK":{"洋室":{"ceil":10.0}},"2DK":{"トイレ":{"wall":9.0}}};

  // 間取りによらず、過去の見積の7割以上がこの数だった欄(トイレ: 壁9㎡ 73%・天井2㎡ 80%・巾木4m 83%)。押さない限り入らない
  const ROOM_HINT_ALL = { 'トイレ': { wall: 9, ceil: 2, haba: 4 } };

  // 頭の空白と「メゾネット」は読み飛ばす(見積の間取りに「 1LDK～2DK+内階段」と空白が入っているものがある)
  const baseMadori = (m) => { const x = String(m || '').normalize('NFKC').toUpperCase().replace(/^\s*(メゾネット)?\s*/, '').match(/^\d[RKDLS]+/); return x ? x[0].replace('S', '') : ''; };
  const hcItem = (madori, loft, stair) => { const m = baseMadori(madori); if (!m) return null; if (isMezo(madori) && HC_MEZO[m]) return HC_MEZO[m]; if (stair && HC_STAIR[m]) return HC_STAIR[m]; if (loft && HC_LOFT[m]) return HC_LOFT[m]; return HC[m] || null; };
  const waxItem = (madori) => WAX[baseMadori(madori)] || null;

  function defaultRooms(madori) {
    const m = baseMadori(madori);
    const n = parseInt(m, 10) || 1;
    const main = /LDK/.test(m) ? 'LDK' : /DK/.test(m) ? 'DK' : /K/.test(m) ? '台所' : '';
    const out = ['玄関'];
    if (main) out.push(main);
    out.push('トイレ', '洗面所');
    if (!m) { out.splice(1, 0, '台所'); out.push('LDK', '洋室', '和室', 'CL'); }
    else if (n === 1) out.push('洋室', 'CL');
    // 2部屋以上の間取りは、居室を初めから並べない。現場で方角を付けて足す(南洋室・北和室)。過去の見積で「洋室2」と書いたのは63件中2件・方角は36件
    return out;
  }
  const blankRoom = (name) => ({ name, wall: '', ceil: '', acc: '', ceilType: 'クロス', faces: ['全'], reasons: ['経年変色'], floor: '', floorQty: '', haba: '', miki: '' });
  const faceText = (faces) => (faces.includes('全') || !faces.length) ? '壁全面' : '壁' + faces.join('・') + '面';
  const NUM = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };

  // ---- クロスを面ごとに(11/27): 壁全面・天井の欄のほかに、東西南北の面を1面ずつ別の行にできる -------------------------
  //   r.fs = 押してある面(東西南北・ア)。r.fq = 面→㎡。r.fk = 面→過失の印(全・東西南北・天・ア)。r.fw = 幅(m)の控え(全・東…・天・天d・床・床d)
  const FACE4 = ['東', '西', '南', '北'];
  const facesOn = (r) => FACE4.filter((f) => (r.fs || []).includes(f) || NUM((r.fq || {})[f]) > 0);
  const accOn = (r) => (r.fs || []).includes('ア') || NUM(r.acc) > 0;
  // 壁の欄(r.wall)の名前。面を分けている時は「その面以外」。前の版で面を選んで保存した下書き(r.faces)は、その名前のまま
  const wallPart = (r) => { const old = (r.faces || []).filter((x) => x !== '全'); if (old.length) return faceText(r.faces); const o = facesOn(r); return o.length ? '壁' + o.join('・') + '面以外' : '壁全面'; };
  // 過失(入居者負担)は面ごと(r.fk)。面ごとの印が無ければ、部屋の原因に「過失」があるかで決める(前の版の下書き)
  const isKashitsu = (r, f) => (r.fk && r.fk[f] != null) ? !!r.fk[f] : (r.reasons || []).some((x) => /過失/.test(x));
  const faceReason = (r, f) => isKashitsu(r, f) ? '過失(汚損破損)' : (r.reasons || []).filter((x) => !/過失/.test(x)).join('・');
  // クロスカラーリング(張替えずに塗る・単価表344)も面ごと(r.fc = 面→印。全・東西南北・天)。同じ部屋で「東面は張替、ほかはカラーリング」が多い。アクセントは張替だけ
  const CROSS_COLOR = 344;
  // 塗装(2026-12-14 「クロカラの他に塗装も」): 塗装仕上げの壁・天井を塗り直す。印は同じ r.fc に 2 で入れる(1 = クロスカラーリング)。アクセントは張替だけ
  //   2026-12-14 単価表に品目を足した(453 天井塗装・454 壁塗装。額は単価表が持つ=このファイルに額は書かない)。
  //   ・その元請けの列に額がある時: 単価表の行そのまま(番号つき・額は単価表)
  //   ・品目はあるが、その元請けの列が空の時(個人のお客様など): 番号つきの行に、歯車で打つ ㎡ 単価(doc.paintWall・doc.paintCeil)。空なら「単価を確認」
  //   ・端末の単価表にその番号が無い時(見本・古い単価表): 名前だけの行に、歯車で打つ ㎡ 単価
  const PAINT_NO = { wall: 454, ceil: 453 };
  const PAINT_NAME = { wall: '壁塗装(下地調整費含む)', ceil: '天井塗装(下地調整費含む)' };
  const PAINT_CAT = '塗装工事';
  const isPaint = (r, f) => f !== 'ア' && !!(r.fc && Number(r.fc[f]) === 2);
  const isColor = (r, f) => f !== 'ア' && !!(r.fc && r.fc[f]) && !isPaint(r, f);
  const faceKind = (r, f) => isPaint(r, f) ? '塗装' : isColor(r, f) ? 'クロカラ' : '貼替';
  // 面の工事を決める(kind = 貼替・クロカラ・塗装)。天井は setCeilKind を使う
  const setFaceKind = (r, f, kind) => { if (f === 'ア') return; const fc = r.fc || (r.fc = {}); if (kind === '塗装') fc[f] = 2; else if (kind === 'クロカラ') fc[f] = 1; else delete fc[f]; };
  const PAINT_FACES = ['全', '天', ...FACE4];
  const CEIL_KEEP = { 'ラミ天なし': 'ラミ天', 'ジプトンなし': 'ジプトン' };   // 工事なしの天井(見積の行にしない)→ 天井の名前
  // 仕上げ(歯車): その部屋の壁・天井を、塗装(または、もとのクロス)にそろえる。クロスに戻す時は塗装の印だけ外す(クロカラの印は残す)
  const applyFinish = (r, fin) => { const fc = r.fc || (r.fc = {}); const keep = !!CEIL_KEEP[r.ceilType]; PAINT_FACES.forEach((f) => { if (keep && f === '天') return; if (fin === '塗装') fc[f] = 2; else if (Number(fc[f]) === 2) delete fc[f]; }); if (fin === '塗装' && !keep) r.ceilType = 'クロス'; return r; };   // 工事なしの天井(ラミ天・ジプトン)は、塗装にそろえない
  const setFinish = (doc, fin) => { doc.finish = fin === '塗装' ? '塗装' : ''; (doc.rooms || []).forEach((r) => applyFinish(r, doc.finish)); };
  const usesPaint = (doc) => (doc.rooms || []).some((r) => PAINT_FACES.some((f) => isPaint(r, f)));   // 塗装の印が1つでもある
  // 天井の工事(2026-11-29 山田「天井はクロカラとジプトン塗装とかも行で完結できるように」): 今の天井(クロス・ジプトン)× やること
  //   クロス貼替=335 / クロカラ(クロスカラーリング)=344 / ジプトン塗装=370 / ジプトン貼替(クロス貼替・ジプトンパテ処理共)=336 / 塗装(塗装仕上げの天井を塗り直す・番号は PAINT_NO)
  //   控えの字は前のまま: r.ceilType = 'クロス'・'ジプトン'(=336)、カラーリングは r.fc['天']。新しい字は 'ジプトン塗装'(=370)だけ
  //   工事なし(2026-12-20 社長「きれいなラミ天とかジプトンみたいに、何もしないけど㎡数だけは拾っておきたい」): ラミ天なし・ジプトンなし。㎡は部屋に控えるだけで、見積の行にはしない(keepList で読む)。控えの字は r.ceilType にそのまま
  const CEIL_KINDS = ['クロス貼替', 'クロカラ', 'ジプトン塗装', 'ジプトン貼替', '塗装', 'ラミ天なし', 'ジプトンなし'];   // 行のボタンを押すと、この順に替わる。新しい物は後ろへ足す(今までの物の、押す回数を変えない)
  const CEIL_NO = { 'クロス貼替': 335, 'クロカラ': CROSS_COLOR, 'ジプトン塗装': 370, 'ジプトン貼替': 336, '塗装': null, 'ラミ天なし': null, 'ジプトンなし': null };
  const ceilKind = (r) => isPaint(r, '天') ? '塗装' : isColor(r, '天') ? 'クロカラ' : CEIL_KEEP[r.ceilType] ? r.ceilType : r.ceilType === 'ジプトン塗装' ? 'ジプトン塗装' : r.ceilType === 'ジプトン' ? 'ジプトン貼替' : 'クロス貼替';
  const ceilKeep = (r) => CEIL_KEEP[ceilKind(r)] || '';   // 工事なしの天井なら、その天井の名前(ラミ天・ジプトン)。工事をする天井は ''
  // 工事なしで、㎡だけ控えた所の一覧(見積の行ではない。見積もりのタブの下と「文字でコピー」に出す)
  const keepList = (doc) => (doc.rooms || []).filter((r) => ceilKeep(r) && NUM(r.ceil)).map((r) => ({ room: r.name, part: '天井', kind: ceilKeep(r), qty: NUM(r.ceil), unit: '㎡' }));
  const setCeilKind = (r, kind) => {
    r.ceilType = kind === 'ジプトン塗装' ? 'ジプトン塗装' : kind === 'ジプトン貼替' ? 'ジプトン' : CEIL_KEEP[kind] ? kind : 'クロス';
    if (kind === 'クロカラ') (r.fc || (r.fc = {}))['天'] = 1; else if (kind === '塗装') (r.fc || (r.fc = {}))['天'] = 2; else if (r.fc) delete r.fc['天'];
  };
  const fieldOf = (f) => ({ '全': 'wall', '天': 'ceil', 'ア': 'acc', '床': 'floorQty' })[f] || ('fq:' + f);
  const roomGet = (r, f) => f.startsWith('fq:') ? ((r.fq || {})[f.slice(3)] || '') : (r[f] == null ? '' : r[f]);
  const roomSet = (r, f, v) => { if (f.startsWith('fq:')) (r.fq || (r.fq = {}))[f.slice(3)] = v; else r[f] = v; };
  // 幅(m)の足し算: '3.6+2.7' → 6.3。100以上は mm として読む(3600 → 3.6)。読めない時は 0
  const sumW = (s) => {
    const t = String(s == null ? '' : s).normalize('NFKC').replace(/m/gi, '').trim(); if (!t) return 0;
    let a = 0;
    for (const p of t.split(/[+\s,、]+/).filter(Boolean)) { let n = Number(p); if (!Number.isFinite(n) || n < 0) return 0; if (n >= 100) n = n / 1000; else if (n > 30) return 0; a += n; }
    return a;
  };
  // ㎡の端数は切り上げ(過去の見積は 98% が整数。6畳の天井 9.7→10、トイレの天井 1.3→2 と書かれている)
  const upM2 = (x) => x > 0 ? Math.max(1, Math.ceil(Math.round(x * 100) / 100)) : 0;
  const WALL_H = 2.4;   // 壁の高さ(m)の初めの値。歯車の中で変えられる(doc.wallH)
  // 幅から㎡を出す。壁は 幅の合計×高さ、天井と床は 幅×奥行。f = 全・東西南北・ア・天・床
  function widthCalc(r, f, h) {
    const fw = r.fw || {}; const H = NUM(h) || WALL_H; const flat = f === '天' || f === '床';
    const w = sumW(fw[f]); const d = flat ? sumW(fw[f + 'd']) : H; const raw = w * d; const m2 = upM2(raw);
    const n = (x) => String(Math.round(x * 100) / 100);
    const text = !(w > 0 && d > 0) ? '' : flat ? `${n(w)}m × ${n(d)}m = ${n(raw)} → ${m2}㎡` : `${/[+＋]/.test(String(fw[f])) ? '合計 ' : ''}${n(w)}m × 高さ ${n(H)}m = ${n(raw)} → ${m2}㎡`;
    return { field: fieldOf(f), m2, text };
  }

  const ALL_GROUPS = [...SHUZEN, ...SIDE, ...MARU, ...TEIAN].filter((g) => g.opts);
  const keyOf = (g, o) => o.k || (g.id + ':' + o.l);   // 押した欄の保存の名前(doc.sel の鍵)
  // 丸を付けた所のメモ(doc.sel[鍵].memo。2026-12-20 社長「丸つけたところにメモもできるように」)。見積の行の摘要(specs)の終わりに入る。空白はつめる
  const memoOf = (v) => String((v && v.memo) || '').replace(/\s+/g, ' ').trim();
  const withMemo = (specs, m) => [specs, m].filter(Boolean).join(' ');
  const OPT = {};
  ALL_GROUPS.forEach((g) => g.opts.forEach((o) => { OPT[keyOf(g, o)] = Object.assign({ group: g.t, count: !!g.c }, o); }));

  // 負担の初めの値は、見積アプリ(defaultBurdenType)と同じ決まり:
  //   ハウスクリーニング・エアコン高圧洗浄・エアコンクリーニング = 入居者。ほかは家主。
  //   ただし、見積の現場情報に前受HC(家主)の金額がある時(doc.hcMaeuke > 0)は、ハウスクリーニングを家主にする(入居者が契約時に払っているため)。
  const defBurden = (name, doc) => {
    const it = String(name || '');
    if (/ハウスクリーニング|エアコン高圧洗浄|エアコンクリーニング/.test(it)) return (/ハウスクリーニング/.test(it) && Number(doc && doc.hcMaeuke) > 0) ? '家主' : '入居者';
    return '家主';
  };
  // フロアタイルの貼替は、今の床を剥がす手間がかかる(2026-11-29 山田「FT貼替は剥がし手間があるから」「単価表も追加してほしい」)。
  //   単価表に「フロアタイル貼替」の行(440)を足したので、額は単価表が持つ(このファイルに額は書かない)。重張はこれまでどおり 369 フロアタイル施工
  const FT_HARIKAE = 440;
  // doc(押した内容)→ 見積の行。金額は by(項目番号→{name,unit,room,price})から。画面にもDBにもこの形で残す
  function buildLines(doc, by) {
    const out = [];
    const mk = (key, no, o) => {
      const c = (no != null && by[no]) || {};
      const l = Object.assign({ key, no: no == null ? null : no, name: c.name || '', unit: c.unit || '式', price: c.price == null ? 0 : c.price, noPrice: no != null && c.price == null, room: c.room || '', part: '', reason: '', material: '', specs: '', qty: 1, burden: '家主', src: 'tap', cat: c.cat || '' }, o);
      if (!l.room && c.room) l.room = c.room;
      if (!o || o.burden === undefined) l.burden = defBurden(key === 'auto:hc' ? 'ハウスクリーニング' : l.name, doc);   // クロス(原因で決まる)など、負担を決めて渡された行はそのまま。メゾネットの行は名前に「ハウスクリーニング」がないので鍵で見る
      return l;
    };
    const hc = hcItem(doc.madori, doc.loft, doc.stair);
    // 戸建て・貸家(doc.kodate)と、間取りがデザイナーズ・テナントの時は、間取りのハウスクリーニングを自動で入れない。延べ床の㎡を打った時だけ、㎡単価の行を入れる
    // 修繕(doc.shuzen)は、ハウスクリーニングと建具・サッシ調整費を自動で入れない(原状回復だけの行)
    if (doc.shuzen) { /* 自動の行なし */ }
    else if (hcM2Kind(doc)) { if (NUM(doc.hcQty)) out.push(mk('auto:hc', HC_M2[hcM2Kind(doc)], { src: 'num', room: '全室', qty: NUM(doc.hcQty) })); }   // 戸建て・デザイナーズ・テナント
    else if (hc) out.push(mk('auto:hc', hc, { src: 'auto', room: '全室' }));
    if (!doc.shuzen) out.push(mk('auto:334', 334, { src: 'auto', room: '全室' }));
    (doc.rooms || []).forEach((r) => {
      const k = 'r:' + r.name + ':';
      // クロスは1面1行。原因と負担は面ごと(過失の面だけ入居者)。カラーリングの印がある面は、張替(335・336)の代わりに 344。材料の字(無地量産クロス)は付けない
      const cross = (suffix, no, qty, f, part, material) => {
        if (isPaint(r, f)) {   // 塗装: 単価表に品目があればその行、無ければ名前だけの行(額は歯車の ㎡ 単価。空なら「単価を確認」)
          const kind = f === '天' ? 'ceil' : 'wall'; const pn = PAINT_NO[kind]; const reason = faceReason(r, f);
          const o = { src: 'num', room: r.name, qty, part, reason, material: '', specs: [part, reason].filter(Boolean).join(' '), burden: isKashitsu(r, f) ? '入居者' : '家主' };
          const c = pn != null ? by[pn] : null;
          if (c && c.price != null) { out.push(mk(k + suffix, pn, o)); return; }
          const p = NUM(doc[kind === 'ceil' ? 'paintCeil' : 'paintWall']);
          if (c) { out.push(mk(k + suffix, pn, Object.assign(o, { price: p, noPrice: false, askPrice: !p }))); return; }
          out.push(mk(k + suffix, null, Object.assign(o, { name: PAINT_NAME[kind], unit: '㎡', cat: PAINT_CAT, price: p, askPrice: !p }))); return;
        }
        const col = isColor(r, f); const reason = faceReason(r, f); const mat = col ? '' : material; out.push(mk(k + suffix, col ? CROSS_COLOR : no, { src: 'num', room: r.name, qty, part, reason, material: mat, specs: [part, reason, mat].filter(Boolean).join(' '), burden: isKashitsu(r, f) ? '入居者' : '家主' })); };
      if (NUM(r.wall)) cross('w', 335, NUM(r.wall), '全', wallPart(r), '無地量産クロス');
      facesOn(r).forEach((f) => { const q = NUM((r.fq || {})[f]); if (q) cross('w:' + f, 335, q, f, '壁' + f + '面', '無地量産クロス'); });
      if (NUM(r.ceil) && !ceilKeep(r)) { const ck = ceilKind(r); cross('c', CEIL_NO[ck], NUM(r.ceil), '天', '天井全面', ck === 'ジプトン塗装' ? '' : '無地量産クロス'); }   // ジプトン塗装(370)は塗るだけなので、材料の字は付けない
      if (NUM(r.acc)) cross('a', 340, NUM(r.acc), 'ア', '', 'アクセントクロス');
      const floorSpec = { part: '床全面', specs: '床全面' };
      if (r.floor === 'CF') {
        if (r.name === 'トイレ') out.push(mk(k + 'f', 349, Object.assign({ src: 'tap', room: r.name }, floorSpec)));
        else if (r.name === '洗面所') out.push(mk(k + 'f', 350, Object.assign({ src: 'tap', room: r.name }, floorSpec)));
        else if (NUM(r.floorQty)) out.push(mk(k + 'f', 345, Object.assign({ src: 'num', room: r.name, qty: NUM(r.floorQty) }, floorSpec)));
      } else if (r.floor === 'CF重ね' && NUM(r.floorQty)) out.push(mk(k + 'f', 346, Object.assign({ src: 'num', room: r.name, qty: NUM(r.floorQty) }, floorSpec)));
      else if (r.floor === 'FT' && NUM(r.floorQty)) { const has = !!by[FT_HARIKAE]; out.push(mk(k + 'f', has ? FT_HARIKAE : 369, Object.assign({ src: 'num', room: r.name, qty: NUM(r.floorQty), part: '床全面', specs: '床全面 既存床材剥がし共' }, has ? {} : { askPrice: true }))); }   // 端末に残っている単価表が古くて 440 が無い時は、369 の行にして「単価を確認」を出す
      // フロアタイルの重ね貼り(2026-11-29 山田「CF・FTは貼替か重張」): 単価表の行は「フロアタイル施工」の1つだけなので同じ 369。摘要に「重ね貼り」と入れて分ける
      else if (r.floor === 'FT重ね' && NUM(r.floorQty)) out.push(mk(k + 'f', 369, { src: 'num', room: r.name, qty: NUM(r.floorQty), part: '床全面', specs: '床全面 重ね貼り' }));
      if (NUM(r.haba)) out.push(mk(k + 'h', 371, Object.assign({ src: 'num', room: r.name, qty: NUM(r.haba) }, floorSpec)));
      if (r.miki) out.push(mk(k + 'm', 151, { src: 'tap', room: r.name, qty: r.miki === '2方' ? 2 : 1 }));
    });
    const sel = doc.sel || {};
    ALL_GROUPS.forEach((g) => g.opts.forEach((o) => {
      const key = keyOf(g, o); const v = sel[key]; if (!v) return;
      let no = o.no, src = 'tap', qty = v.qty || 1; const memo = memoOf(v);
      if (o.qtyIn) { if (!NUM(v.qty)) return; qty = NUM(v.qty); src = 'num'; }
      if (no === 'wax') {
        no = waxItem(doc.madori);
        if (!no) { out.push(mk(key, null, Object.assign({ name: 'ポリッシャー掛け剥離清掃提案', unit: '式', src, qty, askPrice: true }, memo ? { specs: memo } : {}))); return; }
      }
      if (no === null && !o.name) return;
      const extra = { src, qty };
      if (o.room) extra.room = o.room;
      if (o.specs) extra.specs = o.specs;
      if (o.name) extra.name = o.name;
      if (o.unit) extra.unit = o.unit;
      if (o.askPrice) extra.askPrice = true;
      if (g.ura) {   // 襖: 表と裏を別の行に。裏は反り止め(家主)。特約なら表は入居者
        const u = NUM(v.ura); const tk = g.tokuyaku && (doc.tk || {})[g.id];
        if (tk) { extra.specs = '表面 契約書特約'; extra.burden = '入居者'; } else if (u) extra.specs = '表面';
        if (memo) extra.specs = withMemo(extra.specs, memo);   // メモは表の行に(裏は反り止めの行なので付けない)
        out.push(mk(key, no, extra));
        if (u) out.push(mk(key + ':u', no, { src, qty: u, specs: '裏面 反り防止のため', burden: '家主' }));
        return;
      }
      if (memo) extra.specs = withMemo(extra.specs, memo);
      out.push(mk(key, no, extra));
    }));
    Object.keys(sel).forEach((key) => { if (key.startsWith('t:')) { const v = sel[key]; const memo = memoOf(v); out.push(mk(key, Number(key.slice(2)), Object.assign({ src: 'search', qty: v.qty || 1 }, memo ? { specs: memo } : {}))); } });
    (doc.free || []).forEach((f) => out.push({ key: f.id, no: null, name: f.name, unit: f.unit || '式', price: NUM(f.price), room: f.room || '', part: '', reason: '', material: '', specs: f.specs || '', qty: NUM(f.qty) || 1, burden: f.burden || defBurden(f.name, doc), src: 'free', cat: '', askPrice: !NUM(f.price) }));
    const over = doc.over || {}, del = doc.del || {};
    return out.filter((l) => !del[l.key]).map((l) => {
      const o = over[l.key];
      if (!o) return l;
      const c = Object.assign({}, l, o);
      if (o.price !== undefined && o.price !== '') { c.price = Number(o.price) || 0; c.priceEdited = true; c.noPrice = false; c.askPrice = false; }
      if (o.qty !== undefined && o.qty !== '') c.qty = Number(o.qty) || 0;
      return c;
    });
  }
  // 押したのに数字が空で、見積の行にならないもの(床のCF・FTの㎡、ワックスの㎡など)。buildLines と同じ条件
  // 床の字の見せ方。控えの字は 'CF' 'CF重ね' 'FT' 'FT重ね'(前の下書きと同じ)。見せる時は「重張」(山田「重ね はいらない」)
  const floorName = (f) => String(f || '').replace(/重ね$/, '重張');
  function waiting(doc) {
    const out = [];
    if (!doc.shuzen && hcM2Kind(doc) && !NUM(doc.hcQty)) out.push({ hc: 1, what: 'ハウスクリーニング(' + hcM2Kind(doc) + ')', unit: '㎡' });
    (doc.rooms || []).forEach((r, i) => {
      facesOn(r).forEach((f) => { if (!NUM((r.fq || {})[f])) out.push({ room: r.name, i, what: '壁' + f + '面', unit: '㎡', f: 'fq-' + f }); });   // 面を押したのに㎡が空
      if ((r.faces || []).some((x) => x !== '全') && !NUM(r.wall)) out.push({ room: r.name, i, what: wallPart(r), unit: '㎡', f: 'wall' });   // 表で張替面(北面だけ等)を選んだのに、壁の㎡が空
      if ((r.fs || []).includes('ア') && !NUM(r.acc)) out.push({ room: r.name, i, what: 'アクセント', unit: '㎡', f: 'acc' });
      if (!r.floor || NUM(r.floorQty)) return;
      if (r.floor === 'CF' && (r.name === 'トイレ' || r.name === '洗面所')) return;
      out.push({ room: r.name, i, what: floorName(r.floor), unit: '㎡', f: 'floorQty' });
    });
    const sel = doc.sel || {};
    ALL_GROUPS.forEach((g) => g.opts.forEach((o) => {
      const key = keyOf(g, o); const v = sel[key];
      if (v && o.qtyIn && !NUM(v.qty)) out.push({ key, what: g.t + ' ' + o.l, unit: o.qtyIn });
    }));
    return out;
  }
  const totalOf = (lines) => Math.round(lines.reduce((a, l) => a + (Number(l.qty) || 0) * (Number(l.price) || 0), 0));

  // 提案の行を数える(シートの提案の欄+単価表から探して足した提案の項目)。消耗品の「〜交換提案」は数えない
  const TEIAN_IDS = new Set(TEIAN.filter((g) => g.opts).map((g) => g.id));
  const TEIAN_CATS = new Set(['照明交換提案', '水回り設備交換提案', '化粧台交換提案', '電気工事提案', 'フローリング工事', '便座交換提案', 'シート施工提案', '浴室シート施工提案', 'エアコン交換提案', 'スイッチ・コンセント交換提案']);
  const teianCount = (lines) => lines.filter((l) => TEIAN_IDS.has(String(l.key).split(':')[0]) || TEIAN_CATS.has(l.cat)).length;

  const API = { GENRE, GENRE_OF, memoOf, PAINT_NO, PAINT_NAME, isPaint, faceKind, setFaceKind, applyFinish, setFinish, usesPaint, FT_HARIKAE, CEIL_KINDS, CEIL_NO, CEIL_KEEP, ceilKind, ceilKeep, keepList, setCeilKind, floorName, SIDE, MARU, TEIAN, SHUZEN, FREQ, OPT, ALL_GROUPS, keyOf, ROOM_HINT, TEIAN_CATS, HC_KODATE, HC_M2, HC_MEZO, hcM2Kind, isMezo, defBurden, baseMadori, hcItem, waxItem, defaultRooms, blankRoom, buildLines, waiting, totalOf, faceText, teianCount, ROOM_HINT_ALL, FACE4, facesOn, accOn, wallPart, isKashitsu, CROSS_COLOR, isColor, fieldOf, roomGet, roomSet, sumW, upM2, widthCalc, WALL_H };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.HD = API;
})(typeof window !== 'undefined' ? window : globalThis);
