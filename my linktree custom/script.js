document.addEventListener("DOMContentLoaded", () => {
    const enterBtn = document.getElementById("enter-btn");
    const enterScreen = document.getElementById("enter-screen");
    const introScreen = document.getElementById("intro-screen");
    const mainContent = document.getElementById("main-content");
    const bgMusic = document.getElementById("bg-music");
    
    // Elements to animate
    const profileImg = document.querySelector(".profile-img");
    const bioSection = document.querySelector(".bio-section");
    const linksSection = document.querySelector(".links-section");

    // Start Experience
    enterBtn.addEventListener("click", () => {
        // 1. Play audio and fade it in
        bgMusic.volume = 0;
        bgMusic.play();
        fadeInAudio(bgMusic, 2000); // 2 seconds fade in

        // 2. Hide enter screen
        enterScreen.classList.remove("active");
        enterScreen.classList.add("hidden");

        // 3. Show intro screen and trigger text animation
        setTimeout(() => {
            introScreen.classList.remove("hidden");
            introScreen.classList.add("active", "play-anim");
        }, 500); // Wait half a sec before showing text

        // 4. Hide intro text and show main content
        setTimeout(() => {
            // Fade out intro text
            introScreen.classList.remove("active");
            introScreen.classList.add("hidden");

            // Show main content
            setTimeout(() => {
                mainContent.classList.remove("hidden");
                mainContent.classList.add("active");

                // Add classes to trigger CSS animations
                profileImg.classList.add("animate-in");
                bioSection.classList.add("animate-in");
                linksSection.classList.add("animate-in");
            }, 1000); // Wait for intro screen to fade out
        }, 4000); // Show intro text for 3.5 seconds
    });

    // Helper function to fade in audio
    function fadeInAudio(audioObj, duration) {
        const step = 10; // ms
        const increment = 1 / (duration / step);
        let currentVolume = 0;

        const fadeInterval = setInterval(() => {
            currentVolume += increment;
            if (currentVolume >= 1) {
                audioObj.volume = 1;
                clearInterval(fadeInterval);
            } else {
                audioObj.volume = currentVolume;
            }
        }, step);
    }
});
