// HTMLの要素をJavaScriptで使えるように取得します
const startButton = document.getElementById("startButton");
const resetButton = document.getElementById("resetButton");
const countdown = document.getElementById("countdown");
const result = document.getElementById("result");
const message = document.getElementById("message");
const finalMessage = document.getElementById("finalMessage");

// カウントダウンの開始数です
const startCount = 5;

// カウントダウン中に使うタイマーIDを入れておく変数です
let timerId = null;

// 結果画面を順番に表示するためのタイマーIDを入れておく配列です
let resultTimerIds = [];

// 音を鳴らすための準備です。ブラウザによって名前が違う場合があるので両方に対応します
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioContext = null;

// 要素を表示するための関数です
function show(element) {
  element.classList.remove("hidden");
}

// 要素を非表示にするための関数です
function hide(element) {
  element.classList.add("hidden");
}

// 結果表示用のタイマーをまとめて止めるための関数です
function clearResultTimers() {
  resultTimerIds.forEach((id) => clearTimeout(id));
  resultTimerIds = [];
}

// 音を鳴らす機能を使えるようにします
function prepareSound() {
  if (!AudioContext) {
    return;
  }

  if (!audioContext) {
    audioContext = new AudioContext();
  }

  // スマホでは、ユーザー操作のあとに音声機能を再開する必要があります
  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
}

// 指定した高さと長さで「ピッ」という音を鳴らします
function playBeep(frequency, duration) {
  if (!audioContext) {
    return;
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;

  // 音量を急に上げ下げしないようにして、耳に痛いノイズを防ぎます
  gain.gain.setValueAtTime(0.001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.25, audioContext.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

// 電源ボタンを押したような短いクリック音を鳴らします
function playPowerClick() {
  if (!audioContext) {
    return;
  }

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;

  oscillator.type = "square";
  oscillator.frequency.setValueAtTime(1200, now);
  oscillator.frequency.exponentialRampToValueAtTime(80, now + 0.055);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.35, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start(now);
  oscillator.stop(now + 0.08);
}

// GOボタンを押したときにカウントダウンを始めます
function startCountdown() {
  let currentCount = startCount;

  prepareSound();
  clearResultTimers();
  hide(startButton);
  hide(result);
  hide(message);
  hide(finalMessage);
  hide(resetButton);
  document.body.classList.remove("blackout");
  resetButton.classList.remove("small-reset");
  show(countdown);
  countdown.textContent = currentCount;
  playBeep(440, 0.10);

  // 1秒ごとに数字を1つずつ減らします
  timerId = setInterval(() => {
    currentCount -= 1;
    countdown.textContent = currentCount;
    playBeep(440, 0.15);

    // 1まで表示したらタイマーを止めて、結果画面を表示します
    if (currentCount === 1) {
      clearInterval(timerId);
      timerId = null;

      setTimeout(() => {
        hide(countdown);
        show(result);
        playBeep(880, 1.7);

        // GOを表示したあと、メッセージ、暗転、ボタンの順番で表示します
        const messageTimerId = setTimeout(() => {
          show(message);
        }, 900);

        const finalMessageTimerId = setTimeout(() => {
          show(finalMessage);
        }, 3500);

        const blackoutTimerId = setTimeout(() => {
          playPowerClick();
          document.body.classList.add("blackout");
        }, 4800);

        const resetButtonTimerId = setTimeout(() => {
          hide(message);
          hide(finalMessage);
          resetButton.classList.add("small-reset");
          show(resetButton);
        }, 10000);

        resultTimerIds = [messageTimerId, finalMessageTimerId, blackoutTimerId, resetButtonTimerId];
      }, 1000);
    }
  }, 1000);//
}

// 「自分との約束を破る」ボタンを押したときに、ページを終了します
function closeApp() {
  clearResultTimers();

  // 音を鳴らす機能を使っていた場合は停止します
  if (audioContext) {
    audioContext.close();
    audioContext = null;
  }

  // JavaScriptで開かれたタブや一部のWebViewでは、この命令で閉じられます
  window.close();

  // 普通に開いたタブはブラウザの制限で閉じられないため、終了画面に切り替えます
  setTimeout(() => {
    document.body.innerHTML = `
      <main class="shutdown-screen">
        <p>ブラウザの制限で自動では閉じられません。<br>このタブを閉じてください。</p>
      </main>
    `;
  }, 300);
}

// ボタンが押されたときに、それぞれの関数を実行します
startButton.addEventListener("click", startCountdown);//スタートボタン対象のイベントリスナー、クリックされたら、startCountdown関数を実行する
resetButton.addEventListener("click", closeApp);//終了ボタン対象のイベントリスナー、クリックされたら、closeApp関数を実行する
