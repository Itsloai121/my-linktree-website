document.addEventListener("DOMContentLoaded", () => {
    const enterBtn = document.getElementById("enter-btn");
    const enterScreen = document.getElementById("enter-screen");
    const introScreen = document.getElementById("intro-screen");
    const mainContent = document.getElementById("main-content");
    const bgMusic = document.getElementById("bg-music");
    const volumeControl = document.getElementById("volume-control");
    const volumeSlider = document.getElementById("volume-slider");
    const volumeIcon = document.getElementById("volume-icon");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touchScreen = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    // How long the title is on screen before the links arrive (matches the CSS timeline)
    const INTRO_MS = 5150;

    // Master volume chosen by the user (slider/mute). Fades multiply this, never replace it.
    let userVolume = 1;
    const FADE_OUT_SECONDS = 3;
    let endFadeActive = false;
    let activeFadeInterval = null;

    // ===== ONE ANIMATION LOOP for the waves and the light =====
    const tickers = [];
    let previous = performance.now();
    requestAnimationFrame(function frame(now) {
        const dt = Math.min(Math.max(now - previous, 0) / 1000, 0.05);
        previous = now;
        tickers.forEach((tick) => tick(now / 1000, dt));
        requestAnimationFrame(frame);
    });

    // Glide toward a target at the same pace on 60Hz and 144Hz screens
    const glide = (from, to, speed, dt) => from + (to - from) * (1 - Math.exp(-speed * dt));

    // ===== LISTENING TO THE MUSIC =====
    let audioCtx = null;
    let analyser = null;
    let spectrum = null;
    const bands = { bass: [40, 180], mid: [250, 2000], high: [2500, 9000] }; // Hz
    const level = { bass: 0, mid: 0, high: 0 };
    const peak = { bass: 0.5, mid: 0.4, high: 0.3 };

    function initAnalyser() {
        if (audioCtx) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return; // no Web Audio: the waves keep their calm idle motion
        audioCtx = new AC();
        const source = audioCtx.createMediaElementSource(bgMusic);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.6;
        analyser.minDecibels = -85;
        analyser.maxDecibels = -10;
        source.connect(analyser);
        analyser.connect(audioCtx.destination);
        spectrum = new Uint8Array(analyser.frequencyBinCount);
    }

    function bandEnergy([low, high]) {
        const binHz = audioCtx.sampleRate / analyser.fftSize;
        const first = Math.max(1, Math.round(low / binHz));
        const last = Math.round(high / binHz);
        let sum = 0;
        for (let i = first; i <= last; i++) sum += spectrum[i];
        return sum / ((last - first + 1) * 255);
    }

    tickers.push((t, dt) => {
        if (!analyser) return;
        analyser.getByteFrequencyData(spectrum);
        for (const name in bands) {
            const raw = bandEnergy(bands[name]);
            // measure each band against its own recent peak, so quiet and loud parts both move
            peak[name] = Math.max(raw, peak[name] - dt * 0.08, 0.2);
            const value = Math.pow(raw / peak[name], 2.2); // exaggerate the beat
            // jump up quickly, fall back gently
            level[name] = glide(level[name], value, value > level[name] ? 20 : 5, dt);
        }
    });

    // ===== AUDIO WAVES: smooth mirrored ribbons either side of the avatar =====
    const canvas = document.getElementById("waves");
    const pen = canvas.getContext("2d");
    const avatar = document.querySelector(".profile-img");
    const ribbons = [
        { band: "high", color: "128, 158, 255", width: 1.1, height: 0.62, cycles: 3.1, speed: 4.4, phase: 4.2 },
        { band: "mid",  color: "142, 196, 255", width: 1.5, height: 0.82, cycles: 2.2, speed: 3.4, phase: 2.1 },
        { band: "bass", color: "238, 245, 255", width: 2.2, height: 1.00, cycles: 1.5, speed: 2.6, phase: 0 }
    ];
    let wave = null;

    function sizeWaves() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height) return;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        pen.setTransform(ratio, 0, 0, ratio, 0, 0);
        const radius = avatar.offsetWidth / 2;
        wave = { width, height, inner: radius + 9, outer: Math.min(width / 2 - 2, radius + 160) };
    }

    tickers.push((t, dt) => {
        if (!wave || mainContent.classList.contains("hidden")) return;
        const { width, height, inner, outer } = wave;
        const middle = height / 2;
        pen.clearRect(0, 0, width, height);
        pen.lineCap = "round";
        pen.lineJoin = "round";

        for (const ribbon of ribbons) {
            const energy = level[ribbon.band];
            if (!reducedMotion) ribbon.phase += dt * ribbon.speed * (0.7 + energy * 1.4);
            const swing = (middle - 4) * ribbon.height * (0.14 + 1.05 * energy);

            for (const side of [-1, 1]) {
                const from = width / 2 + side * inner;
                const to = width / 2 + side * outer;
                const fade = pen.createLinearGradient(from, 0, to, 0);
                fade.addColorStop(0, `rgba(${ribbon.color}, 0.95)`);
                fade.addColorStop(0.55, `rgba(${ribbon.color}, 0.6)`);
                fade.addColorStop(1, `rgba(${ribbon.color}, 0)`);

                pen.beginPath();
                for (let i = 0; i <= 72; i++) {
                    const u = i / 72;
                    const envelope = Math.sin(Math.PI * u) * (1 - 0.45 * u);
                    const x = from + (to - from) * u;
                    const y = middle + Math.sin(u * ribbon.cycles * Math.PI * 2 - ribbon.phase) * swing * envelope;
                    if (i === 0) pen.moveTo(x, y);
                    else pen.lineTo(x, y);
                }
                pen.strokeStyle = fade;
                pen.globalAlpha = 0.16; // soft glow
                pen.lineWidth = ribbon.width * 4.5;
                pen.stroke();
                pen.globalAlpha = 1; // crisp line
                pen.lineWidth = ribbon.width;
                pen.stroke();
            }
        }
    });

    window.addEventListener("resize", sizeWaves);

    // ===== LANTERN: your cursor lights the way through the dark forest =====
    const veil = document.querySelector(".night-veil");
    const glow = document.querySelector(".night-glow");
    const orb = document.querySelector(".lantern-orb");
    const target = { x: window.innerWidth / 2, y: window.innerHeight * 0.38 };
    const light = { x: target.x, y: target.y };
    let lastInput = -10;

    function aim(x, y) {
        target.x = x;
        target.y = y;
        lastInput = performance.now() / 1000;
    }

    window.addEventListener("pointermove", (e) => {
        aim(e.clientX, e.clientY);
        if (e.pointerType === "mouse") orb.classList.add("on");
    }, { passive: true });
    window.addEventListener("pointerdown", (e) => aim(e.clientX, e.clientY), { passive: true });
    window.addEventListener("touchmove", (e) => aim(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    document.documentElement.addEventListener("mouseleave", () => orb.classList.remove("on"));
    // keyboard users: the light follows the focused link
    document.addEventListener("focusin", (e) => {
        if (!e.target.matches(":focus-visible")) return;
        const box = e.target.getBoundingClientRect();
        aim(box.left + box.width / 2, box.top + box.height / 2);
    });

    tickers.push((t, dt) => {
        // no cursor on a phone: the lantern wanders until you touch the screen
        if (touchScreen && !reducedMotion && t - lastInput > 3) {
            target.x = window.innerWidth * (0.5 + 0.34 * Math.sin(t * 0.37));
            target.y = window.innerHeight * (0.46 + 0.3 * Math.sin(t * 0.23 + 1.4));
        }
        const speed = reducedMotion ? 60 : touchScreen ? 3 : 8;
        light.x = glide(light.x, target.x, speed, dt);
        light.y = glide(light.y, target.y, speed, dt);

        // a slow breath, plus a small swell on the bass
        const size = reducedMotion ? 1
            : 1 + Math.sin(t * 1.3) * 0.015 + Math.sin(t * 3.1) * 0.006 + level.bass * 0.05;
        const pose = `translate3d(${light.x.toFixed(1)}px, ${light.y.toFixed(1)}px, 0) scale(${size.toFixed(4)})`;
        veil.style.transform = pose;
        glow.style.transform = pose;
        orb.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
    });

    // the light catches the glass of the card you're on (only that one, to stay smooth)
    document.querySelectorAll(".link-card").forEach((card) => {
        card.addEventListener("pointermove", (e) => {
            const box = card.getBoundingClientRect();
            card.style.setProperty("--lx", `${Math.round(e.clientX - box.left)}px`);
            card.style.setProperty("--ly", `${Math.round(e.clientY - box.top)}px`);
        }, { passive: true });
        card.addEventListener("pointerleave", () => {
            card.style.removeProperty("--lx");
            card.style.removeProperty("--ly");
        });
    });

    // ===== THE TITLE: one span per character so each can drift in on its own =====
    const title = document.querySelector(".intro-jp");
    const characters = [...title.textContent.trim()];
    title.setAttribute("role", "img"); // screen readers hear the whole phrase at once
    title.setAttribute("aria-label", characters.join(""));
    title.innerHTML = characters.map((c, i) =>
        `<span class="ch" style="--i:${i}" aria-hidden="true">` +
        `<span class="ch-mist"><span>${c}</span></span><span class="ch-sharp">${c}</span></span>`
    ).join("");
    // fetch the Japanese font now so it doesn't pop in halfway through
    if (document.fonts) document.fonts.load('900 1em "Noto Sans JP"', characters.join(""));

    // ===== THE JOURNEY: gate -> title -> links =====
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    function showScreen(screen) {
        screen.inert = false;
        screen.classList.remove("hidden");
        screen.classList.add("active");
    }

    function hideScreen(screen) {
        screen.inert = true;
        screen.classList.remove("active");
        screen.classList.add("hidden");
    }

    enterBtn.addEventListener("click", async () => {
        // 1. Play audio and fade it in
        bgMusic.volume = 0;
        bgMusic.play().catch((err) => console.warn("Audio autoplay blocked:", err));
        fadeInAudio(bgMusic, 2000); // the slider is still hidden, so leave it alone

        // 2. Start listening for the waves (needs the user gesture)
        initAnalyser();
        if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();

        // 3. Gate fades away, the title plays
        hideScreen(enterScreen);
        await wait(400);
        showScreen(introScreen);
        introScreen.classList.add("play");

        // 4. Links rise once the title has gone, so the two never compete for a frame
        await wait(INTRO_MS);
        showScreen(mainContent);
        sizeWaves();
        mainContent.classList.add("animate-in");
        volumeControl.inert = false;
        volumeControl.classList.add("active");
        await wait(900);
        hideScreen(introScreen);
    }, { once: true });

    // ===== END-OF-TRACK FADE OUT (smooth loop) =====
    bgMusic.addEventListener("timeupdate", () => {
        if (!isFinite(bgMusic.duration) || bgMusic.duration === 0) return;
        const remaining = bgMusic.duration - bgMusic.currentTime;

        // Loop restarted: fade back in to the user's volume
        if (endFadeActive && bgMusic.currentTime < FADE_OUT_SECONDS) {
            endFadeActive = false;
            bgMusic.volume = 0;
            fadeInAudio(bgMusic, 1500);
            return;
        }

        // Enter the fade-out window once per cycle
        if (!endFadeActive && remaining <= FADE_OUT_SECONDS && userVolume > 0) {
            endFadeActive = true;
            fadeOutAudio(bgMusic, remaining * 1000);
        }
    });

    function clearFade() {
        if (activeFadeInterval) {
            clearInterval(activeFadeInterval);
            activeFadeInterval = null;
        }
    }

    function fadeInAudio(audioObj, duration) {
        clearFade();
        const step = 10;
        const increment = userVolume / (duration / step);
        let currentVolume = 0;
        activeFadeInterval = setInterval(() => {
            currentVolume += increment;
            if (currentVolume >= userVolume) {
                audioObj.volume = userVolume;
                clearFade();
            } else {
                audioObj.volume = currentVolume;
            }
        }, step);
    }

    function fadeOutAudio(audioObj, duration) {
        clearFade();
        const step = 10;
        const startVol = audioObj.volume;
        const decrement = startVol / Math.max(1, duration / step);
        let currentVolume = startVol;
        activeFadeInterval = setInterval(() => {
            currentVolume -= decrement;
            if (currentVolume <= 0) {
                audioObj.volume = 0;
                clearFade();
            } else {
                audioObj.volume = currentVolume;
            }
        }, step);
    }

    // Volume Slider Interaction
    volumeSlider.addEventListener("input", (e) => {
        userVolume = parseFloat(e.target.value);
        bgMusic.volume = userVolume;
        updateVolumeIcon(userVolume);
    });

    // Mute/Unmute toggle
    volumeIcon.addEventListener("click", () => {
        if (userVolume > 0) {
            bgMusic.dataset.lastVolume = userVolume;
            userVolume = 0;
        } else {
            userVolume = parseFloat(bgMusic.dataset.lastVolume || "1");
        }
        bgMusic.volume = userVolume;
        volumeSlider.value = userVolume;
        updateVolumeIcon(userVolume);
    });

    function updateVolumeIcon(vol) {
        volumeIcon.className = "fa-solid";
        if (vol === 0) {
            volumeIcon.classList.add("fa-volume-xmark");
        } else if (vol < 0.5) {
            volumeIcon.classList.add("fa-volume-low");
        } else {
            volumeIcon.classList.add("fa-volume-high");
        }
    }
});
