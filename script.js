
const searchInput = document.getElementById("searchWord");
const searchBtn = document.getElementById("searchBtn");

const wordTitle = document.getElementById("wordTitle");
const pronunciation = document.getElementById("pronunciation");
const meaning = document.getElementById("meaning");
const example = document.getElementById("example");
const wordCategory = document.getElementById("word-category");
const audioBtn = document.getElementById("audioBtn");

const savedWordsList = document.getElementById("savedWordsList");
const saveWordBtn = document.getElementById("saveWordBtn");


let audioUrl = "";

// Search Word Function
async function searchWord() {
    const word = searchInput.value.trim().toLowerCase();

    // Empty input validation
    if (word === "") {
        wordTitle.textContent = "Please enter a word";
        pronunciation.textContent = "";
        meaning.textContent = "Enter an English word to search.";
        example.textContent = "";
        wordCategory.textContent = "";
        return;
    }

    // Loading state
    wordTitle.textContent = "Loading...";
    pronunciation.textContent = "Fetching pronunciation...";
    meaning.textContent = "Please wait...";
    example.textContent = "Loading example...";
    wordCategory.textContent = "...";

    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";

    try {
        // Fetch API data
        const response = await fetch(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`
        );

        // Check response
        if (!response.ok) {
            throw new Error("Word not found");
        }

        // Convert response to JSON
        const data = await response.json();

        // Get first word data
        const wordData = data[0];

        // Get pronunciation
        const phoneticData = wordData.phonetics.find(
            (item) => item.text
        );

        pronunciation.textContent =
            phoneticData?.text || "Pronunciation not available";

        // Get audio URL
        const audioData = wordData.phonetics.find(
            (item) => item.audio
        );

        audioUrl = audioData?.audio || "";

        // Get first meaning
        const meaningData = wordData.meanings[0];

        // Get first definition
        const definitionData = meaningData.definitions[0];

        // Display Word
        wordTitle.textContent = wordData.word;

        // Display Meaning
        meaning.textContent = definitionData.definition;

        // Display Example
        example.textContent =
            definitionData.example || "Example not available";

        // Display Part of Speech
        wordCategory.textContent = meaningData.partOfSpeech;

    } catch (error) {

        // Error state
        wordTitle.textContent = "Word Not Found";
        pronunciation.textContent = "";
        meaning.textContent =
            "Sorry, this word was not found. Please try another word.";
        example.textContent = "";
        wordCategory.textContent = "";

        audioUrl = "";

        console.error(error);

    } finally {

        // Reset button
        searchBtn.disabled = false;
        searchBtn.textContent = "Search Word";

    }
}


// Search button click
searchBtn.addEventListener("click", searchWord);


// Enter key search
searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchWord();
    }
});


// Audio pronunciation
// audioBtn.addEventListener("click", function () {
//     if (audioUrl) {
//         // API se available pronunciation audio play hoga
//         const audio = new Audio(audioUrl);
//         audio.play();
//     } else {
//         // Agar API audio available nahi hai
//         const word = wordTitle.textContent;

//         const speech = new SpeechSynthesisUtterance(word);
//         speech.lang = "en-US";

//         window.speechSynthesis.speak(speech);
//     }
// });
audioBtn.addEventListener("click", function () {

    const word = wordTitle.textContent.trim();

    if (
        word === "" ||
        word === "Loading..." ||
        word === "Word Not Found"
    ) {
        return;
    }

    // Stop previous speech
    window.speechSynthesis.cancel();

    // Create speech
    const speech = new SpeechSynthesisUtterance(word);

    // English language
    speech.lang = "en-US";

    // Normal speaking speed
    speech.rate = 0.9;

    // Play sound
    window.speechSynthesis.speak(speech);

});
let savedWords = JSON.parse(
    localStorage.getItem("savedWords")
) || [];

// Save words in LocalStorage
function storeWords() {
    localStorage.setItem("savedWords", JSON.stringify(savedWords));
}

// Display saved words
function displayWords() {

    savedWordsList.innerHTML = "";

    if (savedWords.length === 0) {
        savedWordsList.textContent = "No words saved yet. Search a word and click Save Word.";
        return;
    }

    const cards = savedWords.map((item, index) => {

        const card = document.createElement("div");
        card.className = "bg-[#151526] border border-white/10 rounded-xl p-5";

        const title = document.createElement("h3");
        title.className = "text-xl font-bold text-white";
        title.textContent = item.word;

        const meaningText = document.createElement("p");
        meaningText.className = "text-gray-400 mt-2";
        meaningText.textContent = item.meaning;

        const category = document.createElement("p");
        category.className = "text-purple-400 mt-2 text-sm";
        category.textContent = item.category || "Word";

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.dataset.delete = index;
        deleteBtn.className = "mt-4 bg-red-600 hover:bg-red-700 active:scale-95 text-white px-4 py-2 rounded-lg";

        card.append(title, meaningText, category, deleteBtn);

        return card;
    });

    savedWordsList.append(...cards);
}

// Save button click
saveWordBtn.addEventListener("click", function () {

    const word = wordTitle.textContent.trim();
    const wordMeaning = meaning.textContent.trim();
    const category = wordCategory.textContent.trim();

    if (
        !word ||
        word === "Beautiful" && wordMeaning === "" ||
        word === "Loading..." ||
        word === "Word Not Found" ||
        wordMeaning === "Enter an English word to search."
    ) {
        alert("Please search a valid word first.");
        return;
    }

    // Check duplicate word
    const existingWord = savedWords.find(
        item => item.word.toLowerCase() === word.toLowerCase()
    );

    if (existingWord) {
        alert("This word is already saved!");
        return;
    }

    savedWords.push({
        word: word,
        meaning: wordMeaning,
        category: category
    });

    storeWords();
    displayWords();
    updateProgress();

    alert("Word saved successfully!");
});

// Delete word using event delegation
savedWordsList.addEventListener("click", function (event) {

    const deleteBtn = event.target.closest("[data-delete]");

    if (!deleteBtn) return;

    const index = Number(deleteBtn.dataset.delete);

    savedWords = savedWords.filter(
        (item, i) => i !== index
    );

    storeWords();
    displayWords();
    updateProgress();
});


// ==================================
// PRACTICE QUIZ
// ==================================

const quizQuestion = document.getElementById("quizQuestion");
const quizOptions = document.getElementById("quizOptions");
const quizFeedback = document.getElementById("quizFeedback");
const startQuizBtn = document.getElementById("startQuizBtn");

let currentQuestion = null;
let quizAnswered = false;

let quizStats = JSON.parse(
    localStorage.getItem("quizStats")
) || {
    attempts: 0,
    correct: 0
};

// Start a new quiz question
function startQuiz() {

    if (savedWords.length < 2) {
        quizQuestion.textContent = "Please save at least 2 words to start the quiz.";
        quizOptions.innerHTML = "";
        quizFeedback.textContent = "";
        return;
    }

    quizAnswered = false;
    quizFeedback.textContent = "";
    quizOptions.innerHTML = "";

    const randomIndex = Math.floor(
        Math.random() * savedWords.length
    );

    currentQuestion = savedWords[randomIndex];

    quizQuestion.textContent =
        `What is the meaning of "${currentQuestion.word}"?`;

    // Get other word meanings as options
    const otherOptions = savedWords
        .filter(item => item.word !== currentQuestion.word)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

    const options = [...otherOptions, currentQuestion]
        .sort(() => Math.random() - 0.5);

    options.forEach(item => {

        const button = document.createElement("button");

        button.textContent = item.meaning;
        button.dataset.answer = item.word;

        button.className =
            "bg-[#25253a] hover:bg-purple-700 active:scale-95 text-white p-4 rounded-xl text-left";

        quizOptions.appendChild(button);
    });

    startQuizBtn.textContent = "Next Question";
}

// Check selected answer
quizOptions.addEventListener("click", function (event) {

    const selectedButton = event.target.closest("button");

    if (!selectedButton || quizAnswered || !currentQuestion) {
        return;
    }

    quizAnswered = true;

    quizStats.attempts++;

    if (selectedButton.dataset.answer === currentQuestion.word) {

        quizStats.correct++;
        quizFeedback.textContent = "Correct Answer! Well done.";
        quizFeedback.className = "mt-4 text-green-400";

    } else {

        quizFeedback.textContent =
            `Wrong Answer! Correct meaning: ${currentQuestion.meaning}`;

        quizFeedback.className = "mt-4 text-red-400";
    }

    // Disable all options after answer
    const buttons = quizOptions.querySelectorAll("button");

    buttons.forEach(button => {
        button.disabled = true;
        button.classList.add("opacity-60");
    });

    localStorage.setItem("quizStats", JSON.stringify(quizStats));

    updateProgress();
});
startQuizBtn.addEventListener("click", startQuiz);
// ==================================
// TRACK PROGRESS
// ==================================
const totalWords = document.getElementById("totalWords");
const totalAttempts = document.getElementById("totalAttempts");
const accuracy = document.getElementById("accuracy");

function updateProgress() {
    totalWords.textContent = savedWords.length;
    totalAttempts.textContent = quizStats.attempts;
    const percentage = quizStats.attempts > 0
        ? Math.round(
            (quizStats.correct / quizStats.attempts) * 100
        )
        : 0;

    accuracy.textContent = percentage + "%";
}
displayWords();
updateProgress();



document.addEventListener("DOMContentLoaded", function () {

    const vocabularySection = document.getElementById("my-words");
    const quizSection = document.getElementById("quiz");
    const statsSection = document.getElementById("stats");

    // Hide all three sections
    function hideAllSections() {
        vocabularySection.classList.add("hidden");
        quizSection.classList.add("hidden");
        statsSection.classList.add("hidden");
    }

    // Show selected section
    function showSection(section) {
        hideAllSections();

        section.classList.remove("hidden");

        section.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    // Explore Words
    document.querySelectorAll('a[href="#my-words"]').forEach(function (link) {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            showSection(vocabularySection);
        });
    });

    // Start Quiz
    document.querySelectorAll('a[href="#quiz"]').forEach(function (link) {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            showSection(quizSection);
        });
    });

    // View Progress
    document.querySelectorAll('a[href="#stats"]').forEach(function (link) {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            showSection(statsSection);
        });
    });

    console.log("Navigation is working!");
});
// MY PROFILE FUNCTION
(function () {

    const btn = document.getElementById("profileBtn");
    const panel = document.getElementById("profilePanel");
    const overlay = document.getElementById("profileOverlay");
    const closeBtn = document.getElementById("closeProfile");

    if (!btn || !panel || !overlay || !closeBtn) {
        console.log("Profile HTML elements missing!");
        return;
    }

    function openProfile() {

        // Update profile statistics
        document.getElementById("profileWords").textContent =
            document.getElementById("totalWords")?.textContent || "0";

        document.getElementById("profileAttempts").textContent =
            document.getElementById("totalAttempts")?.textContent || "0";

        document.getElementById("profileAccuracy").textContent =
            document.getElementById("accuracy")?.textContent || "0%";

        overlay.classList.remove("hidden");
        panel.classList.remove("translate-x-full");
    }

    function hideProfile() {
        panel.classList.add("translate-x-full");
        overlay.classList.add("hidden");
    }

    btn.addEventListener("click", openProfile);
    closeBtn.addEventListener("click", hideProfile);
    overlay.addEventListener("click", hideProfile);

})();