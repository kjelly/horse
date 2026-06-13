// SPA PAGE NAVIGATION
    let targetPage = 'home';
    function switchPage(targetId) {
      targetPage = targetId;
      // Deactivate active links & sections
      document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('data-target') === targetId) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      document.querySelectorAll('.page-section').forEach(section => {
        if (section.id === `page-${targetId}`) {
          section.classList.add('active');
        } else {
          section.classList.remove('active');
        }
      });

      // Stop gait simulator if switching away from gait page
      if (targetId !== 'gait') {
        stopGaitSimulator();
      }
      
      // Stop rein game if switching away
      if (targetId !== 'rein') {
        stopReinGame();
      }
      
      // Stop home trainer timer if switching away
      if (targetId !== 'hometrainer') {
        pauseHtTimer();
      }
      
      // Stop or play arena path animation
      if (targetId !== 'arena') {
        if (arenaAnimationId) {
          cancelAnimationFrame(arenaAnimationId);
          arenaAnimationId = null;
        }
        const dot = document.getElementById('arena-horse-dot');
        if (dot) dot.style.display = 'none';
      } else {
        // Trigger default route
        setTimeout(() => {
          playArenaRoute('circle');
        }, 100);
      }
    }

    // Bind sidebar clicks
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        const target = link.getAttribute('data-target');
        switchPage(target);
      });
    });


    // --- SECTION 1: ANATOMY DATA & INTERACTION ---
    const anatomyData = {
      muzzle: {
        zh: "口吻 / 馬鼻",
        en: "Muzzle",
        body: "包含鼻子與嘴唇，擁有非常敏感的觸覺與嗅覺。馬匹依靠此部位來探索環境、辨識草料以及與同類進行社交接觸。在騎乘中，需注意馬嘴是否緊繃，這往往是馬匹緊張或銜鐵施壓過大的指標。",
        tip: "生理秘密：馬匹沒有呼吸用的嘴巴，牠們只能依靠鼻子呼吸，因此確保馬鼻孔清潔與暢通極為重要。"
      },
      poll: {
        zh: "項部 (項脊)",
        en: "Poll",
        body: "位於兩耳正後方的骨質隆起處。這是馬匹頭部與第一頸椎連接的核心關節。馬匹在此處的放鬆度決定了其能否以正確的「受勒（On the bit）」姿勢伸展，並且這裡是控制馬匹順從與收縮的最高點。",
        tip: "騎手心法：如果拉韁過緊導致馬匹緊張，此處會變得僵硬，馬耳也會隨之後倒。"
      },
      neck: {
        zh: "頸部",
        en: "Neck",
        body: "馬匹運動時最重要的平衡桿（方向舵）。馬兒在慢步、慢跑與跳躍時會主動伸展與點頭，藉此平衡重力分配。騎手不可強行綁死韁繩，而要允許馬頸的自然擺動。",
        tip: "訓練點：頸部肌肉的發育情況能直接反映出馬匹是否由後肢向前推動出力。"
      },
      withers: {
        zh: "鬐甲",
        en: "Withers",
        body: "頸部與背部銜接點的骨性脊起，由前幾節胸椎的棘突構成。它是馬匹身體最高、最穩固的骨骼突出點，用於測量馬匹高度的基準點（以「手寬 / Hands」為單位，1手寬=4英寸）。也是馬鞍前半部定位與卡扣的結構支撐。",
        tip: "安全要點：馬鞍的前拱（Pommel）下方必須與鬐甲留有兩至三指的空隙，絕對不能直接壓在鬐甲上，否則會導致劇烈疼痛與反抗。"
      },
      back: {
        zh: "背部",
        en: "Back",
        body: "承載騎手體重的主要區域。馬匹的背部必須是靈活、有彈性且強壯的。騎乘時，騎手需要通過背部的核心力量來與馬匹背部的起伏節奏「同步共振」。",
        tip: "生理特點：健康的背部會微微拱起或持平；如果馬匹長期空背、抬頭騎乘，會造成凹背（Swayback）病變。"
      },
      croup: {
        zh: "尻部 / 臀部",
        en: "Croup",
        body: "馬匹後軀（Hindquarters）的頂部。馬匹前進、跳躍、收縮的動力都源自於後軀。後軀就像是馬兒的引擎，將推動力通過骨盆和背部傳遞到前軀。",
        tip: "運動力學：後軀的傾斜角度和長度直接影響馬匹爆發力與彈跳力的特質。"
      },
      hock: {
        zh: "飛節",
        en: "Hock",
        body: "馬匹後肢的大型骨關節，相當於人類的足踝。這是承受運動衝擊力、折疊收縮後肢發力最密集的關節。飛節的深屈與彈性是高級 dressage（盛裝舞步）和障礙賽跳躍的成敗關鍵。",
        tip: "獸醫提醒：飛節是容易產生關節炎或骨刺的高危區域，日常熱身與放鬆極其重要。"
      },
      "hoof-back": {
        zh: "馬蹄 (後蹄)",
        en: "Hind Hoof",
        body: "馬蹄是馬的腳骨外層覆蓋的厚重角質層。俗話說「無蹄無馬（No foot, no horse）」。後蹄的形狀通常比前蹄更為尖銳（呈橢圓形），主要負責推動與扒地前進。",
        tip: "護理常識：馬蹄每天都會以約 1 公分的速度生長，需要每 4-6 週進行一次修蹄與重釘蹄鐵。"
      },
      "hoof-front": {
        zh: "馬蹄 (前蹄)",
        en: "Fore Hoof",
        body: "前蹄的形狀比後蹄更為圓潤，主要負責承受與吸收馬體落地時高達數百公斤的衝擊力。前腳的健康直接影響馬匹的步態是否有跛行風險。",
        tip: "日常維護：騎乘前後必須使用蹄叉（Hoof pick）清理蹄底泥沙、石子，避免蹄叉腐爛（Thrush）。"
      },
      fetlock: {
        zh: "球節",
        en: "Fetlock",
        body: "位於蹄冠上方、掌骨與趾骨連接處的鉸鏈關節。馬匹奔跑落地時，球節會極度下壓至幾乎貼近地面，起到了無與倫比的避震效果。但也因為高負荷而容易產生肌腱扭傷。",
        tip: "護理要點：在障礙跳躍或野外騎乘時，騎手會為馬匹配戴保護護腿（Boots）或綁腿，來防範球節摩擦與打擊受傷。"
      },
      shoulder: {
        zh: "肩部 (肩胛骨)",
        en: "Shoulder",
        body: "肩胛骨的斜度決定了馬匹前肢伸展的步幅與輕盈度。肩膀傾斜度好的馬匹，步伐會更為平穩、避震效果更佳，騎乘感也更舒服舒適。",
        tip: "鞍具協調：馬鞍的前鞍翼不能卡死肩胛骨的後擺軌跡，否則會阻礙馬匹的步伐伸展。"
      },
      chest: {
        zh: "胸部",
        en: "Chest",
        body: "由胸骨和寬闊的肋骨包覆，內部有著巨大的心臟和肺部。寬闊深邃的胸腔代表馬匹擁有絕佳的肺活量與耐力，這是優秀運動馬的物理基礎。",
        tip: "安全防護：胸前常會配戴胸帶（Breastplate），防止馬鞍在激烈上坡或跳躍時向後滑落。"
      }
    };

    // Anatomy Hotspot Click Handler
    document.querySelectorAll('.hotspot').forEach(spot => {
      spot.addEventListener('click', () => {
        // Toggle Active Class
        document.querySelectorAll('.hotspot').forEach(s => s.classList.remove('active'));
        spot.classList.add('active');

        // Update Info
        const id = spot.getAttribute('data-id');
        const data = anatomyData[id];
        
        const zhEl = document.getElementById('anat-zh');
        const enEl = document.getElementById('anat-en');
        const bodyEl = document.getElementById('anat-body');
        const tipEl = document.getElementById('anat-tip');

        // Text transition effect
        zhEl.style.opacity = 0;
        bodyEl.style.opacity = 0;
        
        setTimeout(() => {
          zhEl.innerText = data.zh;
          enEl.innerText = data.en;
          bodyEl.innerText = data.body;
          tipEl.innerText = data.tip;
          
          zhEl.style.opacity = 1;
          bodyEl.style.opacity = 1;
        }, 150);
      });
    });


    // --- SECTION 2: TACK & GEAR GUIDE DATA ---
    const tackData = {
      saddle: {
        title: "馬鞍 (Saddle)",
        desc: "馬鞍是騎手和馬匹之間最關鍵的連結橋樑。其核心功能是將騎手的體重均勻地分散在馬背的脊椎兩側肌肉上，防止集中施壓於特定脊椎骨上而導致馬匹受傷，同時為騎手提供深邃穩定的坐姿。",
        safety: "安全要點：在每次上馬前，必須檢查鞍褥是否平整、鞍骨是否完好無裂痕，並確認肚帶（Girth）已經拉緊至適當的位置（能塞入一至兩指）。"
      },
      bridle: {
        title: "韁繩與頭籠 (Bridle & Reins)",
        desc: "韁繩套件主要套在馬匹頭部。包括額帶、鼻帶、頰帶、咽喉帶與韁繩。它是騎手手部扶助信號的載體，通過牽引傳遞方向控制和減速指令。韁繩的拉力是溫和的引導，而不是強力的拉扯拔河。",
        safety: "安全要點：檢查皮質韁繩是否有老化裂紋（尤其是靠近銜鐵的卡扣處），這在拉扯時有斷裂的致命危險。喉帶與馬頰之間需保留一拳寬度以防壓迫氣管。"
      },
      bit: {
        title: "水勒銜 (Bit)",
        desc: "水勒銜是放置在馬口中「無牙區（Bar）」的金屬或橡膠橫桿，直接作用於馬舌、馬唇與馬顎的極度敏感神經。它是馬術中最細微、最精密的溝通界面，要求騎手必須擁有非常穩定、不隨身體顛簸而拉扯的「柔軟雙手」。",
        safety: "安全要點：水勒銜尺寸必須完美契合馬嘴寬度。兩側嘴角應自然折起兩道「微笑褶皺」；如果勒得太緊會導致嘴角破皮流血，太鬆則會被馬舌越過而失去控制力。"
      },
      stirrups: {
        title: "馬鐙與鐙帶 (Stirrups & Leathers)",
        desc: "馬鐙懸掛在馬鞍兩側的鐙帶上，供騎手踩踏。其功能是輔助騎手上馬、在騎乘中承載部分腳部重量、以及在快步和障礙跳躍中提供站立起乘的槓桿支撐。踩踏時只需將腳掌最寬處（腳趾關節處）放在鐙板上，腳跟自然下壓。",
        safety: "安全要點：鐙帶的卡扣架（Stirrup bar）必須保持向外敞開的釋放狀態。萬一騎手落馬跌倒，鐙帶能自動從馬鞍上脫落，防止腳被套在鐙裡被馬匹拖行。"
      },
      pad: {
        title: "鞍墊與汗墊 (Saddle Pad / Numnah)",
        desc: "墊於馬鞍下方，直接與馬背皮膚接觸。核心功能是吸收馬匹運動中產生的大量汗水、防阻皮質馬鞍硬角磨傷馬背、以及輔助吸收衝擊力。現代有些鞍墊還加入了凝膠或記憶棉防震材料。",
        safety: "安全要點：放置汗墊時，必須將汗墊前端中心點向上提起拉入鞍拱內空腔（Make a tent），絕對不能讓汗墊緊貼著壓死在鬐甲上，否則會把皮膚磨破。"
      },
      girth: {
        title: "肚帶 (Girth)",
        desc: "肚帶是一條寬闊、有強度的帶子，穿過馬匹胸腹部下方，連接馬鞍左右兩側的肚帶帶扣。它的唯一職責是牢固地將馬鞍鎖定在馬背上，防止鞍子左右滑移或前後滑動。",
        safety: "安全要點：肚帶拉得過鬆會導致馬鞍在騎手一踩上馬時翻轉落馬；拉得太緊（如死勒）會導致馬匹肋骨受壓窒息、甚至產生「肚帶恐懼症」而尥蹶子反抗。一般上馬前需分兩至三次逐步拉緊。"
      }
    };

    // Tack Item Click Handler
    document.querySelectorAll('.tack-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.tack-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        const key = item.getAttribute('data-tack');
        const data = tackData[key];

        const titleEl = document.getElementById('tack-title');
        const descEl = document.getElementById('tack-desc');
        const safetyEl = document.getElementById('tack-safety');

        titleEl.style.opacity = 0;
        descEl.style.opacity = 0;

        setTimeout(() => {
          titleEl.innerText = data.title;
          descEl.innerText = data.desc;
          safetyEl.innerText = data.safety;

          titleEl.style.opacity = 1;
          descEl.style.opacity = 1;
        }, 150);
      });
    });


    // --- SECTION 3: GAIT SIMULATOR (AUDIO & GRAPHICS ANIMATION) ---
    // Web Audio Synthesizer variables
    let audioCtx = null;
    let isPlaying = false;
    let currentGait = 'walk';
    let bpm = 80;
    let phase = 0; 
    let lastTime = 0;
    let audioEnabled = true;
    let animFrameId = null;

    // Gait Data
    const gaits = {
      walk: { 
        bpm: 80, 
        beats: 4, 
        label: "慢步 (Walk)", 
        desc: "四拍子步法，左右後前輪流落地，無騰空期。聽起來是均勻的四拍節奏 (1-2-3-4)。",
        tip: "慢步時，騎手身體應隨馬匹頸部與身體的左右微幅擺動而放鬆，臀部坐在馬鞍中央，雙手維持溫和而穩定的韁繩聯繫。",
        soundPattern: [
          { beat: 1, leg: 'lh', phase: 0.0, pitch: 80, vol: 0.4 },
          { beat: 2, leg: 'lf', phase: 0.25, pitch: 105, vol: 0.35 },
          { beat: 3, leg: 'rh', phase: 0.5, pitch: 80, vol: 0.4 },
          { beat: 4, leg: 'rf', phase: 0.75, pitch: 105, vol: 0.35 }
        ] 
      },
      trot: { 
        bpm: 140, 
        beats: 2, 
        label: "快步 (Trot)", 
        desc: "雙拍子對角肢對稱步法，對角肢同時落地（如左後+右前，隨後是騰空期，再右後+左前）。節奏為 crisp 的 (1-2, 1-2)。",
        tip: "快步有明顯的上下顛簸。騎手可選擇「壓輕快步」（Sitting trot，收緊核心隨之起伏）或「起立快步」（Rising trot，配合一拍站起、一拍坐下，減輕背部負擔）。",
        soundPattern: [
          { beat: 1, leg: ['lh', 'rf'], phase: 0.0, pitch: 85, vol: 0.5 },
          { beat: 2, leg: ['rh', 'lf'], phase: 0.5, pitch: 85, vol: 0.5 }
        ] 
      },
      canter: { 
        bpm: 180, 
        beats: 3, 
        label: "慢跑 (Canter)", 
        desc: "三拍子不對稱步法，有一隻「引導肢」。順序如：外側後肢 -> 對角肢 -> 內側前肢（引導），隨後是騰空期。聽起來是像華爾滋的 (1-2-3, 1-2-3)。",
        tip: "慢跑是一種極具韻律感的波浪搖椅運動。騎手的骨盆需要做前後圓周式的推動揉鞍，身體稍稍後仰，腰部柔軟地吸收大幅度的起伏。",
        soundPattern: [
          { beat: 1, leg: 'lh', phase: 0.0, pitch: 75, vol: 0.45 },
          { beat: 2, leg: ['rh', 'lf'], phase: 0.3, pitch: 90, vol: 0.5 },
          { beat: 3, leg: 'rf', phase: 0.6, pitch: 110, vol: 0.45 }
        ] 
      },
      gallop: { 
        bpm: 220, 
        beats: 4, 
        label: "襲步 / 奔跑 (Gallop)", 
        desc: "快速四拍子步法，後肢至前肢依次落地（後肢1 -> 後肢2 -> 前肢1 -> 前肢2），之後是長時間的騰空期。速度極快，狂暴而帶有強烈彈性。",
        tip: "在襲步奔跑中，騎手採用「半起乘姿勢 / 雙點姿勢（Two-point position）」，臀部離開馬鞍，上身前傾，重心壓在雙鐙上，讓馬匹背部完全自由伸展。",
        soundPattern: [
          { beat: 1, leg: 'lh', phase: 0.0, pitch: 75, vol: 0.45 },
          { beat: 2, leg: 'rh', phase: 0.15, pitch: 80, vol: 0.45 },
          { beat: 3, leg: 'lf', phase: 0.3, pitch: 95, vol: 0.45 },
          { beat: 4, leg: 'rf', phase: 0.45, pitch: 105, vol: 0.45 }
        ] 
      }
    };

    // Tracking beat execution
    let beatState = [];
    resetBeatState();

    function resetBeatState() {
      beatState = gaits[currentGait].soundPattern.map(b => ({ ...b, fired: false }));
    }

    // Audio Output Function
    function playHoofSound(time, pitch, duration, volume) {
      if (!audioCtx) return;

      // Synth: Low thump
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, time);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, time + duration);
      
      gainNode.gain.setValueAtTime(volume, time);
      gainNode.gain.exponentialRampToValueAtTime(0.001, time + duration);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.start(time);
      osc.stop(time + duration);

      // Synth: High crisp click (horseshoe impact)
      const clickOsc = audioCtx.createOscillator();
      const clickGain = audioCtx.createGain();
      clickOsc.type = 'sine';
      clickOsc.frequency.setValueAtTime(750, time);
      clickGain.gain.setValueAtTime(volume * 0.22, time);
      clickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.02);
      
      clickOsc.connect(clickGain);
      clickGain.connect(audioCtx.destination);
      clickOsc.start(time);
      clickOsc.stop(time + 0.02);
    }

    function playBeatSound(beat) {
      if (!audioCtx) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch(e) {
          console.warn("Audio Context not supported");
          return;
        }
      }
      
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const time = audioCtx.currentTime;
      const pitch = beat.pitch;
      const vol = beat.vol;

      if (Array.isArray(beat.leg)) {
        // Two legs hitting ground: thicker sound
        playHoofSound(time, pitch - 5, 0.085, vol * 0.85);
        playHoofSound(time + 0.004, pitch + 5, 0.075, vol * 0.85);
      } else {
        playHoofSound(time, pitch, 0.075, vol);
      }
    }

    // Interactive controls logic
    const playBtn = document.getElementById('sim-play-btn');
    const playIcon = document.getElementById('play-svg');
    const playStateText = document.getElementById('play-state-text');
    const playSubText = document.getElementById('play-sub-text');
    const audioToggleBtn = document.getElementById('audio-toggle-btn');
    const audioIcon = document.getElementById('audio-icon');
    const audioStateText = document.getElementById('audio-state-text');
    const bpmSlider = document.getElementById('bpm-slider');
    const bpmDisplay = document.getElementById('bpm-display');

    // Gait tabs selection
    document.querySelectorAll('.gait-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.gait-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const key = tab.getAttribute('data-gait');
        currentGait = key;

        // Set default BPM
        bpm = gaits[key].bpm;
        bpmSlider.value = bpm;
        bpmDisplay.innerText = `${bpm} BPM`;

        // Update Text
        document.getElementById('gait-name').innerText = gaits[key].label;
        document.getElementById('gait-desc').innerText = gaits[key].desc;
        document.getElementById('gait-tip-text').innerText = gaits[key].tip;

        // Reset beat circles
        renderBeatCircles(gaits[key].beats);
        
        // Reset states
        phase = 0;
        resetBeatState();
      });
    });

    function renderBeatCircles(numBeats) {
      const container = document.getElementById('rhythm-indicator-container');
      container.innerHTML = '';
      for (let i = 1; i <= numBeats; i++) {
        const circle = document.createElement('div');
        circle.className = 'beat-circle' + (i === 1 && isPlaying ? ' active' : '');
        circle.setAttribute('data-beat', i);
        circle.innerText = i;
        container.appendChild(circle);
      }
    }

    function highlightBeatIndicator(beatNum) {
      // beatNum can be 1, 2, 3, 4
      const beats = Array.isArray(beatNum) ? beatNum : [beatNum];
      document.querySelectorAll('.beat-circle').forEach(circle => {
        const idx = parseInt(circle.getAttribute('data-beat'));
        if (beats.includes(idx)) {
          circle.classList.add('active');
          setTimeout(() => {
            circle.classList.remove('active');
          }, 150);
        } else {
          circle.classList.remove('active');
        }
      });
    }

    // Play/Pause simulation toggle
    playBtn.addEventListener('click', () => {
      if (isPlaying) {
        stopGaitSimulator();
      } else {
        startGaitSimulator();
      }
    });

    function startGaitSimulator() {
      // Audio context lazy init
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      isPlaying = true;
      lastTime = performance.now();
      resetBeatState();
      
      // Update UI button state
      playIcon.innerHTML = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
      playStateText.innerText = "暫停模擬";
      playSubText.innerText = "馬匹正在慢跑中...";

      // Start loop
      animFrameId = requestAnimationFrame(updateAnimation);
    }

    function stopGaitSimulator() {
      isPlaying = false;
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
      }
      
      // Reset legs rotation to zero
      setLegRotation('lh', 0);
      setLegRotation('lf', 0);
      setLegRotation('rh', 0);
      setLegRotation('rf', 0);
      const horseCore = document.getElementById('horse-core');
      if (horseCore) horseCore.style.transform = 'translateY(0px) rotate(0deg)';

      // Update UI
      playIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
      playStateText.innerText = "播放模擬";
      playSubText.innerText = "點擊按鈕開啟馬匹運動";
      
      document.querySelectorAll('.beat-circle').forEach(c => c.classList.remove('active'));
    }

    // Audio Toggle
    audioToggleBtn.addEventListener('click', () => {
      audioEnabled = !audioEnabled;
      if (audioEnabled) {
        audioToggleBtn.classList.remove('muted');
        audioStateText.innerText = "聲音開啟";
        audioIcon.innerHTML = `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>`;
      } else {
        audioToggleBtn.classList.add('muted');
        audioStateText.innerText = "靜音模式";
        audioIcon.innerHTML = `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>`;
      }
    });

    // BPM Slider
    bpmSlider.addEventListener('input', (e) => {
      bpm = parseInt(e.target.value);
      bpmDisplay.innerText = `${bpm} BPM`;
    });

    // Animation Loop
    function updateAnimation(timestamp) {
      if (!lastTime) lastTime = timestamp;
      let dt = timestamp - lastTime;
      lastTime = timestamp;

      if (isPlaying) {
        let cycleDuration = gaits[currentGait].beats * (60 / bpm); // cycle duration in seconds
        let dPhase = dt / (cycleDuration * 1000);
        let oldPhase = phase;
        let newPhase = oldPhase + dPhase;

        // Handle audio events & wrap around
        if (newPhase >= 1.0) {
          beatState.forEach((beat) => {
            if (!beat.fired) {
              if (audioEnabled) playBeatSound(beat);
              highlightBeatIndicator(beat.beat);
              beat.fired = true;
            }
          });
          newPhase = newPhase % 1.0;
          beatState.forEach(b => b.fired = false);
        }

        beatState.forEach((beat) => {
          if (!beat.fired && newPhase >= beat.phase) {
            if (audioEnabled) playBeatSound(beat);
            highlightBeatIndicator(beat.beat);
            beat.fired = true;
          }
        });

        phase = newPhase;
      }

      // Physics animation of horse legs/body
      let legAngle = 0;
      let bodyY = 0;
      let bodyRot = 0;
      const p = phase;

      if (currentGait === 'walk') {
        const maxLeg = 18;
        // 4 beats phase offsets: LH=0, LF=0.25, RH=0.5, RF=0.75
        const aLH = Math.sin(2 * Math.PI * p) * maxLeg;
        const aLF = Math.sin(2 * Math.PI * (p - 0.25)) * maxLeg;
        const aRH = Math.sin(2 * Math.PI * (p - 0.5)) * maxLeg;
        const aRF = Math.sin(2 * Math.PI * (p - 0.75)) * maxLeg;

        setLegRotation('lh', aLH);
        setLegRotation('lf', aLF);
        setLegRotation('rh', aRH);
        setLegRotation('rf', aRF);

        // minor body wave
        bodyY = Math.abs(Math.sin(4 * Math.PI * p)) * -1.5;
        bodyRot = Math.sin(2 * Math.PI * p) * 0.8;
      } 
      else if (currentGait === 'trot') {
        const maxLeg = 28;
        // 2 beats: LH+RF together, RH+LF together
        const aLH = Math.sin(2 * Math.PI * p) * maxLeg;
        const aRF = aLH;
        const aRH = Math.sin(2 * Math.PI * (p - 0.5)) * maxLeg;
        const aLF = aRH;

        setLegRotation('lh', aLH);
        setLegRotation('rf', aRF);
        setLegRotation('rh', aRH);
        setLegRotation('lf', aLF);

        // big bounce
        bodyY = Math.abs(Math.sin(2 * Math.PI * 2 * p)) * -4.5;
        bodyRot = Math.sin(2 * Math.PI * p) * 1.5;
      } 
      else if (currentGait === 'canter') {
        const maxLeg = 32;
        // Asymmetric 3 beats: LH -> RH+LF -> RF -> Suspension
        const aLH = Math.sin(2 * Math.PI * p) * maxLeg;
        const aRH = Math.sin(2 * Math.PI * (p - 0.3)) * maxLeg;
        const aLF = Math.sin(2 * Math.PI * (p - 0.3)) * (maxLeg * 0.8);
        const aRF = Math.sin(2 * Math.PI * (p - 0.6)) * maxLeg;

        setLegRotation('lh', aLH);
        setLegRotation('rh', aRH);
        setLegRotation('lf', aLF);
        setLegRotation('rf', aRF);

        // rocking horse motion
        bodyY = Math.sin(2 * Math.PI * p) * 3 - 1;
        bodyRot = Math.sin(2 * Math.PI * (p - 0.1)) * -5;
      } 
      else if (currentGait === 'gallop') {
        const maxLeg = 38;
        // Asymmetric 4 beats: LH -> RH -> LF -> RF -> Suspension
        const aLH = Math.sin(2 * Math.PI * p) * maxLeg;
        const aRH = Math.sin(2 * Math.PI * (p - 0.15)) * maxLeg;
        const aLF = Math.sin(2 * Math.PI * (p - 0.3)) * maxLeg;
        const aRF = Math.sin(2 * Math.PI * (p - 0.45)) * maxLeg;

        setLegRotation('lh', aLH);
        setLegRotation('rh', aRH);
        setLegRotation('lf', aLF);
        setLegRotation('rf', aRF);

        // extreme rock
        bodyY = Math.sin(2 * Math.PI * p) * 4.5 - 2;
        bodyRot = Math.sin(2 * Math.PI * (p - 0.1)) * -8;
      }

      // Apply body transforms
      const horseCore = document.getElementById('horse-core');
      if (horseCore) {
        horseCore.style.transform = `translateY(${bodyY}px) rotate(${bodyRot}deg)`;
      }

      animFrameId = requestAnimationFrame(updateAnimation);
    }

    function setLegRotation(legId, angle) {
      const leg = document.getElementById(`leg-${legId}-group`);
      if (leg) {
        leg.style.transform = `rotate(${angle}deg)`;
      }
    }


    // --- SECTION 4: RIDING POSITION & POSTURE WIDGET ---
    const postureBtnCorrect = document.getElementById('posture-btn-correct');
    const postureBtnWrong = document.getElementById('posture-btn-wrong');
    const postureDescTitle = document.getElementById('posture-desc-title');
    const postureDescBox = document.getElementById('posture-desc-box');

    // Posture graphics elements
    const riderHead = document.getElementById('rider-head');
    const riderSpine = document.getElementById('rider-spine');
    const riderArm = document.getElementById('rider-arm');
    const riderThigh = document.getElementById('rider-thigh');
    const riderCalf = document.getElementById('rider-calf');
    const riderFoot = document.getElementById('rider-foot');
    const postureLine = document.getElementById('posture-line');
    
    // Indicator dots
    const dotEar = document.getElementById('dot-ear');
    const dotShoulder = document.getElementById('dot-shoulder');
    const dotHip = document.getElementById('dot-hip');
    const dotHeel = document.getElementById('dot-heel');

    postureBtnCorrect.addEventListener('click', () => {
      postureBtnCorrect.classList.add('active-correct');
      postureBtnWrong.classList.remove('active-wrong');
      
      // Move stick figure to correct alignment
      riderHead.setAttribute('cx', '106');
      dotEar.setAttribute('cx', '106');
      
      riderSpine.setAttribute('x1', '106');
      riderSpine.setAttribute('x2', '106');
      dotShoulder.setAttribute('cx', '106');
      dotHip.setAttribute('cx', '106');
      
      riderArm.setAttribute('points', '106,48 118,72 128,70');
      
      riderThigh.setAttribute('x1', '106');
      riderThigh.setAttribute('x2', '118');
      
      riderCalf.setAttribute('x1', '118');
      riderCalf.setAttribute('x2', '106');
      dotHeel.setAttribute('cx', '106');
      
      riderFoot.setAttribute('x1', '106');
      riderFoot.setAttribute('x2', '114');

      // Show alignment line
      postureLine.style.display = 'block';
      postureLine.setAttribute('stroke', '#10b981');
      
      // Update dots colors
      [dotEar, dotShoulder, dotHip, dotHeel].forEach(dot => dot.setAttribute('fill', '#10b981'));

      // Update desc
      document.getElementById('posture-status-title').innerText = "正確的重力對齊線";
      document.getElementById('posture-status-title').style.color = "var(--accent-emerald)";
      document.getElementById('posture-status-desc').innerText = "在馬術騎乘中，最核心的姿勢指標是「耳-肩-臀-足跟」垂直對齊線。這代表騎手的重心與馬鞍的承載重心完全重疊。此姿勢能提供最天然的平衡，讓騎手無需緊繃肌肉去緊抓鞍具，從而能最敏感地感受馬匹的背部運動，並做出細微的扶助控制。";
    });

    postureBtnWrong.addEventListener('click', () => {
      postureBtnWrong.classList.add('active-wrong');
      postureBtnCorrect.classList.remove('active-correct');

      // Move stick figure to "Chair seat" (commonly faulted posture)
      riderHead.setAttribute('cx', '98'); // leaning slightly back
      dotEar.setAttribute('cx', '98');
      
      riderSpine.setAttribute('x1', '98');
      riderSpine.setAttribute('x2', '100'); // hip forward
      dotShoulder.setAttribute('cx', '98');
      dotHip.setAttribute('cx', '100');
      
      riderArm.setAttribute('points', '98,48 114,75 125,72');
      
      riderThigh.setAttribute('x1', '100');
      riderThigh.setAttribute('x2', '122'); // knee pushed forward
      
      riderCalf.setAttribute('x1', '122');
      riderCalf.setAttribute('x2', '120'); // foot pushed forward
      dotHeel.setAttribute('cx', '120');
      
      riderFoot.setAttribute('x1', '120');
      riderFoot.setAttribute('x2', '128');

      // Change line to red and show misaligned line
      postureLine.style.display = 'block';
      postureLine.setAttribute('stroke', '#ef4444');
      
      // Update dots colors
      [dotEar, dotShoulder, dotHip, dotHeel].forEach(dot => dot.setAttribute('fill', '#ef4444'));

      // Update desc
      document.getElementById('posture-status-title').innerText = "常見錯誤：椅式坐姿 (Chair Seat)";
      document.getElementById('posture-status-title').style.color = "var(--accent-red)";
      document.getElementById('posture-status-desc').innerText = "椅式坐姿是初學者最常犯的姿勢錯誤。此時腳蹬過於靠前，身體像坐在沙發上一樣往後傾斜，使「耳-肩-臀-足跟」垂直線折斷。這會迫使騎手緊拉韁繩來防範後仰，導致重心過重壓迫馬匹後背阻礙前進，極易在顛簸中被拋離鞍座。";
    });

    // Natural Aids Data
    const aidsData = {
      seat: {
        title: "壓重與重心 (Seat / Weight)",
        desc: "重心是騎手坐在馬背上的重量分配。當您收縮腰腹核心、挺拔骨盆，您的重心會加深沉入馬鞍，傳遞「減速、收縮或停止」的信號；當您微微放鬆跟隨，重量順應馬匹節奏流動，則可暗示前進。它是最隱形但也最強大的高級馬術技術，避免了過度拉扯韁繩產生的反作用力。"
      },
      legs: {
        title: "腿部擠壓 (Legs)",
        desc: "大腿、膝蓋與小腿內側貼靠馬腹。小腿施予馬腹的瞬間夾壓是前進扶助（Impulsion）的核心訊號，催促馬匹向前伸展或提高節奏。不對稱的單側腿部施壓，則用來指令馬匹轉彎、側橫步（Sidepass）或橫向移動後軀。"
      },
      hands: {
        title: "韁繩引導 (Hands)",
        desc: "騎手的手指、手腕和手臂與馬口銜鐵之間，通過韁繩維持著一種微弱的彈性張力（就像手拉著幼兒散步的牽拉張力）。手部扶助不應用來「硬拉」馬停步，而是用來引導方向、調整馬頸的彎曲弧度、以及「收容」後軀產生的前衝能量。"
      },
      voice: {
        title: "聲音信號 (Voice)",
        desc: "在馬匹調教與初級騎乘中極為實用。高頻短促的聲響如「嘖嘖（Cluck）」催促前進；低沉拉長的聲音如「噯——（Whoa）」安撫馬匹減速。馬匹對聲音的語調頻率极其敏感，是建立人馬信賴與默契的溫和媒介。"
      }
    };

    // Natural Aids Click Handler
    document.querySelectorAll('.aid-item').forEach(item => {
      item.addEventListener('click', () => {
        document.querySelectorAll('.aid-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        const key = item.getAttribute('data-aid');
        const data = aidsData[key];

        const titleEl = document.getElementById('aid-title-full');
        const textEl = document.getElementById('aid-text-full');

        titleEl.style.opacity = 0;
        textEl.style.opacity = 0;

        setTimeout(() => {
          titleEl.innerText = data.title;
          textEl.innerText = data.desc;
          titleEl.style.opacity = 1;
          textEl.style.opacity = 1;
        }, 150);
      });
    });


    // --- SECTION 5: INTERACTIVE QUIZ SYSTEM ---
    const quizQuestions = [
      {
        question: "馬匹在「快步 (Trot)」時，是一種幾拍子的步法？",
        options: [
          "單拍子，四足獨立依次落地",
          "雙拍子，對角肢成對同時落地",
          "三拍子，伴隨長騰空期",
          "四拍子，左右前後來回擺動"
        ],
        answer: 1, // index of option
        explanation: "快步（Trot）是馬匹對角肢同時落地的雙拍子對稱步法（例如左後腿與右前腿同時落地，隨後是一小段懸空期，再由右後腿與左前腿同時落地）。"
      },
      {
        question: "測量馬匹高度的標準單位是「手寬 (Hand)」，一手寬相當於多少英寸？",
        options: [
          "3英寸 (7.62 cm)",
          "4英寸 (10.16 cm)",
          "5英寸 (12.70 cm)",
          "6英寸 (15.24 cm)"
        ],
        answer: 1,
        explanation: "馬術歷史中以「手寬（Hand）」作為測量馬匹高度的單位，1 hand 定義為 4 英寸（10.16 cm）。測量點在馬匹鬐甲（Withers）的最高點。"
      },
      {
        question: "當騎手想要讓馬匹前進或加速，最主要的「自然扶助 (Natural Aid)」是什麼？",
        options: [
          "拉扯韁繩",
          "小腿擠壓馬腹",
          "馬鞭拍打",
          "身軀前傾重心前移"
        ],
        answer: 1,
        explanation: "腿部是主要的推動扶助（Driving Aid）。騎手通過小腿內側擠壓馬腹，催促馬匹前進；韁繩是限制扶助，馬鞭是人工輔助，重心前傾則會破壞馬匹的平衡。"
      },
      {
        question: "在騎乘姿勢中，正確的重力線應該連接騎手的哪些部位？",
        options: [
          "耳-肩-臀-足跟",
          "鼻-胸-膝-足尖",
          "眼-肘-膝-足底",
          "耳-脊椎-鞍座-馬蹄"
        ],
        answer: 0,
        explanation: "這是一條著名的「耳-肩-臀-足跟」對齊線。這確保騎手的重心與馬匹重心完美疊加，提供最穩固的被動平衡，防止肌肉僵硬拉扯。"
      },
      {
        question: "馬匹感到緊張、戒備或關注前方事物時，牠的耳朵通常會呈現什麼狀態？",
        options: [
          "兩耳平平朝向兩側下垂",
          "兩耳緊緊向後倒貼在頭頸部",
          "兩耳向前高高豎立並轉動",
          "兩耳一前一後自由晃動"
        ],
        answer: 2,
        explanation: "耳朵朝前豎立代表馬匹注意力集中在前方或心存警戒；緊緊向後倒貼頭頸部代表憤怒、警告或有攻擊意圖；下垂兩側代表放鬆疲倦或身體不適。"
      }
    ];

    let currentQIndex = 0;
    let score = 0;

    const quizIntro = document.getElementById('quiz-state-intro');
    const quizPlay = document.getElementById('quiz-state-play');
    const quizResult = document.getElementById('quiz-state-result');
    const startQuizBtn = document.getElementById('start-quiz-btn');
    const quizRestartBtn = document.getElementById('quiz-restart-btn');
    const quizNextBtn = document.getElementById('quiz-next-btn');

    startQuizBtn.addEventListener('click', startQuiz);
    quizRestartBtn.addEventListener('click', startQuiz);
    quizNextBtn.addEventListener('click', nextQuestion);

    function startQuiz() {
      currentQIndex = 0;
      score = 0;
      
      quizIntro.style.display = 'none';
      quizResult.style.display = 'none';
      quizPlay.style.display = 'flex';
      
      showQuestion();
    }

    function showQuestion() {
      // Reset widgets
      quizNextBtn.style.display = 'none';
      document.getElementById('quiz-explanation-box').style.display = 'none';
      
      // Load current Q
      const q = quizQuestions[currentQIndex];
      document.getElementById('quiz-qn-number').innerText = `問題 ${currentQIndex + 1} / ${quizQuestions.length}`;
      document.getElementById('quiz-score-accum').innerText = `當前分數: ${score}分`;
      document.getElementById('quiz-question-text').innerText = q.question;

      // Render Options
      const container = document.getElementById('quiz-options-container');
      container.innerHTML = '';

      q.options.forEach((opt, idx) => {
        const button = document.createElement('button');
        button.className = 'quiz-option';
        button.innerHTML = `
          <span>${opt}</span>
          <span class="option-status-icon"></span>
        `;
        button.addEventListener('click', () => selectOption(idx, button));
        container.appendChild(button);
      });

      // Update progress bar
      const progressPercent = (currentQIndex / quizQuestions.length) * 100;
      document.getElementById('quiz-progress').style.width = `${progressPercent}%`;
    }

    function selectOption(selectedIdx, selectedButton) {
      const q = quizQuestions[currentQIndex];
      const allButtons = document.querySelectorAll('.quiz-option');

      // Disable all buttons to prevent double-click
      allButtons.forEach(btn => btn.classList.add('disabled'));

      // Check correctness
      const isCorrect = selectedIdx === q.answer;
      
      if (isCorrect) {
        selectedButton.classList.add('correct');
        selectedButton.querySelector('.option-status-icon').innerHTML = `
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none"><polyline points="20 6 9 17 4 12"/></svg>
        `;
        score += 20;
        document.getElementById('quiz-score-accum').innerText = `當前分數: ${score}分`;
        playQuizAudio(true);
      } else {
        selectedButton.classList.add('incorrect');
        selectedButton.querySelector('.option-status-icon').innerHTML = `
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        `;
        // Highlight correct option
        allButtons[q.answer].classList.add('correct');
        allButtons[q.answer].querySelector('.option-status-icon').innerHTML = `
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none"><polyline points="20 6 9 17 4 12"/></svg>
        `;
        playQuizAudio(false);
      }

      // Show explanation card
      const expBox = document.getElementById('quiz-explanation-box');
      document.getElementById('quiz-explanation-text').innerText = q.explanation;
      expBox.style.display = 'block';

      // Show Next button
      quizNextBtn.style.display = 'inline-flex';
    }

    function nextQuestion() {
      currentQIndex++;
      if (currentQIndex < quizQuestions.length) {
        showQuestion();
      } else {
        showQuizResults();
      }
    }

    function showQuizResults() {
      quizPlay.style.display = 'none';
      quizResult.style.display = 'flex';

      // Update progress bar to 100%
      document.getElementById('quiz-progress').style.width = '100%';

      // Update certificate details
      const scoreEl = document.getElementById('cert-final-score');
      const evalEl = document.getElementById('cert-evaluation');
      scoreEl.innerText = `${score} 分`;

      // Set custom certificate ID based on current date
      const today = new Date();
      const dateString = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + String(today.getDate()).padStart(2, '0');
      document.getElementById('cert-number').innerText = `JY-${dateString}-${Math.floor(1000 + Math.random() * 9000)}`;

      if (score === 100) {
        evalEl.innerText = "完美通關！您在馬術基礎、安全守則、步法與平衡力學中展現出卓越的領悟力。特發此證以茲證明您已具備合格的馬術基礎知識。";
        playCertificateFanfare();
      } else if (score >= 60) {
        evalEl.innerText = "合格通過！您已掌握大部分核心馬術常識。特發此證，鼓勵您繼續探索優雅的人馬協調藝術。";
        playCertificateFanfare();
      } else {
        evalEl.innerText = "完成檢定！雖然仍有一些基礎概念需要複習，但您已邁出了馬術學習的重要一步。期待您重新挑戰，精益求精。";
        playQuizAudio(false);
      }
    }

    // Audio effects for Quiz (synthesized Web Audio API)
    function playQuizAudio(isSuccess) {
      if (!audioCtx) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch(e) { return; }
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      
      const time = audioCtx.currentTime;
      if (isSuccess) {
        // Correct chime: Two rising notes
        const osc1 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, time); // C5
        osc1.frequency.setValueAtTime(659.25, time + 0.1); // E5
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
        osc1.connect(gain);
        gain.connect(audioCtx.destination);
        osc1.start(time);
        osc1.stop(time + 0.4);
      } else {
        // Wrong buzz: Low flat sound
        const osc1 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(160, time);
        osc1.frequency.linearRampToValueAtTime(130, time + 0.25);
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.28);
        
        // Lowpass filter to make it warmer
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, time);

        osc1.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        osc1.start(time);
        osc1.stop(time + 0.3);
      }
    }

    function playCertificateFanfare() {
      if (!audioCtx) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch(e) { return; }
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const time = audioCtx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time + idx * 0.15);
        
        gain.gain.setValueAtTime(0.15, time + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, time + idx * 0.15 + 0.45);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(time + idx * 0.15);
        osc.stop(time + idx * 0.15 + 0.5);
      });
    }

    // --- NEW FEATURE 1: REIN TENSION GAME ---
    let reinGameActive = false;
    let reinScore = 0;
    let reinMouthX = 24;
    let reinHandX = 160;
    let reinLoopId = null;
    let lastTimeRein = 0;
    let mouthPhase = 0;

    const reinArea = document.getElementById('rein-game-area');
    if (reinArea) {
      reinArea.addEventListener('mousemove', (e) => {
        if (!reinGameActive) return;
        const rect = reinArea.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        const mappedX = (clientX / rect.width) * 200;
        reinHandX = Math.max(105, Math.min(190, mappedX));
        
        const hand = document.getElementById('rein-hand');
        if (hand) hand.setAttribute('cx', reinHandX);
      });
      
      // Touch support for mobile
      reinArea.addEventListener('touchmove', (e) => {
        if (!reinGameActive || e.touches.length === 0) return;
        const rect = reinArea.getBoundingClientRect();
        const clientX = e.touches[0].clientX - rect.left;
        const mappedX = (clientX / rect.width) * 200;
        reinHandX = Math.max(105, Math.min(190, mappedX));
        
        const hand = document.getElementById('rein-hand');
        if (hand) hand.setAttribute('cx', reinHandX);
      });
    }

    const reinStartBtn = document.getElementById('rein-start-btn');
    if (reinStartBtn) {
      reinStartBtn.addEventListener('click', () => {
        document.getElementById('rein-start-overlay').style.display = 'none';
        reinGameActive = true;
        reinScore = 0;
        document.getElementById('rein-score-display').innerText = `得分: 0分`;
        document.getElementById('rein-status-badge').innerText = `連繫中`;
        document.getElementById('rein-status-badge').style.background = `rgba(16, 185, 129, 0.2)`;
        document.getElementById('rein-status-badge').style.color = `var(--accent-emerald)`;
        
        lastTimeRein = performance.now();
        reinLoopId = requestAnimationFrame(updateReinGame);
      });
    }

    function updateReinGame(timestamp) {
      if (!reinGameActive) return;
      let dt = timestamp - lastTimeRein;
      lastTimeRein = timestamp;
      
      mouthPhase += 0.002 * dt;
      reinMouthX = 30 + Math.sin(mouthPhase) * 11;
      
      const mouth = document.getElementById('rein-mouth');
      if (mouth) mouth.setAttribute('cx', reinMouthX);
      
      let distance = reinHandX - reinMouthX;
      let tension = 0;
      let statusText = "";
      let statusColor = "";
      let isCorrect = false;
      
      if (distance < 112) {
        tension = Math.max(0.1, (distance / 112) * 0.9);
        statusText = "韁繩過鬆！失去與馬口聯繫";
        statusColor = "var(--text-muted)";
      } else if (distance >= 112 && distance <= 145) {
        tension = 1.0 + ((distance - 112) / 33) * 1.5;
        statusText = "完美的彈性聯繫！";
        statusColor = "var(--accent-emerald)";
        isCorrect = true;
      } else {
        tension = 2.5 + ((distance - 145) / 45) * 2.5;
        tension = Math.min(5.0, tension);
        statusText = "拉力過重！馬口感到疼痛抗勒！";
        statusColor = "var(--accent-red)";
      }
      
      let tensionPercent = (tension / 5.0) * 100;
      const pointer = document.getElementById('rein-tension-pointer');
      if (pointer) pointer.style.left = `${tensionPercent}%`;
      
      document.getElementById('rein-tension-display').innerText = `${tension.toFixed(1)} kg`;
      
      let sagY = 70 + (5.0 - tension) * 5.5;
      const reinPath = document.getElementById('rein-line-path');
      if (reinPath) {
        reinPath.setAttribute('d', `M ${reinMouthX},70 Q ${(reinMouthX + reinHandX)/2},${sagY} ${reinHandX},70`);
      }
      
      if (isCorrect) {
        reinScore += 1;
        document.getElementById('rein-score-display').innerText = `得分: ${Math.floor(reinScore / 6)}分`;
      }
      
      const feedbackBox = document.getElementById('rein-tip-box');
      const feedbackText = document.getElementById('rein-feedback-text');
      if (feedbackText && feedbackBox) {
        feedbackText.innerText = statusText;
        feedbackBox.style.borderColor = isCorrect ? 'rgba(16, 185, 129, 0.3)' : (distance < 112 ? 'rgba(255,255,255,0.1)' : 'rgba(239, 68, 68, 0.3)');
        feedbackBox.style.background = isCorrect ? 'rgba(16, 185, 129, 0.08)' : (distance < 112 ? 'rgba(255,255,255,0.02)' : 'rgba(239, 68, 68, 0.08)');
      }
      
      reinLoopId = requestAnimationFrame(updateReinGame);
    }

    function stopReinGame() {
      reinGameActive = false;
      if (reinLoopId) cancelAnimationFrame(reinLoopId);
      const startOverlay = document.getElementById('rein-start-overlay');
      if (startOverlay) startOverlay.style.display = 'flex';
      const pointer = document.getElementById('rein-tension-pointer');
      if (pointer) pointer.style.left = '0%';
      document.getElementById('rein-tension-display').innerText = '0.0 kg';
      document.getElementById('rein-status-badge').innerText = `尚未開始`;
      document.getElementById('rein-status-badge').style.background = `rgba(255, 255, 255, 0.05)`;
      document.getElementById('rein-status-badge').style.color = `var(--text-secondary)`;
    }

    // --- NEW FEATURE 2: ARENA ROUTE PLANNER ---
    let arenaAnimationId = null;
    let arenaAnimStart = 0;
    const arenaAnimDuration = 4500;

    function playArenaRoute(routeKey) {
      const paths = {
        circle: "M 170,20 A 70,70 0 1,1 169.9,20",
        serpentine: "M 20,90 C 40,20 100,20 120,90 C 140,160 200,160 220,90 C 240,20 300,20 320,90",
        diagonal: "M 70,20 L 270,160",
        halfcircle: "M 170,20 A 35,35 0 0,1 170,90 L 320,90"
      };
      
      const pathEl = document.getElementById('arena-route-path');
      const dotEl = document.getElementById('arena-horse-dot');
      
      if (!pathEl || !dotEl) return;
      
      if (arenaAnimationId) cancelAnimationFrame(arenaAnimationId);
      
      const d = paths[routeKey];
      pathEl.setAttribute('d', d);
      
      const length = pathEl.getTotalLength();
      pathEl.style.strokeDasharray = length;
      pathEl.style.strokeDashoffset = length;
      
      dotEl.style.display = 'block';
      arenaAnimStart = performance.now();
      
      function animateDot(timestamp) {
        let elapsed = timestamp - arenaAnimStart;
        let progress = Math.min(elapsed / arenaAnimDuration, 1.0);
        
        pathEl.style.strokeDashoffset = length * (1.0 - progress);
        
        const point = pathEl.getPointAtLength(progress * length);
        dotEl.setAttribute('cx', point.x);
        dotEl.setAttribute('cy', point.y);
        
        if (progress < 1.0) {
          arenaAnimationId = requestAnimationFrame(animateDot);
        } else {
          // loop delay
          setTimeout(() => {
            if (targetPage === 'arena') playArenaRoute(routeKey);
          }, 1500);
        }
      }
      arenaAnimationId = requestAnimationFrame(animateDot);
    }

    function initArenaPage() {
      document.querySelectorAll('[data-route]').forEach(item => {
        item.addEventListener('click', () => {
          document.querySelectorAll('[data-route]').forEach(i => i.classList.remove('active'));
          item.classList.add('active');
          
          const routeKey = item.getAttribute('data-route');
          playArenaRoute(routeKey);
          
          const routeDescs = {
            circle: {
              title: "20米中心圈乘 (20m Circle at X)",
              desc: "在場地中心 X 點做出半徑 10 米（直徑 20 米）的精準圓形軌跡。騎手需利用內側腿維持馬匹彎曲，外側韁繩防止肩部外逸，視線要領先看著圓弧的下一個 1/4 點。"
            },
            serpentine: {
              title: "三圈蛇形線 (3-Loop Serpentine)",
              desc: "橫跨場地寬度的三個對稱弧圈。每次穿過中央線時，馬匹必須呈現直立狀態約半個步幅，騎手在此時調整坐骨分配、微幅變更馬體彎曲方向（換屈），考驗人馬的柔軟性與協調性。"
            },
            diagonal: {
              title: "斜對角換韁 (Change Rein on Diagonal)",
              desc: "從長邊起點（如 F）切入斜對角線，行經中心 X 點，並在對角終點（如 H）接回長邊。在對角線上馬匹應完全伸展並走直線，並在到達長邊前微調重心以變更運動方向。"
            },
            halfcircle: {
              title: "半圈乘變向 (Half Circle Change Rein)",
              desc: "從長邊中心點 B 做出一個直徑 10 米的半圓乘，切回中央線 X 點後直接沿著中央線騎乘至 C。常用於低等級科目中變更方向，考驗騎手在極窄半徑內維持馬匹平衡的能力。"
            }
          };
          
          document.getElementById('arena-route-title').innerText = routeDescs[routeKey].title;
          document.getElementById('arena-route-desc').innerText = routeDescs[routeKey].desc;
        });
      });
    }

    // --- NEW FEATURE 3: BEHAVIOR DECODER ---
    let currentBehaveTab = 'ears';
    const behaveCategories = {
      ears: [
        { key: 'alert', label: '專注與好奇', descKey: 'alert' },
        { key: 'angry', label: '生氣與警告', descKey: 'angry' },
        { key: 'relaxed', label: '放鬆與慵懶', descKey: 'relaxed' }
      ],
      tail: [
        { key: 'alert', label: '高高揚起 (興奮)', descKey: 'alert' },
        { key: 'angry', label: '快速抽打 (煩躁)', descKey: 'angry' },
        { key: 'relaxed', label: '自然下垂 (放鬆)', descKey: 'relaxed' }
      ],
      posture: [
        { key: 'alert', label: '抬頭凹背 (警惕)', descKey: 'alert' },
        { key: 'angry', label: '低頭起步 (抗拒)', descKey: 'angry' },
        { key: 'relaxed', label: '三肢站立 (休息)', descKey: 'relaxed' }
      ]
    };

    const behaveData = {
      ears: {
        alert: { title: "專注與好奇 (Alert & Curious)", body: "雙耳高高直立向前，眼睛有神注視。代表馬匹對前方的事物極度好奇或有所戒備。此時馬兒正高度集中注意力。在騎乘中，如果馬匹耳朵突然豎起朝向某處，代表牠發現了新事物，騎手應提防牠可能產生的躲避或受驚動作。" },
        angry: { title: "憤怒與警告 (Angry & Pinned Back)", body: "雙耳緊緊向後倒貼在頸部，甚至露出眼白。這是強烈的警告信號！代表馬匹感到非常憤怒、受威脅或準備發動攻擊（咬人或踢人）。此時絕對不要從後方接近馬匹！" },
        relaxed: { title: "放鬆與順從 (Relaxed & Sleepy)", body: "雙耳自然朝兩側平放，甚至有些下垂，眼睛微張。代表馬匹目前感到安全、極度放鬆或有些疲倦。這是人馬互動、刷毛或進行低強度訓練的最佳狀態。" }
      },
      tail: {
        alert: { title: "尾巴高揚 (Tail Flagged High)", body: "尾巴高高舉起像旗幟一樣。多出現在馬匹興奮奔跑、遊戲、或遇到新同類時。代表馬匹體內腎上腺素上升，處於高度興奮、精力充沛的警戒或嬉戲狀態。" },
        angry: { title: "尾巴快速抽打 (Swishing Tail)", body: "尾巴快速向兩側或上下抽打拍擊。除了解決蚊蟲外，在騎乘中這代表馬匹對騎手強硬的腳步或韁繩扶助感到抗拒、煩躁與不適。騎手應反省扶助是否過重，並放鬆受力。" },
        relaxed: { title: "尾巴自然放鬆 (Relaxed Tail)", body: "尾巴自然下垂、放鬆，隨馬匹步行的顛簸左右微幅自然擺動。代表馬背部放鬆，無緊繃感，運動與心理狀態良好且順從。" }
      },
      posture: {
        alert: { title: "抬頭警惕 (Tense Posture)", body: "頭頸高高抬起，背部凹陷，肌肉緊繃，呼吸急促。馬匹隨時準備逃跑以規避危險。此時騎手應溫柔觸摸頸部、低聲安撫，切忌大聲喊叫或用力拉扯拉繩。" },
        angry: { title: "尥蹶抗拒 (Threatening / Bucking)", body: "低頭、拱背、臀部肌肉極度縮緊。這是馬匹感到焦躁、背部疼痛或試圖甩掉騎手的典型抗拒姿勢。此時要保持騎乘重心在後方，用小腿輕夾引導馬匹向前行進，阻止其低頭。" },
        relaxed: { title: "提蹄休息 (Resting Leg)", body: "其中一隻後腳的蹄尖輕輕著地，關節微屈。這是馬匹站立時非常典型的放鬆行為，類似人類站立時將重心放在單腿上。代表牠對周圍環境有充分的安全感，非常平靜。" }
      }
    };

    function renderBehaveSubMenu(tabKey) {
      const menuContainer = document.getElementById('behave-sub-menu');
      if (!menuContainer) return;
      menuContainer.innerHTML = '';
      
      const items = behaveCategories[tabKey];
      items.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'tack-item' + (index === 0 ? ' active' : '');
        div.setAttribute('data-behave-key', item.key);
        div.innerHTML = `
          <div class="tack-item-info">
            <span class="tack-item-zh">${item.label}</span>
          </div>
          <svg class="tack-arrow" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        `;
        
        div.addEventListener('click', () => {
          document.querySelectorAll('#behave-sub-menu .tack-item').forEach(btn => btn.classList.remove('active'));
          div.classList.add('active');
          
          const data = behaveData[tabKey][item.key];
          document.getElementById('behave-title').innerText = data.title;
          document.getElementById('behave-desc').innerText = data.body;
          
          updateEmotionVisual(tabKey, item.key);
        });
        
        menuContainer.appendChild(div);
      });
      
      // Set default description
      const defaultData = behaveData[tabKey][items[0].key];
      document.getElementById('behave-title').innerText = defaultData.title;
      document.getElementById('behave-desc').innerText = defaultData.body;
      updateEmotionVisual(tabKey, items[0].key);
    }

    function updateEmotionVisual(tab, state) {
      const eAlert = document.getElementById('emot-ear-alert');
      const eAngry = document.getElementById('emot-ear-angry');
      const eRelaxed = document.getElementById('emot-ear-relaxed');
      
      const eyeNormal = document.getElementById('emot-eye-normal');
      const eyeAngry = document.getElementById('emot-eye-angry');
      const eyeRelaxed = document.getElementById('emot-eye-relaxed');
      
      if (!eAlert || !eyeNormal) return;
      
      eAlert.style.display = 'none';
      eAngry.style.display = 'none';
      eRelaxed.style.display = 'none';
      
      eyeNormal.style.display = 'none';
      eyeAngry.style.display = 'none';
      eyeRelaxed.style.display = 'none';
      
      if (state === 'alert') {
        eAlert.style.display = 'block';
        eyeNormal.style.display = 'block';
      } else if (state === 'angry') {
        eAngry.style.display = 'block';
        eyeAngry.style.display = 'block';
      } else if (state === 'relaxed') {
        eRelaxed.style.display = 'block';
        eyeRelaxed.style.display = 'block';
      }
    }

    function initBehaviorPage() {
      const tabEars = document.getElementById('behave-tab-ears');
      const tabTail = document.getElementById('behave-tab-tail');
      const tabPosture = document.getElementById('behave-tab-posture');
      
      if (!tabEars) return;
      
      function selectTab(selectedTab, key) {
        [tabEars, tabTail, tabPosture].forEach(t => t.classList.remove('active-correct'));
        selectedTab.classList.add('active-correct');
        currentBehaveTab = key;
        renderBehaveSubMenu(key);
      }
      
      tabEars.addEventListener('click', () => selectTab(tabEars, 'ears'));
      tabTail.addEventListener('click', () => selectTab(tabTail, 'tail'));
      tabPosture.addEventListener('click', () => selectTab(tabPosture, 'posture'));
      
      // Render default
      selectTab(tabEars, 'ears');
    }

    // --- NEW FEATURE 4: OFF-HORSE HOME WORKOUT PLANNER & TIMER ---
    let htTimerLeft = 40;
    let htTimerInterval = null;
    let htTimerState = 'idle'; // 'idle', 'running', 'paused', 'finished'
    let htActiveCategory = 'pelvis';
    let htActiveExerciseIndex = 0;

    const htExercises = {
      pelvis: [
        {
          key: 'tilts',
          name: '骨盆前後傾 (Pelvic Tilts)',
          duration: 40,
          steps: '1. 坐在抗力球或椅子上，雙足平踩於地，核心收緊。<br>2. 吐氣收腹，將骨盆向後傾斜（尾骨下收），下背微呈C字形。<br>3. 吸氣放鬆，骨盆向前傾斜，重心前移至坐骨前方。<br>4. 雙手抱胸，僅靠骨盆與核心力量前後滾動，上身保持直立不晃動。',
          effect: '鍛鍊骨盆的三維分離活動度。在慢跑（Canter）與慢步時，馬背呈大幅前後波浪起伏，騎手必須以骨盆的自主前後傾斜來吸收這股能量，以防身體僵硬導致在馬鞍上顛簸彈跳。'
        },
        {
          key: 'figures',
          name: '抗力球骨盆「8」字畫圓 (Pelvic Figure-8)',
          duration: 40,
          steps: '1. 坐在抗力球上，腰背挺直，雙手插腰。<br>2. 用骨盆帶動抗力球在水平面畫出「8」字形軌跡（無限大符號 ∞）。<br>3. 畫完一邊後換方向畫另一邊。<br>4. 練習時，肩膀和胸腔必須保持完全靜止且水平，僅動骨盆。',
          effect: '快步（Trot）與慢跑時馬匹的背部運動不僅是前後，還伴隨左右交替起伏。骨盆 8 字畫圓能模擬這種左右不對稱運動，提高大腿根部與髖關節的放鬆度，讓騎坐深深契合馬背。'
        },
        {
          key: 'halfhaltcore',
          name: '「半減壓」核心律動 (Half-Halt Core Sync)',
          duration: 45,
          steps: '1. 坐在椅上或抗力球，上身挺直，保持輕微的前後律動。<br>2. 隨意呼氣時，收縮下腹肌，並將骨盆輕輕固定（暫停前後擺動）約1.5秒，上身依然維持挺直。<br>3. 保持呼吸，隨後放鬆骨盆，恢復自然的律動。<br>4. 重複進行，體驗用身體「阻斷馬匹前進動能」的肌肉控制。',
          effect: '半減壓（Half-Halt）是馬術中最核心的韁扶助與騎坐配合。在家以此訓練「用核心阻斷節奏」的能力，能讓您在馬背上不靠狂拉韁繩、而是僅憑收緊坐骨核心就能使馬匹減速或集中注意力。'
        },
        {
          key: 'trotrhythm',
          name: '起乘快步節奏練習 (Posting Trot Rhythm Sync)',
          duration: 60,
          steps: '1. 配合快步（Trot）音訊或節拍器（140 BPM）節奏，在椅子或抗力球旁站立，雙手模擬持韁姿勢。<br>2. 隨節奏做出「起-落-起-落」：第一拍快速站立微挺髖部（起），第二拍微蹲臀部輕觸椅面（落），不可重重坐下。<br>3. 重心均勻壓在腳跟上，大腿內側與四頭肌持續發力控制。<br>4. 整個過程中保持上身直線，眼睛直視前方。',
          effect: '模擬真實馬背快步起坐的律動。快步是每分鐘約 140 次踏步，騎手如果節奏錯亂會造成劇烈撞擊。本練習能訓練聽覺節奏、膝關節微屈避震，並大幅強化大腿與臀部耐力。'
        }
      ],
      core: [
        {
          key: 'plank',
          name: '前臂平板撐地 (Forearm Plank)',
          duration: 30,
          steps: '1. 雙前臂與雙腳尖撐地，手肘位於肩部正下方。<br>2. 身體從頭部到腳跟呈現一條直線，收緊腹肌與臀部。<br>3. 絕不可塌背（凹腰）或翹屁股。<br>4. 維持自然呼吸，靜止撐地。',
          effect: '騎馬時，如果核心力量軟弱，騎手就會依靠雙手死拉韁繩或用大腿死夾馬腹來保持平衡。強壯的平板撐能建立穩固的腹橫肌，讓您能在馬匹突然停步或變向時依然維持直立。'
        },
        {
          key: 'bridge',
          name: '臀橋與骨盆穩定 (Glute Bridge)',
          duration: 40,
          steps: '1. 仰臥於地，雙膝彎曲，足底平踩，雙手放兩側。<br>2. 吐氣，收緊臀部並往上推，使肩膀、髖部與膝蓋呈現一條直線。<br>3. 保持骨盆水平（左右不傾斜），維持2秒後緩慢下放。<br>4. 進階者可嘗試單腿舉起的「單腿臀橋」。',
          effect: '臀大肌與大腿後側力量能提供穩定的騎坐支撐力。臀橋能強化臀肌，幫助您在馬鞍上「開啟髖部」，讓腿部能自然、深長地向下垂掛在馬腹兩側，提供最溫和穩定的腿部扶助。'
        },
        {
          key: 'ballleglift',
          name: '抗力球單側舉腳 (Stability Ball Unilateral Lift)',
          duration: 45,
          steps: '1. 坐在抗力球上，腰背挺直，核心收緊，雙手呈握韁手勢懸空。<br>2. 緩慢抬起左腳，使足尖離地約 5-10 公分，保持身體與抗力球完全平衡且不向任何一側傾斜。<br>3. 維持3秒後緩慢放下，換右腳抬起。<br>4. 在抬腳過程中，兩肩與髖關節必須維持在同一水平線上。',
          effect: '在馬背上，騎手時常需要用單側大腿或坐骨施加「單側扶助」（如內方騎坐或外方腿控制）。此動作能鍛鍊您在單側身體發力時，另一側核心依然能維持極佳的對稱穩定性。'
        },
        {
          key: 'handsisolation',
          name: '「安靜的雙手」分離度訓練 (Independent Hands)',
          duration: 40,
          steps: '1. 坐在抗力球或椅子上，雙手呈握韁手勢懸空，手掌各放一個網球（或水杯）。<br>2. 下半身進行骨盆畫圓、前後傾斜或抬腿晃動運動。<br>3. 雙眼平視前方，**維持雙手在空中完全靜止不動，水杯內水不灑出**。<br>4. 肩部與頸部保持放鬆，僅用手肘與核心吸收下半身造成的身體晃動。',
          effect: '訓練馬術中極其關鍵的「獨立騎坐與手部（Independent Seat & Hands）」。許多騎手一離開馬鞍，雙手就會被拉扯，這會讓馬感到疼痛。此訓練能阻斷身體動作對手部的影響，建立穩定而溫和的手部聯繫。'
        }
      ],
      balance: [
        {
          key: 'squat',
          name: '馬術半起乘深蹲 (Two-Point Wall Squat)',
          duration: 45,
          steps: '1. 靠牆或在空地站立，雙腳打開與肩同寬，腳尖微朝前。<br>2. 臀部向後坐，膝蓋微彎下蹲，核心收緊，上身前傾約30度（維持脊椎直線）。<br>3. 重心均勻壓在腳跟上，雙手呈抱韁繩姿勢懸空。<br>4. 保持此姿勢（即馬背上的半起乘 / 雙點姿勢）靜止。',
          effect: '此動作完美複製了障礙跳躍（Show Jumping）或襲步奔跑時的「雙點姿勢」。它極度考驗大腿前側（股四頭肌）與臀部的靜態耐力，並訓練腳踝完全下壓避震，防止落地時失去平衡。'
        },
        {
          key: 'singlelegbalance',
          name: '單腿對角屈伸平衡 (Single-Leg Diagonal Balance)',
          duration: 40,
          steps: '1. 站立，將重心移至左腿上，膝蓋微彎。<br>2. 核心收緊，將右腿向後伸直，同時上身微前傾，雙手呈抱韁手勢微前伸，形成對角平衡。<br>3. 保持支撐腿的腳踝放鬆且重心在腳跟，維持3秒後收回，左右交替進行。<br>4. 過程中保持肩膀與髖部平行於地面。',
          effect: '馬術的核心是動態平衡。此動作能顯著強化單側腳踝、膝蓋與臀中肌的穩定力量，模擬單腳踩馬鐙時重心下沉的感覺，並強化騎手的身體協調與重心轉移能力。'
        },
        {
          key: 'heelsteps',
          name: '階梯腳跟下壓 (Stair Heel Dips)',
          duration: 40,
          steps: '1. 站在階梯邊緣，僅以前腳掌（腳底寬處）踩在梯級上，手扶牆壁保持平衡。<br>2. 緩慢將腳跟向下放，低於階梯平面，感受小腿後側的深度拉伸。<br>3. 利用小腿力量將腳跟提回水平，再緩慢壓下。<br>4. 以輕緩節奏進行，體會腳踝彈性。',
          effect: '馬術大忌是「腳尖踩鐙且腳跟抬起」，這會使重心上移、雙腿緊繃反抗。階梯下壓能訓練腳踝關節的屈曲度，讓您在踩馬鐙時能自然將體重經由腳踝下沉到腳跟，形成馬術的「黃金減震器」。'
        }
      ],
      safety: [
        {
          key: 'stretches',
          name: '馬術專用柔軟度拉伸 (Equestrian Stretches)',
          duration: 50,
          steps: '1. **蝶式開髖**：坐姿，雙腳底併攏拉近身體，膝蓋外展向下，雙手握足，上身前傾。維持20秒。<br>2. **跟腱拉伸**：面對牆壁呈弓步，後腿伸直且腳跟貼地，上身前壓，拉伸後小腿跟腱。維持20秒。<br>3. **側弓步**：寬距站立，一腿側向完全伸直，拉伸大腿內側肌。維持10秒。',
          effect: '解決新手大腿內收肌太緊與腳踝活動度差的通病。放鬆長期夾緊馬腹的大腿內側肌群，增加腳底踩鐙時腳跟下壓的靈活度，使重量能自然沉入馬鐙。'
        },
        {
          key: 'reinstretch',
          name: '韁繩阻力彈性伸展 (Resistance Band Rein Stretch)',
          duration: 50,
          steps: '1. 將彈力帶（或阻力帶）繞過雙腳底或固定物，雙手握住兩端，呈手腕直立的握韁姿勢。<br>2. 手肘微屈放於身體兩側，輕微拉緊彈力帶，感受約 1.5 公斤的輕微拉力。<br>3. 慢慢將上身前後微幅擺動，同時手肘與雙肩放鬆，**保持彈力帶的拉力（阻力）恆定不變**。<br>4. 手部不可鎖死，隨身軀起伏做彈性的伸縮。',
          effect: '此練習能建立與馬口維持「彈性連繫」的肌肉記憶。藉由彈力帶的物理反饋，訓練肘關節與肩關節的跟隨放鬆度，防止在馬匹移動頭頸時對韁繩產生劇烈的生硬拉扯。'
        },
        {
          key: 'fallsafety',
          name: '緊急落馬安全滾動 (Fall Safety Roll)',
          duration: 45,
          steps: '1. 跪在瑜伽墊或地毯上，雙手呈握韁狀。<br>2. 模擬落馬時：**「丟韁、脫鐙」**，雙手收回胸前，下巴緊貼胸口（護住頸椎），大腿收縮。<br>3. 順著慣性讓一側肩膀先貼地，向對角線做**側向翻滾**（類似柔道側受身），將撞擊力轉化為滾動動能。<br>4. 絕不能以手直臂撐地以防骨折，翻滾完後保持抱頭蜷縮狀態防馬踐踏。',
          effect: '馬術安全的核心在於防禦性落馬。當落馬不可避免時，死抓韁繩或以直臂撐地是造成骨折與拖行致命傷的主因。在家演練「收下巴、肩膀落地翻滾」的肌肉記憶，能在危機關頭本能啟動保護動作。'
        }
      ]
    };

    function playBeep(freq, duration) {
      if (!audioCtx) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch(e) { return; }
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      
      const time = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      gain.gain.setValueAtTime(0.08, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(time);
      osc.stop(time + duration);
    }

    function updateHtTimerDisplay() {
      const min = Math.floor(htTimerLeft / 60);
      const sec = htTimerLeft % 60;
      document.getElementById('ht-timer-text').innerText = 
        String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
      
      const circle = document.getElementById('ht-timer-circle');
      if (circle) {
        const totalDuration = htExercises[htActiveCategory][htActiveExerciseIndex].duration;
        const progress = htTimerLeft / totalDuration;
        const offset = 327 * (1.0 - progress);
        circle.style.strokeDashoffset = offset;
      }
    }

    const htTimerPlay = document.getElementById('ht-timer-play');
    const htPlayIcon = document.getElementById('ht-play-icon');
    const htPlayBtnText = document.getElementById('ht-play-btn-text');

    function startHtTimer() {
      if (htTimerState === 'idle' || htTimerState === 'finished') {
        const activeEx = htExercises[htActiveCategory][htActiveExerciseIndex];
        htTimerLeft = activeEx.duration;
        htTimerState = 'running';
        playBeep(440, 0.15);
      } else if (htTimerState === 'paused') {
        htTimerState = 'running';
      }
      
      htPlayIcon.innerHTML = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
      htPlayBtnText.innerText = "暫停";
      document.getElementById('ht-timer-status').innerText = "訓練中...";
      document.getElementById('ht-timer-status').style.color = "var(--accent-gold)";
      
      htTimerInterval = setInterval(() => {
        htTimerLeft--;
        updateHtTimerDisplay();
        
        if (htTimerLeft <= 0) {
          clearInterval(htTimerInterval);
          htTimerInterval = null;
          htTimerState = 'finished';
          document.getElementById('ht-timer-status').innerText = "訓練完成！";
          document.getElementById('ht-timer-status').style.color = "var(--accent-emerald)";
          htPlayIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
          htPlayBtnText.innerText = "開始訓練";
          
          playBeep(523.25, 0.1);
          setTimeout(() => playBeep(659.25, 0.1), 100);
          setTimeout(() => playBeep(783.99, 0.2), 200);
          
          const circle = document.getElementById('ht-timer-circle');
          if (circle) circle.style.strokeDashoffset = '0';
        } else if (htTimerLeft <= 3) {
          playBeep(880, 0.05);
        }
      }, 1000);
    }

    function pauseHtTimer() {
      if (htTimerState !== 'running') return;
      clearInterval(htTimerInterval);
      htTimerInterval = null;
      htTimerState = 'paused';
      
      htPlayIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
      htPlayBtnText.innerText = "繼續";
      document.getElementById('ht-timer-status').innerText = "已暫停";
      document.getElementById('ht-timer-status').style.color = "var(--text-secondary)";
    }

    function resetHtTimer() {
      clearInterval(htTimerInterval);
      htTimerInterval = null;
      htTimerState = 'idle';
      
      const activeEx = htExercises[htActiveCategory][htActiveExerciseIndex];
      htTimerLeft = activeEx.duration;
      updateHtTimerDisplay();
      
      htPlayIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
      htPlayBtnText.innerText = "開始訓練";
      document.getElementById('ht-timer-status').innerText = "準備就緒";
      document.getElementById('ht-timer-status').style.color = "var(--text-muted)";
    }

    if (htTimerPlay) {
      htTimerPlay.addEventListener('click', () => {
        if (htTimerState === 'running') {
          pauseHtTimer();
        } else {
          startHtTimer();
        }
      });
    }

    const htTimerReset = document.getElementById('ht-timer-reset');
    if (htTimerReset) {
      htTimerReset.addEventListener('click', resetHtTimer);
    }

    function renderHtExercises() {
      const listContainer = document.getElementById('ht-workout-list');
      if (!listContainer) return;
      listContainer.innerHTML = '';
      
      const exercises = htExercises[htActiveCategory];
      exercises.forEach((ex, index) => {
        const div = document.createElement('div');
        div.className = 'tack-item' + (index === htActiveExerciseIndex ? ' active' : '');
        div.innerHTML = `
          <div class="tack-item-info">
            <span class="tack-item-zh">${ex.name}</span>
            <span class="tack-item-en">${ex.duration}秒訓練時間</span>
          </div>
          <svg class="tack-arrow" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        `;
        
        div.addEventListener('click', () => {
          document.querySelectorAll('#ht-workout-list .tack-item').forEach(btn => btn.classList.remove('active'));
          div.classList.add('active');
          
          htActiveExerciseIndex = index;
          loadHtExercise(ex);
          resetHtTimer();
        });
        
        listContainer.appendChild(div);
      });
      
      loadHtExercise(exercises[0]);
      resetHtTimer();
    }

    function loadHtExercise(ex) {
      document.getElementById('ht-exercise-title').innerText = ex.name;
      document.getElementById('ht-exercise-steps').innerHTML = ex.steps;
      document.getElementById('ht-saddle-effect').innerHTML = ex.effect;
      
      const categorySubtitles = {
        pelvis: 'Mobility & Rhythm / 骨盆與律動',
        core: 'Core & Independent Hands / 核心與手部獨立',
        balance: 'Leg & Ankle Balance / 平衡與下肢',
        safety: 'Stretch & Safety / 拉伸與落馬安全'
      };
      document.getElementById('ht-target-subtitle').innerText = categorySubtitles[htActiveCategory];
    }

    function initHtPage() {
      const tabPelvis = document.getElementById('ht-tab-pelvis');
      const tabCore = document.getElementById('ht-tab-core');
      const tabBalance = document.getElementById('ht-tab-balance');
      const tabSafety = document.getElementById('ht-tab-safety');
      
      if (!tabPelvis) return;
      
      function selectTab(selectedTab, key) {
        [tabPelvis, tabCore, tabBalance, tabSafety].forEach(t => {
          if (t) t.classList.remove('active-correct');
        });
        selectedTab.classList.add('active-correct');
        htActiveCategory = key;
        htActiveExerciseIndex = 0;
        renderHtExercises();
      }
      
      tabPelvis.addEventListener('click', () => selectTab(tabPelvis, 'pelvis'));
      tabCore.addEventListener('click', () => selectTab(tabCore, 'core'));
      tabBalance.addEventListener('click', () => selectTab(tabBalance, 'balance'));
      if (tabSafety) {
        tabSafety.addEventListener('click', () => selectTab(tabSafety, 'safety'));
      }
      
      selectTab(tabPelvis, 'pelvis');
    }
    // --- NEW FEATURE: POSTING TROT RHYTHM CHALLENGE GAME ---
    let htRhythmActive = false;
    let htRhythmState = 'idle'; // 'idle', 'running', 'finished'
    let htRhythmBeats = []; // Array of timestamps (ms) for the Rise beats
    let htRhythmResults = []; // Tapping result strings: 'perfect', 'good', 'off', 'miss'
    let htRhythmTapped = []; // Bools: whether each beat has been tapped
    let htRhythmLatencies = []; // Array of floats (ms deviation)
    let htRhythmPlayTimes = []; // Times when sound actually plays
    
    let htRhythmLoopId = null;
    let htRhythmStartTime = 0;
    
    // Config: Trot (140 BPM)
    const htTrotBPM = 140;
    const htBeatInterval = 60 / htTrotBPM; // ~0.42857 seconds (428.57 ms)
    const htCycleInterval = 2 * htBeatInterval; // ~0.85714 seconds (857.14 ms)
    
    const htModeTimerBtn = document.getElementById('ht-mode-timer-btn');
    const htModeRhythmBtn = document.getElementById('ht-mode-rhythm-btn');
    const htTimerPanel = document.getElementById('ht-timer-panel');
    const htRhythmPanel = document.getElementById('ht-rhythm-panel');
    
    // Tab switching between Timer & Rhythm Game
    if (htModeTimerBtn && htModeRhythmBtn) {
      htModeTimerBtn.addEventListener('click', () => {
        htModeTimerBtn.classList.add('active-correct');
        htModeRhythmBtn.classList.remove('active-correct');
        htTimerPanel.style.display = 'grid';
        htRhythmPanel.style.display = 'none';
        stopHtRhythmGame();
      });
      htModeRhythmBtn.addEventListener('click', () => {
        htModeRhythmBtn.classList.add('active-correct');
        htModeTimerBtn.classList.remove('active-correct');
        htRhythmPanel.style.display = 'grid';
        htTimerPanel.style.display = 'none';
        resetHtTimer(); // Pause workout timer if running
      });
    }
    
    const htGamePlayBtn = document.getElementById('ht-game-play-btn');
    const htGamePlayIcon = document.getElementById('ht-game-play-icon');
    const htGamePlayText = document.getElementById('ht-game-play-text');
    const htGameResetBtn = document.getElementById('ht-game-reset-btn');
    const htRhythmTapBtn = document.getElementById('ht-rhythm-tap-btn');
    const htRhythmFeedback = document.getElementById('ht-rhythm-feedback');
    
    const htProgressText = document.getElementById('ht-game-progress');
    const htScoreText = document.getElementById('ht-game-score');
    const htLatencyText = document.getElementById('ht-game-latency');
    const htLevelText = document.getElementById('ht-game-level');
    
    const htStatPerfect = document.getElementById('ht-stat-perfect');
    const htStatGood = document.getElementById('ht-stat-good');
    const htStatOff = document.getElementById('ht-stat-off');
    const htStatMiss = document.getElementById('ht-stat-miss');
    const htDotsContainer = document.getElementById('ht-beat-dots-container');
    const htRiderG = document.getElementById('ht-rider-g');
    const htRiderStateText = document.getElementById('ht-rider-state-text');
    const htTapFlash = document.getElementById('ht-tap-flash');
    
    function initHtRhythmGame() {
      htRhythmActive = false;
      htRhythmState = 'idle';
      htRhythmBeats = [];
      htRhythmResults = [];
      htRhythmTapped = [];
      htRhythmLatencies = [];
      
      htProgressText.innerText = "0 / 12 拍";
      htScoreText.innerText = "0 分";
      htLatencyText.innerText = "0 ms";
      htLevelText.innerText = "尚未判定";
      htLevelText.style.color = "var(--text-muted)";
      
      htStatPerfect.innerText = "0";
      htStatGood.innerText = "0";
      htStatOff.innerText = "0";
      htStatMiss.innerText = "0";
      
      htRhythmFeedback.innerText = "點擊「開始挑戰」並使用空白鍵起乘";
      htRhythmFeedback.style.color = "var(--text-muted)";
      
      htRhythmTapBtn.disabled = true;
      htGamePlayText.innerText = "開始挑戰";
      htGamePlayIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
      
      htDotsContainer.innerHTML = '';
      if (htRiderG) htRiderG.style.transform = 'translate(0px, 0px) rotate(0deg)';
      if (htRiderStateText) htRiderStateText.innerText = "坐下 (SIT)";
    }
    
    function startHtRhythmGame() {
      if (!audioCtx) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch(e) {
          alert("不支援 Web Audio API，無法播放蹄音。");
          return;
        }
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      
      initHtRhythmGame();
      
      htRhythmState = 'running';
      htRhythmActive = true;
      htRhythmTapBtn.disabled = false;
      htRhythmFeedback.innerText = "聽！準備... 節奏即將開始...";
      htRhythmFeedback.style.color = "var(--accent-gold)";
      
      htGamePlayText.innerText = "挑戰中";
      htGamePlayIcon.innerHTML = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
      
      const audioStartDelay = 1.0; // 1.0s delay to let user prepare
      const nowAudio = audioCtx.currentTime;
      const nowPerf = performance.now();
      
      htRhythmStartTime = nowPerf + (audioStartDelay * 1000);
      
      // Schedule 12 Trot cycles (12 pairs of footfalls: Rise and Sit)
      for (let i = 0; i < 12; i++) {
        const riseAudioTime = nowAudio + audioStartDelay + (i * htCycleInterval);
        const sitAudioTime = riseAudioTime + htBeatInterval;
        
        // Rise beat (Left Rear + Right Front diagonal)
        playHoofSound(riseAudioTime, 80, 0.08, 0.5);
        
        // Sit beat (Right Rear + Left Front diagonal)
        playHoofSound(sitAudioTime, 86, 0.085, 0.45);
        
        // Save the timestamp in millisecond units for the visual timeline
        const beatMs = htRhythmStartTime + (i * htCycleInterval * 1000);
        htRhythmBeats.push(beatMs);
        htRhythmTapped.push(false);
      }
      
      // Start requestAnimationFrame loop
      lastTime = 0;
      htRhythmLoopId = requestAnimationFrame(updateHtRhythmLoop);
    }
    
    function updateHtRhythmLoop(timestamp) {
      if (!htRhythmActive) return;
      
      const now = performance.now();
      
      // 1. Check for missed beats (dots that went past target line by > 250ms)
      for (let i = 0; i < htRhythmBeats.length; i++) {
        if (!htRhythmTapped[i] && (now - htRhythmBeats[i] > 250)) {
          htRhythmTapped[i] = true;
          htRhythmResults.push('miss');
          updateRhythmScoreboard();
          showTappingFeedback('miss');
        }
      }
      
      // 2. Animate Rider (Up/Down) based on Trot cycle phase
      if (now >= htRhythmStartTime) {
        const elapsedSinceStart = now - htRhythmStartTime;
        const totalDuration = 12 * htCycleInterval * 1000;
        
        if (elapsedSinceStart < totalDuration) {
          const currentCycleTime = elapsedSinceStart % (htCycleInterval * 1000);
          const phase = currentCycleTime / (htCycleInterval * 1000); // 0.0 to 1.0
          
          if (phase < 0.45) {
            // Rising Phase (UP)
            if (htRiderG) htRiderG.style.transform = 'translate(4px, -9px) rotate(-3.5deg)';
            if (htRiderStateText) htRiderStateText.innerText = "起立 (RISE)";
            if (htRiderStateText) htRiderStateText.style.color = "var(--accent-gold)";
          } else {
            // Sitting Phase (SIT/DOWN)
            if (htRiderG) htRiderG.style.transform = 'translate(0px, 0px) rotate(0deg)';
            if (htRiderStateText) htRiderStateText.innerText = "坐下 (SIT)";
            if (htRiderStateText) htRiderStateText.style.color = "var(--text-muted)";
          }
        }
      }
      
      // 3. Render sliding rhythm dots
      renderRhythmDots(now);
      
      // 4. Check if game is finished (all 12 beats processed)
      if (htRhythmResults.length >= 12) {
        finishHtRhythmGame();
        return;
      }
      
      htRhythmLoopId = requestAnimationFrame(updateHtRhythmLoop);
    }
    
    function renderRhythmDots(now) {
      htDotsContainer.innerHTML = '';
      const trackWidth = htDotsContainer.clientWidth;
      const targetPosPercent = 20; // 20% from left
      const viewDuration = 1200; // ms width of incoming timeline
      
      htRhythmBeats.forEach((beatTime, idx) => {
        // Dot represents a "Rise" beat
        const diff = beatTime - now;
        
        // If within our view window (-200ms past to 1000ms future)
        if (diff > -250 && diff < 1000) {
          const xPercent = targetPosPercent + (diff / viewDuration) * (100 - targetPosPercent);
          
          const dot = document.createElement('div');
          dot.style.position = 'absolute';
          dot.style.left = `${xPercent}%`;
          dot.style.top = '12px';
          dot.style.width = '20px';
          dot.style.height = '20px';
          dot.style.borderRadius = '50%';
          dot.style.border = '2px solid var(--accent-gold)';
          dot.style.transform = 'translateX(-50%)';
          
          if (htRhythmTapped[idx]) {
            // Dot already processed
            const res = htRhythmResults[idx];
            if (res === 'perfect') {
              dot.style.background = 'var(--accent-emerald)';
              dot.style.borderColor = 'var(--accent-emerald)';
            } else if (res === 'good') {
              dot.style.background = '#60a5fa';
              dot.style.borderColor = '#60a5fa';
            } else if (res === 'off') {
              dot.style.background = 'var(--accent-gold)';
              dot.style.borderColor = 'var(--accent-gold)';
            } else {
              dot.style.background = '#3f3f46';
              dot.style.borderColor = '#3f3f46';
            }
            dot.style.opacity = '0.35';
          } else {
            // Incoming dot (glowing gold)
            dot.style.background = 'rgba(223, 186, 137, 0.8)';
            dot.style.boxShadow = '0 0 10px var(--accent-gold)';
          }
          
          // Add text label "起" inside
          dot.style.display = 'flex';
          dot.style.alignItems = 'center';
          dot.style.justifyContent = 'center';
          dot.style.fontSize = '0.65rem';
          dot.style.color = '#0b1114';
          dot.style.fontWeight = '800';
          dot.innerText = '起';
          
          htDotsContainer.appendChild(dot);
        }
      });
    }
    
    function triggerRhythmTap() {
      if (htRhythmState !== 'running' || !htRhythmActive) return;
      
      const now = performance.now();
      
      // Find the nearest untapped beat index
      let nearestIdx = -1;
      let minDiff = Infinity;
      
      for (let i = 0; i < htRhythmBeats.length; i++) {
        if (!htRhythmTapped[i]) {
          const diff = Math.abs(now - htRhythmBeats[i]);
          if (diff < minDiff) {
            minDiff = diff;
            nearestIdx = i;
          }
        }
      }
      
      if (nearestIdx !== -1 && minDiff < 300) {
        htRhythmTapped[nearestIdx] = true;
        const rawDiff = now - htRhythmBeats[nearestIdx]; // + means late, - means early
        const absDiff = Math.abs(rawDiff);
        
        let result = 'miss';
        if (absDiff <= 65) {
          result = 'perfect';
        } else if (absDiff <= 130) {
          result = 'good';
        } else if (absDiff <= 230) {
          result = 'off';
        }
        
        htRhythmResults.push(result);
        htRhythmLatencies.push(absDiff);
        
        // Visual flash overlay
        if (htTapFlash) {
          htTapFlash.style.opacity = '1';
          htTapFlash.style.transform = 'scale(1.6)';
          if (result === 'perfect') htTapFlash.setAttribute('stroke', 'var(--accent-emerald)');
          else if (result === 'good') htTapFlash.setAttribute('stroke', '#60a5fa');
          else if (result === 'off') htTapFlash.setAttribute('stroke', 'var(--accent-gold)');
          else htTapFlash.setAttribute('stroke', '#ef4444');
          
          setTimeout(() => {
            htTapFlash.style.opacity = '0';
            htTapFlash.style.transform = 'scale(1)';
          }, 120);
        }
        
        updateRhythmScoreboard();
        showTappingFeedback(result, rawDiff);
      }
    }
    
    function showTappingFeedback(res, diff = 0) {
      if (res === 'perfect') {
        htRhythmFeedback.innerText = "完美起乘 (PERFECT) ⚡";
        htRhythmFeedback.style.color = "var(--accent-emerald)";
        playBeep(659.25, 0.05); // quick high chirp
      } else if (res === 'good') {
        const direction = diff > 0 ? "稍慢" : "稍快";
        htRhythmFeedback.innerText = `良好時機 (GOOD) [${direction}]`;
        htRhythmFeedback.style.color = "#60a5fa";
        playBeep(523.25, 0.05);
      } else if (res === 'off') {
        const direction = diff > 0 ? "太慢" : "太快";
        htRhythmFeedback.innerText = `節奏偏差 (OFFBEAT) [${direction}]`;
        htRhythmFeedback.style.color = "var(--accent-gold)";
        playBeep(330.0, 0.05);
      } else {
        htRhythmFeedback.innerText = "起乘失誤 (MISS) ❌";
        htRhythmFeedback.style.color = "#ef4444";
        playBeep(220.0, 0.08); // flat warning beep
      }
    }
    
    function updateRhythmScoreboard() {
      let perfectCount = 0;
      let goodCount = 0;
      let offCount = 0;
      let missCount = 0;
      
      htRhythmResults.forEach(r => {
        if (r === 'perfect') perfectCount++;
        else if (r === 'good') goodCount++;
        else if (r === 'off') offCount++;
        else if (r === 'miss') missCount++;
      });
      
      htStatPerfect.innerText = perfectCount;
      htStatGood.innerText = goodCount;
      htStatOff.innerText = offCount;
      htStatMiss.innerText = missCount;
      
      htProgressText.innerText = `${htRhythmResults.length} / 12 拍`;
      
      // Calculate Score
      const totalScore = (perfectCount * 100) + (goodCount * 70) + (offCount * 30);
      htScoreText.innerText = `${totalScore} 分`;
      
      // Latency calculation
      if (htRhythmLatencies.length > 0) {
        const avg = htRhythmLatencies.reduce((a, b) => a + b, 0) / htRhythmLatencies.length;
        htLatencyText.innerText = `${Math.round(avg)} ms`;
      } else {
        htLatencyText.innerText = "0 ms";
      }
    }
    
    function finishHtRhythmGame() {
      stopHtRhythmGame();
      htRhythmState = 'finished';
      htRhythmTapBtn.disabled = true;
      
      htGamePlayText.innerText = "重新挑戰";
      htGamePlayIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
      
      // Evaluate Rank
      let perfectCount = parseInt(htStatPerfect.innerText);
      let goodCount = parseInt(htStatGood.innerText);
      const score = (perfectCount * 100) + (goodCount * 70) + (parseInt(htStatOff.innerText) * 30);
      const acc = Math.round(((perfectCount + goodCount) / 12) * 100);
      
      let level = "";
      let color = "";
      if (score >= 1000) {
        level = "皇家騎兵級 (Elite) 👑";
        color = "var(--accent-emerald)";
        htRhythmFeedback.innerText = "挑戰完成！您的節奏堪稱完美，人馬一體！";
        htRhythmFeedback.style.color = "var(--accent-emerald)";
      } else if (score >= 750) {
        level = "熟練騎手級 (Advanced) ⭐";
        color = "#60a5fa";
        htRhythmFeedback.innerText = "挑戰完成！具備極佳的快步起落樂感！";
        htRhythmFeedback.style.color = "#60a5fa";
      } else if (score >= 450) {
        level = "初級學員級 (Novice) 🌱";
        color = "var(--accent-gold)";
        htRhythmFeedback.innerText = "挑戰完成！節奏稍有顛簸，可以再加油！";
        htRhythmFeedback.style.color = "var(--accent-gold)";
      } else {
        level = "馬場新手級 (Beginner) 🐴";
        color = "#ef4444";
        htRhythmFeedback.innerText = "挑戰完成！抓不準起伏點？多聽聽快步蹄音吧！";
        htRhythmFeedback.style.color = "#ef4444";
      }
      
      htLevelText.innerText = level;
      htLevelText.style.color = color;
      
      // Victory fanfare beep sequence
      setTimeout(() => playBeep(523.25, 0.1), 100);
      setTimeout(() => playBeep(659.25, 0.1), 220);
      setTimeout(() => playBeep(783.99, 0.15), 340);
      if (score >= 750) {
        setTimeout(() => playBeep(1046.5, 0.25), 460);
      }
    }
    
    function stopHtRhythmGame() {
      htRhythmActive = false;
      if (htRhythmLoopId) {
        cancelAnimationFrame(htRhythmLoopId);
        htRhythmLoopId = null;
      }
      htRhythmTapBtn.disabled = true;
      htGamePlayText.innerText = "開始挑戰";
      htGamePlayIcon.innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
    }
    
    // Wire up events
    if (htGamePlayBtn) {
      htGamePlayBtn.addEventListener('click', () => {
        if (htRhythmActive) {
          stopHtRhythmGame();
          initHtRhythmGame();
        } else {
          startHtRhythmGame();
        }
      });
    }
    
    if (htGameResetBtn) {
      htGameResetBtn.addEventListener('click', () => {
        stopHtRhythmGame();
        initHtRhythmGame();
      });
    }
    
    if (htRhythmTapBtn) {
      htRhythmTapBtn.addEventListener('click', triggerRhythmTap);
    }
    
    // Spacebar tapping support
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        // Prevent default spacebar scrolling only when rhythm game panel is visible and active
        if (htRhythmPanel && htRhythmPanel.style.display !== 'none' && htRhythmActive) {
          e.preventDefault();
          
          // Trigger visual active state for button
          if (htRhythmTapBtn) {
            htRhythmTapBtn.style.transform = 'scale(0.97)';
            htRhythmTapBtn.style.filter = 'brightness(1.15)';
            setTimeout(() => {
              htRhythmTapBtn.style.transform = 'scale(1)';
              htRhythmTapBtn.style.filter = 'none';
            }, 80);
          }
          
          triggerRhythmTap();
        }
      }
    });
    
    // Make sure it resets if we switch pages
    const originalSwitchPage = window.switchPage;
    window.switchPage = function(targetId) {
      if (originalSwitchPage) originalSwitchPage(targetId);
      if (targetId !== 'hometrainer') {
        stopHtRhythmGame();
      }
    };
    
    // Call initialization
    initHtRhythmGame();


    // Call initializers on script evaluation
    initArenaPage();
    initBehaviorPage();
    initHtPage();

    // --- GAMEPAD SUPPORT MODULE ---
    let gamepadConnected = false;
    let lastGamepadButtons = [];
    let gamepadPollInterval = null;
    const gpPages = ['home', 'anatomy', 'tack', 'gait', 'position', 'rein', 'arena', 'behavior', 'hometrainer', 'quiz'];

    function navigatePages(direction) {
      let currentIdx = gpPages.indexOf(targetPage);
      if (currentIdx === -1) currentIdx = 0;
      let newIdx = currentIdx + direction;
      if (newIdx < 0) newIdx = gpPages.length - 1;
      if (newIdx >= gpPages.length) newIdx = 0;
      switchPage(gpPages[newIdx]);
    }

    const gpStatusText = document.getElementById('gamepad-status-text');
    const gpStatusDot = document.getElementById('gamepad-status-dot');

    function updateGamepadStatusUI(gamepad) {
      if (gamepad) {
        if (gpStatusText) {
          gpStatusText.innerText = "手把已連線";
          gpStatusText.style.color = "var(--accent-emerald)";
        }
        if (gpStatusDot) {
          gpStatusDot.style.background = "var(--accent-emerald)";
          gpStatusDot.style.boxShadow = "0 0 8px var(--accent-emerald)";
        }
      } else {
        if (gpStatusText) {
          gpStatusText.innerText = "未偵測到手把";
          gpStatusText.style.color = "var(--text-muted)";
        }
        if (gpStatusDot) {
          gpStatusDot.style.background = "#3f3f46";
          gpStatusDot.style.boxShadow = "none";
        }
      }
    }

    // Modal logic
    const gpContainer = document.getElementById('gamepad-status-container');
    const gpModal = document.getElementById('gamepad-help-modal');
    const gpModalClose = document.getElementById('gamepad-help-close');
    const gpModalOk = document.getElementById('gamepad-help-ok-btn');

    if (gpContainer && gpModal) {
      gpContainer.addEventListener('click', () => {
        gpModal.style.display = 'flex';
      });
    }
    if (gpModalClose) {
      gpModalClose.addEventListener('click', () => {
        gpModal.style.display = 'none';
      });
    }
    if (gpModalOk) {
      gpModalOk.addEventListener('click', () => {
        gpModal.style.display = 'none';
      });
    }

    function cycleHtTabs(direction) {
      const htTabs = ['ht-tab-pelvis', 'ht-tab-core', 'ht-tab-balance', 'ht-tab-safety'];
      let activeIdx = htTabs.findIndex(id => {
        const el = document.getElementById(id);
        return el && el.classList.contains('active-correct');
      });
      if (activeIdx === -1) activeIdx = 0;
      let newIdx = activeIdx + direction;
      if (newIdx < 0) newIdx = htTabs.length - 1;
      if (newIdx >= htTabs.length) newIdx = 0;
      const targetTab = document.getElementById(htTabs[newIdx]);
      if (targetTab) targetTab.click();
    }

    function cycleHtExercises(direction) {
      const items = document.querySelectorAll('#ht-workout-list .tack-item');
      if (items.length === 0) return;
      let activeIdx = Array.from(items).findIndex(el => el.classList.contains('active'));
      if (activeIdx === -1) activeIdx = 0;
      let newIdx = activeIdx + direction;
      if (newIdx < 0) newIdx = items.length - 1;
      if (newIdx >= items.length) newIdx = 0;
      items[newIdx].click();
    }

    function cycleArenaRoutes(direction) {
      const items = document.querySelectorAll('#page-arena [data-route]');
      if (items.length === 0) return;
      let activeIdx = Array.from(items).findIndex(el => el.classList.contains('active'));
      if (activeIdx === -1) activeIdx = 0;
      let newIdx = activeIdx + direction;
      if (newIdx < 0) newIdx = items.length - 1;
      if (newIdx >= items.length) newIdx = 0;
      items[newIdx].click();
    }

    function handleGamepadButtonA() {
      if (targetPage === 'hometrainer') {
        const rhythmPanel = document.getElementById('ht-rhythm-panel');
        if (rhythmPanel && rhythmPanel.style.display !== 'none') {
          if (htRhythmActive) {
            const tapBtn = document.getElementById('ht-rhythm-tap-btn');
            if (tapBtn) {
              tapBtn.style.transform = 'scale(0.97)';
              setTimeout(() => tapBtn.style.transform = 'scale(1)', 80);
            }
            triggerRhythmTap();
          } else {
            const playBtn = document.getElementById('ht-game-play-btn');
            if (playBtn) playBtn.click();
          }
        } else {
          const playBtn = document.getElementById('ht-timer-play');
          if (playBtn) playBtn.click();
        }
      } else if (targetPage === 'gait') {
        const playBtn = document.getElementById('sim-play-btn');
        if (playBtn) playBtn.click();
      } else if (targetPage === 'rein') {
        const startBtn = document.getElementById('rein-start-btn');
        if (startBtn && document.getElementById('rein-start-overlay').style.display !== 'none') {
          startBtn.click();
        }
      }
    }

    function handleGamepadButtonB() {
      if (targetPage === 'hometrainer') {
        const rhythmPanel = document.getElementById('ht-rhythm-panel');
        if (rhythmPanel && rhythmPanel.style.display !== 'none') {
          const resetBtn = document.getElementById('ht-game-reset-btn');
          if (resetBtn) resetBtn.click();
        } else {
          const resetBtn = document.getElementById('ht-timer-reset');
          if (resetBtn) resetBtn.click();
        }
      }
    }

    function handleGamepadReinAxis(leftStickX) {
      const deadzone = 0.05;
      if (Math.abs(leftStickX) > deadzone) {
        // Map leftStickX (-1.0 to 1.0) to (105 to 190)
        // Midpoint: 147.5, Amplitude: 42.5
        reinHandX = 147.5 + leftStickX * 42.5;
        const hand = document.getElementById('rein-hand');
        if (hand) hand.setAttribute('cx', reinHandX);
      }
    }

    function startGamepadPolling() {
      if (gamepadPollInterval) {
        cancelAnimationFrame(gamepadPollInterval);
      }

      function poll() {
        const gamepads = navigator.getGamepads();
        const gp = gamepads[0] || gamepads[1] || gamepads[2] || gamepads[3];
        if (gp) {
          const buttons = gp.buttons;
          if (lastGamepadButtons.length !== buttons.length) {
            lastGamepadButtons = buttons.map(b => b.pressed);
          }

          const justPressed = (idx) => {
            const p = buttons[idx] && buttons[idx].pressed;
            const last = lastGamepadButtons[idx];
            return p && !last;
          };

          // A button (0)
          if (justPressed(0)) {
            handleGamepadButtonA();
          }
          // B button (1)
          if (justPressed(1)) {
            handleGamepadButtonB();
          }
          // L1 (4)
          if (justPressed(4)) {
            navigatePages(-1);
          }
          // R1 (5)
          if (justPressed(5)) {
            navigatePages(1);
          }
          // Dpad Up (12)
          if (justPressed(12)) {
            if (targetPage === 'hometrainer') cycleHtExercises(-1);
          }
          // Dpad Down (13)
          if (justPressed(13)) {
            if (targetPage === 'hometrainer') cycleHtExercises(1);
          }
          // Dpad Left (14)
          if (justPressed(14)) {
            if (targetPage === 'hometrainer') cycleHtTabs(-1);
            else if (targetPage === 'arena') cycleArenaRoutes(-1);
          }
          // Dpad Right (15)
          if (justPressed(15)) {
            if (targetPage === 'hometrainer') cycleHtTabs(1);
            else if (targetPage === 'arena') cycleArenaRoutes(1);
          }
          // Start button (9)
          if (justPressed(9)) {
            if (targetPage === 'rein') {
              const startBtn = document.getElementById('rein-start-btn');
              if (startBtn) startBtn.click();
            }
          }

          // Left joystick X axis (0) for rein tension game hand
          if (gp.axes && gp.axes.length > 0 && targetPage === 'rein' && reinGameActive) {
            handleGamepadReinAxis(gp.axes[0]);
          }

          lastGamepadButtons = buttons.map(b => b.pressed);
        }

        if (gamepadConnected) {
          gamepadPollInterval = requestAnimationFrame(poll);
        }
      }

      gamepadPollInterval = requestAnimationFrame(poll);
    }

    function stopGamepadPolling() {
      if (gamepadPollInterval) {
        cancelAnimationFrame(gamepadPollInterval);
        gamepadPollInterval = null;
      }
    }

    window.addEventListener("gamepadconnected", (e) => {
      gamepadConnected = true;
      updateGamepadStatusUI(e.gamepad);
      startGamepadPolling();
      console.log("Gamepad connected:", e.gamepad.id);
      
      // Auto open gamepad help modal when first connected
      if (gpModal) {
        gpModal.style.display = 'flex';
      }
    });

    window.addEventListener("gamepaddisconnected", (e) => {
      gamepadConnected = false;
      updateGamepadStatusUI(null);
      stopGamepadPolling();
      console.log("Gamepad disconnected:", e.gamepad.id);
    });

    // Check if gamepad is already connected at load
    setTimeout(() => {
      const gamepads = navigator.getGamepads();
      const gp = gamepads[0] || gamepads[1] || gamepads[2] || gamepads[3];
      if (gp) {
        gamepadConnected = true;
        updateGamepadStatusUI(gp);
        startGamepadPolling();
      }
    }, 1000);
