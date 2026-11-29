const API = "https://api.alquran.cloud/v1";

const surahSelect = document.getElementById("surahSelect");

// =====================================
// QURAN READER
// =====================================

async function loadSurahList() {
    try {
        const response = await fetch(API + "/surah");

        if (!response.ok) {
            throw new Error("Unable to connect.");
        }

        const result = await response.json();

        surahSelect.innerHTML =
            '<option value="">Select a Surah</option>';

        result.data.forEach(function(surah) {
            const option = document.createElement("option");

            option.value = surah.number;

            option.textContent =
                surah.number + ". " +
                surah.englishName + " — " +
                surah.name;

            surahSelect.appendChild(option);
        });

    } catch (error) {
        surahSelect.innerHTML =
            '<option value="">Could not load Surahs</option>';

        console.error("Surah list error:", error);
    }
}


async function loadSurah() {

    const number = surahSelect.value;

    const quranText = document.getElementById("quranText");
    const surahInfo = document.getElementById("surahInfo");

    if (!number) {
        alert("Please select a Surah.");
        return;
    }

    quranText.textContent = "Loading Qur'an verses...";

    try {

        const arabicResponse = await fetch(
            API + "/surah/" + number + "/quran-uthmani"
        );

        const englishResponse = await fetch(
            API + "/surah/" + number + "/en.sahih"
        );

        if (!arabicResponse.ok || !englishResponse.ok) {
            throw new Error("Unable to retrieve Surah.");
        }

        const arabicData = await arabicResponse.json();
        const englishData = await englishResponse.json();

        const arabic = arabicData.data;
        const english = englishData.data;

        if (
            !arabic || !english ||
            !arabic.ayahs || !english.ayahs ||
            arabic.ayahs.length !== english.ayahs.length
        ) {
            throw new Error("Verse data does not match.");
        }

        surahInfo.innerHTML =
            "<h3>" + arabic.name + "</h3>" +
            "<p>" + arabic.englishName + "</p>" +
            "<small>" + arabic.numberOfAyahs + " Ayahs</small>";

        quranText.innerHTML = "";

        const bismillah =
            "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ";

        if (number !== "1" && number !== "9") {

            const bismillahElement = document.createElement("p");

            bismillahElement.className =
                "ayah-arabic bismillah";

            bismillahElement.style.textAlign = "center";
            bismillahElement.textContent = bismillah;

            quranText.appendChild(bismillahElement);
        }

        arabic.ayahs.forEach(function(ayah, index) {

            const card = document.createElement("div");
            card.className = "ayah-card";

            const arabicVerse = document.createElement("p");
            arabicVerse.className = "ayah-arabic";

            let verseText = ayah.text;

            if (index === 0 && number !== "1" && number !== "9") {

                const normalizedVerse = verseText
                    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
                    .replace(/[ٱأإآ]/g, "ا")
                    .trim();

                const normalizedBismillah = bismillah
                    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
                    .replace(/[ٱأإآ]/g, "ا")
                    .trim();

                if (normalizedVerse.startsWith(normalizedBismillah)) {
                    verseText = verseText
                        .trim()
                        .split(/\s+/)
                        .slice(4)
                        .join(" ");
                }
            }

            arabicVerse.textContent = verseText;

            const ayahNumber = document.createElement("span");
            ayahNumber.className = "ayah-number";
            ayahNumber.textContent = " ۞ " + ayah.numberInSurah;

            arabicVerse.appendChild(ayahNumber);

            const translation = document.createElement("p");
            translation.className = "ayah-translation";
            translation.textContent = english.ayahs[index].text;

            card.appendChild(arabicVerse);
            card.appendChild(translation);

            quranText.appendChild(card);
        });

        document.getElementById("quran").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {

        quranText.textContent =
            "Unable to load Surah. Please try again.";

        console.error("Quran error:", error);
    }
}


async function startLearning() {
    document.getElementById("quran").scrollIntoView({
        behavior: "smooth"
    });
}


async function exploreQuran() {
    document.getElementById("quran").scrollIntoView({
        behavior: "smooth"
    });
}


// =====================================
// HIFZ ACADEMY
// INDIVIDUAL AYAH + MUSHAF PAGE
// =====================================

const hifzSurahSelect = document.getElementById("hifzSurah");
const hifzArabic = document.getElementById("hifzArabic");
const hifzTranslation = document.getElementById("hifzTranslation");
const hifzCounter = document.getElementById("hifzCounter");
const hifzStatus = document.getElementById("hifzStatus");
const revealBtn = document.getElementById("revealBtn");
const memorizedBtn = document.getElementById("memorizedBtn");
const audioPlayer = document.getElementById("hifzAudio");

const hifzMode = document.getElementById("hifzMode");
const hifzSurahGroup = document.getElementById("hifzSurahGroup");
const hifzPageGroup = document.getElementById("hifzPageGroup");
const hifzPageInput = document.getElementById("hifzPage");

let hifzAyahs = [];
let currentHifzAyah = 0;
let isHifzRevealed = true;
let currentHifzSurah = null;
let currentHifzPage = null;
let currentHifzMode = "ayah";


// =====================================
// CHANGE HIFZ MODE
// =====================================

function changeHifzMode() {

    currentHifzMode = hifzMode.value;

    hifzSurahGroup.style.display =
        currentHifzMode === "ayah" ? "block" : "none";

    hifzPageGroup.style.display =
        currentHifzMode === "page" ? "block" : "none";

    hifzAyahs = [];

    hifzArabic.textContent = "Choose your memorisation mode.";
    hifzTranslation.textContent = "";
    hifzCounter.textContent = "";
    hifzStatus.textContent = "";

    if (audioPlayer) {
        audioPlayer.pause();
        audioPlayer.removeAttribute("src");
    }
}


// =====================================
// LOAD SURAH LIST
// =====================================

async function loadHifzSurahList() {

    try {

        const response = await fetch(API + "/surah");

        if (!response.ok) {
            throw new Error("Unable to load Surahs.");
        }

        const result = await response.json();

        hifzSurahSelect.innerHTML =
            '<option value="">Select a Surah</option>';

        result.data.forEach(function(surah) {

            const option = document.createElement("option");

            option.value = surah.number;

            option.textContent =
                surah.number + ". " +
                surah.englishName + " — " +
                surah.name;

            hifzSurahSelect.appendChild(option);

        });

    } catch (error) {

        hifzSurahSelect.innerHTML =
            '<option value="">Could not load Surahs</option>';

        console.error("Hifz Surah error:", error);
    }
}


// =====================================
// LOAD INDIVIDUAL SURAH
// =====================================

async function loadHifzSurah() {

    const number = hifzSurahSelect.value;

    if (!number) return;

    currentHifzMode = "ayah";

    hifzArabic.textContent = "Loading Ayahs...";
    hifzTranslation.textContent = "Please wait...";
    hifzCounter.textContent = "";

    if (audioPlayer) {
        audioPlayer.pause();
        audioPlayer.removeAttribute("src");
    }

    try {

        const responses = await Promise.all([

            fetch(`${API}/surah/${number}/quran-uthmani`),

            fetch(`${API}/surah/${number}/en.sahih`),

            fetch(`${API}/surah/${number}/ar.alafasy`)

        ]);

        if (responses.some(response => !response.ok)) {
            throw new Error("Unable to load Surah.");
        }

        const arabicData = await responses[0].json();
        const englishData = await responses[1].json();
        const audioData = await responses[2].json();

        const arabic = arabicData.data.ayahs;
        const english = englishData.data.ayahs;
        const audio = audioData.data.ayahs;

        if (
            arabic.length !== english.length ||
            arabic.length !== audio.length
        ) {
            throw new Error("Ayah data does not match.");
        }

        currentHifzSurah = number;
        currentHifzPage = null;

        hifzAyahs = arabic.map(function(ayah, index) {

            return {
                arabic: ayah.text,
                translation: english[index].text,
                audio: audio[index].audio,
                number: ayah.numberInSurah,
                surahName: arabicData.data.englishName
            };

        });

        currentHifzAyah = 0;

        showHifzAyah();

    } catch (error) {

        hifzArabic.textContent = "Unable to load Ayahs.";
        hifzTranslation.textContent = "Please try again.";
        hifzCounter.textContent = "Loading failed.";

        console.error("Hifz error:", error);
    }
}


// =====================================
// LOAD MUSHAF PAGE
// =====================================

async function loadHifzPage() {

    const page = Number(hifzPageInput.value);

    if (!Number.isInteger(page) || page < 1 || page > 604) {
        alert("Please enter a valid Mushaf page between 1 and 604.");
        return;
    }

    hifzArabic.textContent = "Loading Mushaf Page...";
    hifzTranslation.textContent = "Please wait...";
    hifzCounter.textContent = "";

    if (audioPlayer) {
        audioPlayer.pause();
        audioPlayer.removeAttribute("src");
    }

    try {

        const responses = await Promise.all([

            fetch(`${API}/page/${page}/quran-uthmani`),

            fetch(`${API}/page/${page}/en.sahih`),

            fetch(`${API}/page/${page}/ar.alafasy`)

        ]);

        if (responses.some(response => !response.ok)) {
            throw new Error("Unable to load Mushaf page.");
        }

        const arabicData = await responses[0].json();
        const englishData = await responses[1].json();
        const audioData = await responses[2].json();

        const arabic = arabicData.data.ayahs;
        const english = englishData.data.ayahs;
        const audio = audioData.data.ayahs;

        if (
            arabic.length !== english.length ||
            arabic.length !== audio.length
        ) {
            throw new Error("Page data does not match.");
        }

        hifzAyahs = arabic.map(function(ayah, index) {

            if (
                ayah.number !== english[index].number ||
                ayah.number !== audio[index].number
            ) {
                throw new Error("Ayah numbering does not match.");
            }

            return {
                arabic: ayah.text,
                translation: english[index].text,
                audio: audio[index].audio,
                number: ayah.numberInSurah,
                globalNumber: ayah.number,
                surahName: ayah.surah.englishName,
                arabicSurahName: ayah.surah.name
            };

        });

        currentHifzPage = page;
        currentHifzSurah = null;
        currentHifzAyah = 0;

        showHifzAyah();

    } catch (error) {

        hifzArabic.textContent = "Unable to load this page.";
        hifzTranslation.textContent =
            "Please check your connection and try again.";

        hifzCounter.textContent = "Loading failed.";

        console.error("Hifz page error:", error);
    }
}


// =====================================
// SAVED PROGRESS
// =====================================

function getHifzProgress() {

    try {

        return JSON.parse(
            localStorage.getItem("quranAIHifzProgress") || "{}"
        );

    } catch (error) {

        return {};
    }
}


// =====================================
// DISPLAY AYAH OR PAGE
// =====================================

function showHifzAyah() {

    if (!hifzAyahs.length) return;

    const ayah = hifzAyahs[currentHifzAyah];

    if (audioPlayer) {
        audioPlayer.pause();
        audioPlayer.src = ayah.audio;
        audioPlayer.load();
    }

    const progress = getHifzProgress();

    if (currentHifzMode === "page") {

        const pageMemorised =
            Array.isArray(progress.pages) &&
            progress.pages.includes(currentHifzPage);

        hifzArabic.innerHTML = "";

        hifzTranslation.innerHTML = "";

        hifzAyahs.forEach(function(item) {

            const arabicLine = document.createElement("p");

            arabicLine.className = "hifz-arabic";

            arabicLine.textContent =
                item.arabic + " ۝ " + item.number +
                " (" + item.surahName + ")";

            hifzArabic.appendChild(arabicLine);

            const translationLine = document.createElement("p");

            translationLine.textContent =
                item.surahName + " " +
                item.number + ". " +
                item.translation;

            hifzTranslation.appendChild(translationLine);

        });

        hifzCounter.textContent =
            "Mushaf Page " + currentHifzPage +
            " — " + hifzAyahs.length + " Ayahs";

        hifzStatus.textContent =
            pageMemorised
            ? "✓ This page is memorised."
            : "This page is not yet marked as memorised.";

        memorizedBtn.textContent =
            pageMemorised
            ? "✓ Page Memorised"
            : "✓ Mark Entire Page as Memorised";

        revealBtn.textContent = "Hide Page";

        isHifzRevealed = true;

        return;
    }


    // INDIVIDUAL AYAH MODE

    hifzArabic.textContent = ayah.arabic;
    hifzTranslation.textContent = ayah.translation;

    isHifzRevealed = true;

    revealBtn.textContent = "Hide Ayah";

    const memorized =
        progress[currentHifzSurah] || [];

    hifzCounter.textContent =
        "Ayah " + ayah.number +
        " of " + hifzAyahs.length;

    hifzStatus.textContent =
        memorized.length + " of " +
        hifzAyahs.length + " Ayahs memorised";

    memorizedBtn.textContent =
        memorized.includes(ayah.number)
        ? "✓ Memorised"
        : "✓ Mark as Memorised";
}


// =====================================
// HIDE OR REVEAL
// =====================================

function revealHifzAyah() {

    if (!hifzAyahs.length) {
        alert("Please load a Surah or Mushaf page first.");
        return;
    }

    if (isHifzRevealed) {

        hifzArabic.textContent = "••••••••••••••";

        hifzTranslation.textContent =
            "Try to remember the Qur'an.";

        revealBtn.textContent =
            currentHifzMode === "page"
            ? "Reveal Page"
            : "Reveal Ayah";

        isHifzRevealed = false;

    } else {

        showHifzAyah();
    }
}


// =====================================
// NEXT AYAH
// =====================================

function nextHifzAyah() {

    if (!hifzAyahs.length) {
        alert("Please load a Surah or page first.");
        return;
    }

    if (currentHifzAyah < hifzAyahs.length - 1) {

        currentHifzAyah++;

        showHifzAyah();

    } else {

        alert("You have reached the end.");
    }
}


// =====================================
// PREVIOUS AYAH
// =====================================

function previousHifzAyah() {

    if (!hifzAyahs.length) {
        alert("Please load a Surah or page first.");
        return;
    }

    if (currentHifzAyah > 0) {

        currentHifzAyah--;

        showHifzAyah();

    } else {

        alert("This is the beginning.");
    }
}


// =====================================
// MARK AYAH OR PAGE AS MEMORISED
// =====================================

function markHifzMemorized() {

    if (!hifzAyahs.length) {
        alert("Please load a Surah or page first.");
        return;
    }

    const progress = getHifzProgress();

    if (currentHifzMode === "page") {

        if (!Array.isArray(progress.pages)) {
            progress.pages = [];
        }

        const index =
            progress.pages.indexOf(currentHifzPage);

        if (index === -1) {
            progress.pages.push(currentHifzPage);
        } else {
            progress.pages.splice(index, 1);
        }

    } else {

        if (!Array.isArray(progress[currentHifzSurah])) {
            progress[currentHifzSurah] = [];
        }

        const memorized = progress[currentHifzSurah];

        const ayahNumber =
            hifzAyahs[currentHifzAyah].number;

        const index = memorized.indexOf(ayahNumber);

        if (index === -1) {
            memorized.push(ayahNumber);
        } else {
            memorized.splice(index, 1);
        }
    }

    try {

        localStorage.setItem(
            "quranAIHifzProgress",
            JSON.stringify(progress)
        );

    } catch (error) {

        alert("Unable to save progress on this device.");
    }

    showHifzAyah();
}


// =====================================
// REPEAT AUDIO
// =====================================

function repeatHifzAudio() {

    if (!audioPlayer || !audioPlayer.src) {
        alert("Please load a Surah or page first.");
        return;
    }

    audioPlayer.currentTime = 0;

    audioPlayer.play().catch(function(error) {
        console.error("Audio playback error:", error);
    });
}


// =====================================
// INITIALISE HIFZ
// =====================================

hifzSurahSelect.addEventListener("change", loadHifzSurah);

loadHifzSurahList();
// =====================================
// QURAN AI RECITATION STUDIO
// =====================================

const recitationMode = document.getElementById("recitationMode");
const recitationSurah = document.getElementById("recitationSurah");
const recitationPage = document.getElementById("recitationPage");
const recitationAyah = document.getElementById("recitationAyah");

const recitationSurahGroup = document.getElementById("recitationSurahGroup");
const recitationPageGroup = document.getElementById("recitationPageGroup");
const recitationAyahGroup = document.getElementById("recitationAyahGroup");

const recitationTitle = document.getElementById("recitationTitle");
const recitationArabic = document.getElementById("recitationArabic");
const recitationTranslation = document.getElementById("recitationTranslation");

const recitationTranscript = document.getElementById("recitationTranscript");
const recitationFeedback = document.getElementById("recitationFeedback");

const startRecitationBtn = document.getElementById("startRecitationBtn");
const stopRecitationBtn = document.getElementById("stopRecitationBtn");

let recitationRecognition = null;
let recognisedText = "";
let recitationTarget = "";


// Load Surah list
async function loadRecitationSurahList() {

    try {
        const response = await fetch(`${API}/surah`);
        const result = await response.json();

        recitationSurah.innerHTML = "";

        result.data.forEach(surah => {

            const option = document.createElement("option");

            option.value = surah.number;

            option.textContent =
                `${surah.number}. ${surah.englishName} — ${surah.name}`;

            recitationSurah.appendChild(option);

        });

    } catch (error) {

        recitationSurah.innerHTML =
            '<option value="">Unable to load Surahs</option>';

    }
}


// Change reading mode
function changeRecitationMode() {

    const mode = recitationMode.value;

    recitationSurahGroup.style.display =
        mode === "page" ? "none" : "block";

    recitationPageGroup.style.display =
        mode === "page" ? "block" : "none";

    recitationAyahGroup.style.display =
        mode === "ayah" ? "block" : "none";

}


// Display Qur'an verses
function displayRecitationVerses(arabicAyahs, englishAyahs, title) {

    if (!arabicAyahs || !arabicAyahs.length) {
        recitationFeedback.textContent = "No verses found.";
        return;
    }

    recitationTarget = arabicAyahs.map(ayah => ayah.text).join(" ");

    recitationTitle.textContent = title;

    recitationArabic.innerHTML = "";

    recitationTranslation.innerHTML = "";

    arabicAyahs.forEach((ayah, index) => {

        const arabicLine = document.createElement("p");

        arabicLine.className = "hifz-arabic";

        arabicLine.textContent =
            `${ayah.text} ۝`;

        recitationArabic.appendChild(arabicLine);


        const englishLine = document.createElement("p");

        englishLine.textContent =
            `${index + 1}. ${englishAyahs[index].text}`;

        recitationTranslation.appendChild(englishLine);

    });

    recitationTranscript.textContent =
        "Your recognised words will appear here.";

    recitationFeedback.textContent =
        "Your reading is ready. Press Start Recitation.";

}


// Load selected reading
async function loadRecitationContent() {

    const mode = recitationMode.value;

    recitationArabic.textContent = "Loading Qur'an...";
    recitationTranslation.textContent = "";

    try {

        let arabicResult;
        let englishResult;
        let title = "";


        // FULL SURAH
        if (mode === "surah") {

            const number = recitationSurah.value;

            if (!number) {
                alert("Please choose a Surah.");
                return;
            }

            const responses = await Promise.all([

                fetch(`${API}/surah/${number}/quran-uthmani`),

                fetch(`${API}/surah/${number}/en.sahih`)

            ]);

            arabicResult = await responses[0].json();
            englishResult = await responses[1].json();

            title = arabicResult.data.englishName;


        }


        // MUSHAF PAGE
        else if (mode === "page") {

            const page = Number(recitationPage.value);

            if (!page || page < 1 || page > 604) {

                alert("Enter a valid Mushaf page between 1 and 604.");

                return;

            }

            const responses = await Promise.all([

                fetch(`${API}/page/${page}/quran-uthmani`),

                fetch(`${API}/page/${page}/en.sahih`)

            ]);

            arabicResult = await responses[0].json();
            englishResult = await responses[1].json();

            title = `Mushaf Page ${page}`;

        }


        // INDIVIDUAL AYAH
        else if (mode === "ayah") {

            const number = recitationSurah.value;
            const ayahNumber = Number(recitationAyah.value);

            if (!number || !ayahNumber || ayahNumber < 1) {

                alert("Choose a Surah and enter a valid Ayah number.");

                return;

            }

            const responses = await Promise.all([

                fetch(`${API}/surah/${number}/quran-uthmani`),

                fetch(`${API}/surah/${number}/en.sahih`)

            ]);

            arabicResult = await responses[0].json();
            englishResult = await responses[1].json();

            if (ayahNumber > arabicResult.data.ayahs.length) {

                alert("This Ayah does not exist in the selected Surah.");

                return;

            }

            arabicResult.data.ayahs = [
                arabicResult.data.ayahs[ayahNumber - 1]
            ];

            englishResult.data.ayahs = [
                englishResult.data.ayahs[ayahNumber - 1]
            ];

            title =
                `${arabicResult.data.englishName} — Ayah ${ayahNumber}`;

        }


        displayRecitationVerses(
            arabicResult.data.ayahs,
            englishResult.data.ayahs,
            title
        );

    } catch (error) {

        console.error(error);

        recitationArabic.textContent =
            "Unable to load Qur'an. Please try again.";

        recitationFeedback.textContent =
            "Check your internet connection.";

    }

}


// =====================================
// MICROPHONE RECITATION
// =====================================

function startRecitation() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

        recitationFeedback.textContent =
            "Speech recognition is not supported. Try Chrome on your Chromebook.";

        return;

    }

    if (!recitationTarget) {

        recitationFeedback.textContent =
            "Please load your Qur'an reading first.";

        return;

    }

    recitationRecognition = new SpeechRecognition();

    recitationRecognition.lang = "ar-SA";
    recitationRecognition.continuous = true;
    recitationRecognition.interimResults = true;

    recognisedText = "";

    recitationRecognition.onstart = function () {

        startRecitationBtn.disabled = true;
        stopRecitationBtn.disabled = false;

        recitationFeedback.textContent =
            "Listening... Begin your recitation.";

    };


    recitationRecognition.onresult = function (event) {

        let text = "";

        for (let i = 0; i < event.results.length; i++) {

            text += event.results[i][0].transcript + " ";

        }

        recognisedText = text.trim();

        recitationTranscript.textContent =
            recognisedText;

    };


    recitationRecognition.onerror = function (event) {

        recitationFeedback.textContent =
            "Recognition error: " + event.error;

    };


    recitationRecognition.onend = function () {

        startRecitationBtn.disabled = false;
        stopRecitationBtn.disabled = true;

        if (recognisedText) {

            recitationFeedback.textContent =
                "Recitation captured. Compare the recognised words with the displayed Qur'an. Speech recognition may make mistakes and does not evaluate Tajweed.";

        }

    };


    try {

        recitationRecognition.start();

    } catch (error) {

        recitationFeedback.textContent =
            "Could not start microphone. Please try again.";

    }

}


// Stop microphone
function stopRecitation() {

    if (recitationRecognition) {

        recitationRecognition.stop();

    }

}


// Initialise Recitation Studio
changeRecitationMode();
loadRecitationSurahList();
