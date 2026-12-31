// After changing something here, run: node build.js   (it puts the text in the page of each language)
const TEXT = {
  /* ============ SEARCH ENGINES (tab title, and the text under it in search results) ============ */
  page_title: {
    en: "snekflat | Indie game developer of Wuppo &amp; Tiny Terry's Turbo Trip",
    zh: 'snekflat | 独立游戏《瞎闹猎车手》和《Wuppo (巫泡)》的开发者',
    pt: "snekflat | Desenvolvedor indie de Wuppo e Tiny Terry's Turbo Trip",
    es: "snekflat | Desarrollador indie de Wuppo y Tiny Terry's Turbo Trip",
    ja: 'snekflat | 「タイニー・テリーのターボ・トリップ」と「Wuppo」のインディーゲーム開発者',
    ko: 'snekflat | 타이니 테리의 터보 여행, Wuppo (워포) 인디 게임 개발자',
  },
  page_description: {
    en: "Independent game developer. Created Wuppo (巫泡) & Tiny Terry's Turbo Trip (瞎闹猎车手). Likes creating games with bizarre worlds and busy characters.",
    zh: "独立游戏开发者，作品有《瞎闹猎车手》(Tiny Terry's Turbo Trip) 和《Wuppo》(巫泡)。喜欢做游戏：怪怪的世界，忙忙的角色。",
    pt: "Desenvolvedor independente de jogos. Criou Wuppo e Tiny Terry's Turbo Trip. Gosta de fazer jogos com mundos estranhos e personagens briguentos.",
    es: "Desarrollador independiente de videojuegos. Creó Wuppo y Tiny Terry's Turbo Trip. Le gusta hacer juegos con mundos extraños y personajes traviesos.",
    ja: "インディーゲーム開発者。「タイニー・テリーのターボ・トリップ」(Tiny Terry's Turbo Trip) と「Wuppo」を制作。ヘンテコな世界と、せわしないキャラたちのゲームを作るのが好きです。",
    ko: "인디 게임 개발자. 타이니 테리의 터보 여행(Tiny Terry's Turbo Trip)과 Wuppo(워포)를 만들었어요. 이상한 세계와 정신없이 바쁜 캐릭터가 나오는 게임을 좋아해요.",
  },

  /* ============ TOP ============ */
  intro: {
    en: 'i like making games<br>with bizarre worlds <br>& busy characters.',
    zh: '我喜欢做游戏<br>一个个怪怪的世界，<br>里面都是忙忙的角色。',
    pt: 'Eu gosto de fazer jogos<br>com mundos estranhos <br>e personagens briguentos.',
    es: 'Me gusta hacer juegos<br>con mundos extraños <br>y personajes traviesos.',
    ja: 'ゲームを作るのが好きです。<br>ヘンテコな世界と、<br>せわしないキャラたちの。',
    ko: '게임 만드는 걸 좋아해요.<br>이상한 세계랑<br>정신없이 바쁜 캐릭터들로요.',
  },
  newsletter: {
    en: 'Things change, but not your email address. <br>Subscribe for important announcements.',
    zh: '世事无常，你的邮箱不变。 订阅重要通知。',
    pt: 'As coisas mudam, mas seu e-mail não. <br>Inscreva-se para receber anúncios importantes.',
    es: 'Las cosas cambian, pero tu correo no. <br>Suscríbete para recibir anuncios importantes.',
    ja: '世の中は変わっても、メールアドレスは変わらない。<br>大事なお知らせ、メールで届けます。',
    ko: '세상은 변해도 이메일 주소는 안 변하죠. <br>중요한 소식은 메일로 받아보세요.',
  },
  newsletter_placeholder: {
    en: 'Your email address',
    zh: '请输入邮箱地址',
    pt: 'Seu e-mail',
    es: 'Tu correo electrónico',
    ja: 'メールアドレス',
    ko: '이메일 주소',
  },
  newsletter_button: {
    en: 'Subscribe',
    zh: '订阅',
    pt: 'Inscrever-se',
    es: 'Suscribirse',
    ja: '登録する',
    ko: '구독하기',
  },
  newsletter_sending: {
    en: 'Sending...',
    zh: '提交中...',
    pt: 'Enviando...',
    es: 'Enviando...',
    ja: '送信中...',
    ko: '보내는 중...',
  },
  newsletter_success: {
    en: "✅ Thanks for subscribing! You're on the list.",
    zh: '✅ 感谢订阅！你已成功加入邮件列表。',
    pt: '✅ Obrigado por se inscrever! Você está na lista.',
    es: '✅ ¡Gracias por suscribirte! Ya estás en la lista.',
    ja: '✅ 登録ありがとう！リストに追加されました。',
    ko: '✅ 구독해 주셔서 고마워요! 목록에 추가됐어요.',
  },
  newsletter_error: {
    en: '❌ Something went wrong',
    zh: '❌ Error (错误)',
    pt: '❌ Algo deu errado',
    es: '❌ Algo salió mal',
    ja: '❌ エラーが発生しました',
    ko: '❌ 문제가 생겼어요',
  },

  /* ============ GAMES ============ */
  games: {
    en: 'My Games',
    zh: '我的游戏',
    pt: 'Meus Jogos',
    es: 'Mis Juegos',
    ja: '作ったゲーム',
    ko: '내 게임들',
  },
  available: {
    en: 'Available on: ',
    zh: '可在以下平台购买: ',
    pt: 'Disponível em: ',
    es: 'Disponible en: ',
    ja: '販売中: ',
    ko: '구매하기: ',
  },
  game_tttt: {
    en: "Tiny Terry's Turbo Trip",
    zh: '瞎闹猎车手',
    pt: "Tiny Terry's Turbo Trip",
    es: "Tiny Terry's Turbo Trip",
    ja: 'タイニー・テリーのターボ・トリップ',
    ko: '타이니 테리의 터보 여행',
  },
  game_tttt_description: {
    en: "Step into Terry's flip-flops as you freely explore the absurd tiny open world of ✨Sprankelwater✨. An anarchist city filled with hilarious characters and wholesome discoveries.",
    zh: '特里想开着他的新车飞上太空，干这种胆大不要命的事情，他肯定会成为大家议论的焦点。尽情地开车、跑啊、滑啊，在这段不长的旅途上发现各种东西，跟着特里努力实现他的目标。',
    pt: 'Terry pretende se lançar ao espaço com seu novo carro. Fazer algo tão legal e imprudente assim certamente vai transformá-lo no assunto da cidade. Corra, dirija e deslize nesta pequena jornada de grandes descobertas enquanto Terry trabalha em busca de seu objetivo.',
    es: 'Terry quiere despegar hacia el espacio usando su coche, y algo tan descabellado y genial sin duda le convertirá en la comidilla de la ciudad. Corre, conduce y planea en este pequeño viaje de grandes descubrimientos hacia el objetivo de Terry.',
    ja: 'テリーのサンダルを履いて、バカバカしくてちっちゃなオープンワールド✨スプランクルウォーター✨を自由に歩きまわろう。そこは笑える住人だらけ、ほっこりする発見だらけの無法地帯。',
    ko: '테리의 슬리퍼를 신고 황당하고 조그만 오픈월드 ✨스프랭클워터✨를 마음껏 돌아다녀 보세요. 웃기는 주민들과 훈훈한 발견으로 가득한 무법 도시랍니다.',
  },
  tttt_physical_edition: {
    en: 'Physical Edition (limited supply)',
    zh: '实体版，限量发售',
    pt: 'Edição física (estoque limitado)',
    es: 'Edición física (unidades limitadas)',
    ja: 'パッケージ版（数量限定）',
    ko: '패키지 에디션 (한정 수량)',
  },
  game_wuppo: {
    en: 'Wuppo',
    zh: 'Wuppo (巫泡)',
    pt: 'Wuppo',
    es: 'Wuppo',
    ja: 'Wuppo',
    ko: 'Wuppo (워포)',
  },
  game_wuppo_description: {
    en: "Play as an exiled 'wum' looking for a new home in this bizarre but charming world, filled with strange creatures, puzzles, monsters and political chaos.",
    zh: '你是一名被驱逐的“乌姆”，想在这个奇异迷人的世界中寻找一个新的家园。一路上，你会遇到奇怪的生物、谜题、怪物、与政治混乱...',
    pt: 'Jogue como um “wum” exilado procurando uma nova casa neste mundo bizarro mas atraente, cheio de estranhas criaturas, enigmas, monstros e caos político.',
    es: 'Ponte en la piel de este "wum" exiliado en busca de su nuevo hogar en este loco pero adorable mundo lleno de extrañas criaturas, puzles, monstruos y caos político.',
    ja: '追い出された「ワム」になって、新しいおうちを探そう。ヘンテコだけどどこか愛らしいこの世界は、おかしな生き物とパズルとモンスター、それに政治の大混乱でいっぱい。',
    ko: '쫓겨난 ‘움’이 되어 새 보금자리를 찾아보세요. 이상하지만 매력적인 이 세계는 별난 생물과 퍼즐, 몬스터, 그리고 정치적 대혼란으로 가득해요.',
  },

  /* ============ WHAT'S NEXT (M.L.D.) ============ */
  mld_title: {
    en: "What's next?",
    zh: '接下来呢？',
    pt: 'E agora?',
    es: '¿Y ahora qué?',
    ja: '次は？',
    ko: '다음은요?',
  },
  mld: {
    en: `
      I am currently (still!!!) working on my most ambitious game ever. The acronym for it is M.L.D. (not full name, that's still secret). It does not have a store page yet, because I want your first impression to be amazing.
      <br><br>
      M.L.D. takes place in an entirely new world, but it shares the spirit of Wuppo in many ways. Everything is coming along great. Much more info will follow once I have a trailer ready.
    `,
    zh: `
      我目前（还在！！！）制作我迄今为止最具野心的游戏。它的缩写是 M.L.D.（这还不是完整名称，完整名称仍然保密）。目前它还没有商店页面，因为我希望你第一次看到它时，就能留下惊艳的印象。
      <br><br>
      M.L.D. 的故事发生在一个全新的世界，但在许多方面，它都延续了《Wuppo》的精神。一切进展顺利。等我准备好预告片后，会有更多信息公布。迫不及待了！
    `,
    pt: `
      No momento, (ainda!!!) estou trabalhando no jogo mais ambicioso que já fiz. O acrônimo dele é M.L.D. (não é o nome completo, que ainda é secreto). Ele ainda não tem uma página na loja, porque quero que sua primeira impressão seja incrível.
      <br><br>
      M.L.D. se passa em um mundo totalmente novo, mas compartilha o espírito de Wuppo de muitas maneiras. Tudo está indo muito bem. Mais informações virão assim que eu tiver um trailer pronto. Mal posso esperar!
    `,
    es: `
      Actualmente (¡¡¡todavía!!!) estoy trabajando en el juego más ambicioso que he hecho hasta ahora. Su acrónimo es M.L.D. (no es el nombre completo, ese sigue siendo un secreto). Todavía no tiene una página en la tienda, porque quiero que la primera impresión sea increíble.
      <br><br>
      M.L.D. tiene lugar en un mundo completamente nuevo, pero comparte el espíritu de Wuppo en muchos aspectos. Todo está avanzando de maravilla. Habrá mucha más información en cuanto tenga listo un tráiler. ¡No puedo esperar!
    `,
    ja: `
      今は（まだ！！！）これまででいちばん野心的なゲームを作っています。略して M.L.D.（正式名称じゃありません。それはまだ秘密）。ストアページもまだありません。最初に見たとき「すごい！」と思ってほしいからです。
      <br><br>
      M.L.D. の舞台はまったく新しい世界ですが、いろんなところに Wuppo の魂が受け継がれています。開発はとても順調です。トレーラーができたら、もっとたくさんお知らせします。
    `,
    ko: `
      지금은 (아직도!!!) 제 인생에서 가장 야심 찬 게임을 만들고 있어요. 줄여서 M.L.D.라고 해요 (정식 이름은 아니에요. 그건 아직 비밀). 상점 페이지도 아직 없어요. 첫인상이 끝내줬으면 하거든요.
      <br><br>
      M.L.D.는 완전히 새로운 세계에서 펼쳐지지만, 여러모로 Wuppo의 정신을 이어받았어요. 모든 게 아주 잘 되어가고 있어요. 트레일러가 준비되면 훨씬 더 많은 소식을 전할게요.
    `,
  },
  newsletter_again: {
    en: "Don't want to miss the reveal of M.L.D.? <br>Subscribe for important announcements.",
    zh: '不想错过 M.L.D. 的公布？<br>订阅重要通知。',
    pt: 'Não quer perder a revelação de M.L.D.? <br>Inscreva-se para receber anúncios importantes.',
    es: '¿No quieres perderte la revelación de M.L.D.? <br>Suscríbete para recibir anuncios importantes.',
    ja: 'M.L.D. の発表を見逃したくない人へ。<br>大事なお知らせ、メールで届けます。',
    ko: 'M.L.D. 공개를 놓치고 싶지 않다면? <br>중요한 소식은 메일로 받아보세요.',
  },

  /* ============ RECOGNITION ============ */
  recognition_title: {
    en: 'Recognition',
    zh: '荣誉',
    pt: 'Reconhecimentos',
    es: 'Reconocimientos',
    ja: '評価',
    ko: '수상 및 선정',
  },
  recognition: {
    en: `
      <h3>Tiny Terry's Turbo Trip:</h3>
      <a href="https://store.steampowered.com/app/2238040/Tiny_Terrys_Turbo_Trip/">± 95% Overwhelmingly Positive on Steam</a>
      <strong>Finalist:</strong>
      <ul>
        <li>Best Game - Dutch Game Awards 2024</li>
        <li>Best Game Design - Dutch Game Awards 2024</li>
        <li>Best Art - Dutch Game Awards 2024</li>
        <li>Grand Prix - BIC Festival 2024</li>
        <li>Jury Prize - BIC Festival 2024</li>
      </ul>
      <strong>Official Selection:</strong>
      <ul>
        <li>London Games Festival (2024)</li>
        <li>Guerrilla Collective (2024)</li>
        <li>Cozy Quest (2025)</li>
        <li>Humble Choice (2025)</li>
        <li>Super Rare Games - 150th Physical Release (2026)</li>
      </ul>
      <h3>Wuppo:</h3>
      <a href="https://store.steampowered.com/app/400630/Wuppo_Definitive_Edition/">± 95% Overwhelmingly Positive on Steam</a>
      <strong>Selected Press:</strong>
      <ul>
        <li><i>"Wuppo, the most overlooked hidden gem on Steam" - </i><a href="https://www.pcgamer.com/this-algorithm-picks-out-steams-best-hidden-gems/">PCGamer</a></li>
        <li><i>"The Joy of becoming a better person in Wuppo" -</i> <a href="https://www.rockpapershotgun.com/wuppo-self-improvement">RockPaperShotgun</a></li>
      </ul>
      <strong>Finalist:</strong>
      <ul>
        <li>Best Game - BIG Festival 2017</li>
        <li>Best Narrative - BIG Festival 2017</li>
        <li>Grand Prix - BIC Fest 2017</li>
        <li>Best Game Design - BIC Fest 2017</li>
        <li>Best Art - BIC Fest 2017</li>
        <li>Best Audio - BIC Fest 2017</li>
        <li>Best Game Design - Dutch Game Awards 2017</li>
        <li>Gamekings Award (Audience Choice) - Dutch Game Awards 2017</li>
      </ul>
      <strong>Official Selection:</strong>
      <ul>
        <li>Respawn 2017</li>
        <li>Holland Pavilion Tokyo Game Show 2015</li>
        <li>Humble Monthly #22 (2017)</li>
        <li>Humble Overwhelmingly Positive Bundle #2 (2018)</li>
      </ul>
    `,
    zh: `
      <h3>瞎闹猎车手:</h3>
      <a href="https://store.steampowered.com/app/2238040/Tiny_Terrys_Turbo_Trip/">± 95% 好评如潮</a>
      <strong>入围奖项：</strong>
      <ul>
        <li>最佳游戏 - Dutch Game Awards (2024)</li>
        <li>最佳游戏设计 - Dutch Game Awards (2024)</li>
        <li>最佳美术 - Dutch Game Awards (2024)</li>
        <li>大奖 - BIC Festival (2024)</li>
        <li>评审团奖 - BIC Festival (2024)</li>
        <li>Super Rare Games 第150款实体版游戏庆祝 (2026)</li>
      </ul>
      <strong>官方入选：</strong>
      <ul>
        <li>London Games Festival 2024</li>
        <li>Guerrilla Collective 2024</li>
        <li>Cozy Quest 2025</li>
        <li>Humble Choice 2025</li>
      </ul>
      <h3>Wuppo (巫泡):</h3>
      <a href="https://store.steampowered.com/app/400630/Wuppo_Definitive_Edition/">± 95% 好评如潮</a>
      <strong>新闻报道:</strong>
      <ul>
        <li><i>"Wuppo, the most overlooked hidden gem on Steam" - </i><a href="https://www.pcgamer.com/this-algorithm-picks-out-steams-best-hidden-gems/">PCGamer</a></li>
        <li><i>"The Joy of becoming a better person in Wuppo" -</i> <a href="https://www.rockpapershotgun.com/wuppo-self-improvement">RockPaperShotgun</a></li>
      </ul>
      <strong>入围奖项：</strong>
      <ul>
        <li>最佳游戏 - BIG Festival 2017</li>
        <li>最佳叙事 - BIG Festival 2017</li>
        <li>大奖 - BIC Fest 2017</li>
        <li>最佳游戏设计 - BIC Fest 2017</li>
        <li>最佳美术 - BIC Fest 2017</li>
        <li>最佳音效 - BIC Fest 2017</li>
        <li>最佳游戏设计 - Dutch Game Awards 2017</li>
        <li>Gamekings 奖（观众选择）- Dutch Game Awards 2017</li>
      </ul>
      <strong>官方入选：</strong>
      <ul>
        <li>Respawn 2017</li>
        <li>Holland Pavilion Tokyo Game Show 2015</li>
        <li>Humble Monthly #22 (2017)</li>
        <li>Humble Overwhelmingly Positive Bundle #2 (2018)</li>
      </ul>
    `,
    pt: `
      <h3>Tiny Terry's Turbo Trip:</h3>
      <a href="https://store.steampowered.com/app/2238040/Tiny_Terrys_Turbo_Trip/">± 95% Extremamente positivo no Steam</a>
      <strong>Finalista:</strong>
      <ul>
        <li>Melhor Jogo - Dutch Game Awards 2024</li>
        <li>Melhor Design de Jogo - Dutch Game Awards 2024</li>
        <li>Melhor Arte - Dutch Game Awards 2024</li>
        <li>Grande Prêmio - BIC Festival 2024</li>
        <li>Prêmio do Júri - BIC Festival 2024</li>
      </ul>
      <strong>Seleção Oficial:</strong>
      <ul>
        <li>London Games Festival (2024)</li>
        <li>Guerrilla Collective (2024)</li>
        <li>Cozy Quest (2025)</li>
        <li>Humble Choice (2025)</li>
        <li>Super Rare Games - 150º Lançamento Físico (2026)</li>
      </ul>
      <h3>Wuppo:</h3>
      <a href="https://store.steampowered.com/app/400630/Wuppo_Definitive_Edition/">± 95% Extremamente positivo no Steam</a>
      <strong>Imprensa em destaque:</strong>
      <ul>
        <li><i>"Wuppo, the most overlooked hidden gem on Steam" - </i><a href="https://www.pcgamer.com/this-algorithm-picks-out-steams-best-hidden-gems/">PCGamer</a></li>
        <li><i>"The Joy of becoming a better person in Wuppo" -</i> <a href="https://www.rockpapershotgun.com/wuppo-self-improvement">RockPaperShotgun</a></li>
      </ul>
      <strong>Finalista:</strong>
      <ul>
        <li>Melhor Jogo - BIG Festival 2017</li>
        <li>Melhor Narrativa - BIG Festival 2017</li>
        <li>Grande Prêmio - BIC Fest 2017</li>
        <li>Melhor Design de Jogo - BIC Fest 2017</li>
        <li>Melhor Arte - BIC Fest 2017</li>
        <li>Melhor Áudio - BIC Fest 2017</li>
        <li>Melhor Design de Jogo - Dutch Game Awards 2017</li>
        <li>Prêmio Gamekings (Escolha do Público) - Dutch Game Awards 2017</li>
      </ul>
      <strong>Seleção Oficial:</strong>
      <ul>
        <li>Respawn 2017</li>
        <li>Holland Pavilion Tokyo Game Show 2015</li>
        <li>Humble Monthly #22 (2017)</li>
        <li>Humble Overwhelmingly Positive Bundle #2 (2018)</li>
      </ul>
    `,
    es: `
      <h3>Tiny Terry's Turbo Trip:</h3>
      <a href="https://store.steampowered.com/app/2238040/Tiny_Terrys_Turbo_Trip/">± 95% Extremadamente positivo en Steam</a>
      <strong>Finalista:</strong>
      <ul>
        <li>Mejor Juego - Dutch Game Awards 2024</li>
        <li>Mejor Diseño de Juego - Dutch Game Awards 2024</li>
        <li>Mejor Arte - Dutch Game Awards 2024</li>
        <li>Gran Premio - BIC Festival 2024</li>
        <li>Premio del Jurado - BIC Festival 2024</li>
      </ul>
      <strong>Selección Oficial:</strong>
      <ul>
        <li>London Games Festival (2024)</li>
        <li>Guerrilla Collective (2024)</li>
        <li>Cozy Quest (2025)</li>
        <li>Humble Choice (2025)</li>
        <li>Super Rare Games - Lanzamiento físico #150 (2026)</li>
      </ul>
      <h3>Wuppo:</h3>
      <a href="https://store.steampowered.com/app/400630/Wuppo_Definitive_Edition/">± 95% Extremadamente positivo en Steam</a>
      <strong>Prensa destacada:</strong>
      <ul>
        <li><i>"Wuppo, the most overlooked hidden gem on Steam" - </i><a href="https://www.pcgamer.com/this-algorithm-picks-out-steams-best-hidden-gems/">PCGamer</a></li>
        <li><i>"The Joy of becoming a better person in Wuppo" -</i> <a href="https://www.rockpapershotgun.com/wuppo-self-improvement">RockPaperShotgun</a></li>
      </ul>
      <strong>Finalista:</strong>
      <ul>
        <li>Mejor Juego - BIG Festival 2017</li>
        <li>Mejor Narrativa - BIG Festival 2017</li>
        <li>Gran Premio - BIC Fest 2017</li>
        <li>Mejor Diseño de Juego - BIC Fest 2017</li>
        <li>Mejor Arte - BIC Fest 2017</li>
        <li>Mejor Audio - BIC Fest 2017</li>
        <li>Mejor Diseño de Juego - Dutch Game Awards 2017</li>
        <li>Premio Gamekings (Elección del Público) - Dutch Game Awards 2017</li>
      </ul>
      <strong>Selección Oficial:</strong>
      <ul>
        <li>Respawn 2017</li>
        <li>Holland Pavilion Tokyo Game Show 2015</li>
        <li>Humble Monthly #22 (2017)</li>
        <li>Humble Overwhelmingly Positive Bundle #2 (2018)</li>
      </ul>
    `,
    ja: `
      <h3>タイニー・テリーのターボ・トリップ:</h3>
      <a href="https://store.steampowered.com/app/2238040/Tiny_Terrys_Turbo_Trip/">± 95% Steamで「圧倒的に好評」</a>
      <strong>ファイナリスト:</strong>
      <ul>
        <li>ベストゲーム - Dutch Game Awards 2024</li>
        <li>ベストゲームデザイン - Dutch Game Awards 2024</li>
        <li>ベストアート - Dutch Game Awards 2024</li>
        <li>グランプリ - BIC Festival 2024</li>
        <li>審査員賞 - BIC Festival 2024</li>
      </ul>
      <strong>公式セレクション:</strong>
      <ul>
        <li>London Games Festival (2024)</li>
        <li>Guerrilla Collective (2024)</li>
        <li>Cozy Quest (2025)</li>
        <li>Humble Choice (2025)</li>
        <li>Super Rare Games - 150本目のパッケージ版 (2026)</li>
      </ul>
      <h3>Wuppo:</h3>
      <a href="https://store.steampowered.com/app/400630/Wuppo_Definitive_Edition/">± 95% Steamで「圧倒的に好評」</a>
      <strong>メディア掲載:</strong>
      <ul>
        <li><i>"Wuppo, the most overlooked hidden gem on Steam" - </i><a href="https://www.pcgamer.com/this-algorithm-picks-out-steams-best-hidden-gems/">PCGamer</a></li>
        <li><i>"The Joy of becoming a better person in Wuppo" -</i> <a href="https://www.rockpapershotgun.com/wuppo-self-improvement">RockPaperShotgun</a></li>
      </ul>
      <strong>ファイナリスト:</strong>
      <ul>
        <li>ベストゲーム - BIG Festival 2017</li>
        <li>ベストナラティブ - BIG Festival 2017</li>
        <li>グランプリ - BIC Fest 2017</li>
        <li>ベストゲームデザイン - BIC Fest 2017</li>
        <li>ベストアート - BIC Fest 2017</li>
        <li>ベストオーディオ - BIC Fest 2017</li>
        <li>ベストゲームデザイン - Dutch Game Awards 2017</li>
        <li>Gamekings賞（観客投票） - Dutch Game Awards 2017</li>
      </ul>
      <strong>公式セレクション:</strong>
      <ul>
        <li>Respawn 2017</li>
        <li>東京ゲームショウ2015 オランダパビリオン</li>
        <li>Humble Monthly #22 (2017)</li>
        <li>Humble Overwhelmingly Positive Bundle #2 (2018)</li>
      </ul>
    `,
    ko: `
      <h3>타이니 테리의 터보 여행:</h3>
      <a href="https://store.steampowered.com/app/2238040/Tiny_Terrys_Turbo_Trip/">± 95% Steam 압도적으로 긍정적</a>
      <strong>최종 후보:</strong>
      <ul>
        <li>최고의 게임 - Dutch Game Awards 2024</li>
        <li>최고의 게임 디자인 - Dutch Game Awards 2024</li>
        <li>최고의 아트 - Dutch Game Awards 2024</li>
        <li>그랑프리 - BIC Festival 2024</li>
        <li>심사위원상 - BIC Festival 2024</li>
      </ul>
      <strong>공식 선정:</strong>
      <ul>
        <li>London Games Festival (2024)</li>
        <li>Guerrilla Collective (2024)</li>
        <li>Cozy Quest (2025)</li>
        <li>Humble Choice (2025)</li>
        <li>Super Rare Games - 150번째 패키지 출시 (2026)</li>
      </ul>
      <h3>Wuppo (워포):</h3>
      <a href="https://store.steampowered.com/app/400630/Wuppo_Definitive_Edition/">± 95% Steam 압도적으로 긍정적</a>
      <strong>언론 소개:</strong>
      <ul>
        <li><i>"Wuppo, the most overlooked hidden gem on Steam" - </i><a href="https://www.pcgamer.com/this-algorithm-picks-out-steams-best-hidden-gems/">PCGamer</a></li>
        <li><i>"The Joy of becoming a better person in Wuppo" -</i> <a href="https://www.rockpapershotgun.com/wuppo-self-improvement">RockPaperShotgun</a></li>
      </ul>
      <strong>최종 후보:</strong>
      <ul>
        <li>최고의 게임 - BIG Festival 2017</li>
        <li>최고의 내러티브 - BIG Festival 2017</li>
        <li>그랑프리 - BIC Fest 2017</li>
        <li>최고의 게임 디자인 - BIC Fest 2017</li>
        <li>최고의 아트 - BIC Fest 2017</li>
        <li>최고의 오디오 - BIC Fest 2017</li>
        <li>최고의 게임 디자인 - Dutch Game Awards 2017</li>
        <li>Gamekings 상 (관객 선정) - Dutch Game Awards 2017</li>
      </ul>
      <strong>공식 선정:</strong>
      <ul>
        <li>Respawn 2017</li>
        <li>도쿄 게임쇼 2015 네덜란드관</li>
        <li>Humble Monthly #22 (2017)</li>
        <li>Humble Overwhelmingly Positive Bundle #2 (2018)</li>
      </ul>
    `,
  },

  /* ============ OTHER WORK ============ */
  other_work: {
    en: 'Other Work',
    zh: '其他工作',
    pt: 'Outros Trabalhos',
    es: 'Otros Trabajos',
    ja: 'その他の仕事',
    ko: '다른 작업',
  },
  writing_assistance: {
    en: 'Writing Assistance',
    zh: '写作协助',
    pt: 'Assistência de Escrita',
    es: 'Asistencia de Escritura',
    ja: 'ライティング協力',
    ko: '글쓰기 지원',
  },
  programming_assistance: {
    en: 'Programming Assistance',
    zh: '编程协助',
    pt: 'Assistência em Programação',
    es: 'Asistencia en Programación',
    ja: 'プログラミング協力',
    ko: '프로그래밍 지원',
  },

  /* ============ CONTACT (the email address is in index.html) ============ */
  contact_title: {
    en: 'Contact',
    zh: '联系我',
    pt: 'Contato',
    es: 'Contacto',
    ja: 'お問い合わせ',
    ko: '연락처',
  },
  contact_who: {
    en: 'Festivals, press, business:',
    zh: '游戏展、媒体、商务合作：',
    pt: 'Festivais, imprensa, negócios:',
    es: 'Festivales, prensa, negocios:',
    ja: 'イベント、メディア、ビジネスのご連絡：',
    ko: '페스티벌, 언론, 비즈니스 문의:',
  },
  contact: {   // the other languages start with an extra line: please write in English or Dutch
    en: `
      <b>Due to email volume I can't always reply, but I try to read everything eventually!</b>
      <br><br>
      I am currently not looking to hire or outsource, and I don't need marketing, porting or QA services.
      <br><br>
      <span class="contact-who">Bug reports & questions: I'm easier to reach via the</span>
      <a class="contact-link" href="https://discord.com/invite/jmR2j2d"><img src="gfx/icon_discord.png" alt="">snekflat enthusiasts Discord</a>
      <br>
      Tiny Terry's Turbo Trip (content creators): <a href="mailto:pr@superraregames.com">pr@superraregames.com</a>
    `,
    zh: `
      请用英语或荷兰语写邮件（用翻译软件也没问题！）:D
      <br><br>
      <b>邮件太多，没办法每封都回，但我会尽量慢慢看完！</b>
      <br><br>
      我目前不招人，也不找外包，不需要营销、移植或 QA 测试服务。
      <br><br>
      <span class="contact-who">Bug 反馈和问题：在这里更容易找到我</span>
      <a class="contact-link" href="https://discord.com/invite/jmR2j2d"><img src="gfx/icon_discord.png" alt="">snekflat 爱好者 Discord</a>
      <br>
      《瞎闹猎车手》（内容创作者）：<a href="mailto:pr@superraregames.com">pr@superraregames.com</a>
    `,
    pt: `
      Por favor, escreva em inglês ou holandês (pode usar tradutor!) :D
      <br><br>
      <b>Recebo muitos e-mails e nem sempre consigo responder, mas tento ler tudo, mais cedo ou mais tarde!</b>
      <br><br>
      No momento não estou contratando nem terceirizando, e não preciso de serviços de marketing, ports ou QA.
      <br><br>
      <span class="contact-who">Bugs e perguntas: é mais fácil falar comigo no</span>
      <a class="contact-link" href="https://discord.com/invite/jmR2j2d"><img src="gfx/icon_discord.png" alt="">Discord dos entusiastas do snekflat</a>
      <br>
      Tiny Terry's Turbo Trip (criadores de conteúdo): <a href="mailto:pr@superraregames.com">pr@superraregames.com</a>
    `,
    es: `
      Por favor, escribe en inglés o neerlandés (¡puedes usar un traductor!) :D
      <br><br>
      <b>Recibo muchos correos y no siempre puedo responder, ¡pero intento leerlo todo tarde o temprano!</b>
      <br><br>
      Ahora mismo no busco contratar ni externalizar, y no necesito servicios de marketing, ports ni QA.
      <br><br>
      <span class="contact-who">Bugs y preguntas: es más fácil encontrarme en el</span>
      <a class="contact-link" href="https://discord.com/invite/jmR2j2d"><img src="gfx/icon_discord.png" alt="">Discord de entusiastas de snekflat</a>
      <br>
      Tiny Terry's Turbo Trip (creadores de contenido): <a href="mailto:pr@superraregames.com">pr@superraregames.com</a>
    `,
    ja: `
      メールは英語かオランダ語でお願いします（翻訳ツールでも大丈夫！）:D
      <br><br>
      <b>メールが多くてお返事できないこともありますが、いつかは全部読むようにしています！</b>
      <br><br>
      今は採用も外注もしていません。マーケティング、移植、QA のサービスも必要ありません。
      <br><br>
      <span class="contact-who">バグ報告や質問：こちらのほうがつかまりやすいです</span>
      <a class="contact-link" href="https://discord.com/invite/jmR2j2d"><img src="gfx/icon_discord.png" alt="">snekflat ファンの Discord</a>
      <br>
      「タイニー・テリーのターボ・トリップ」（配信者・クリエイターの方）：<a href="mailto:pr@superraregames.com">pr@superraregames.com</a>
    `,
    ko: `
      메일은 영어나 네덜란드어로 써주세요 (번역기 써도 괜찮아요!) :D
      <br><br>
      <b>메일이 많아서 항상 답장을 드리지는 못하지만, 언젠가는 다 읽으려고 해요!</b>
      <br><br>
      지금은 채용이나 외주 계획이 없고, 마케팅, 포팅, QA 서비스도 필요하지 않아요.
      <br><br>
      <span class="contact-who">버그 제보 및 질문: 여기서 더 쉽게 연락할 수 있어요</span>
      <a class="contact-link" href="https://discord.com/invite/jmR2j2d"><img src="gfx/icon_discord.png" alt="">snekflat 팬 Discord</a>
      <br>
      타이니 테리의 터보 여행 (크리에이터): <a href="mailto:pr@superraregames.com">pr@superraregames.com</a>
    `,
  },
};
