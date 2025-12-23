// Separate pools of images
const images = [];

for (let i = 1; i <= 200; i++) {
    images.push(`static/faces_database/face_${i}.jpg`);
}

const seenImages = new Set(); // Tracks seen images
const unseenImages = new Set(images); // Initially contains all images
const seenProbability = 0.3; // 30% chance to show a seen face

// Game state variables
let currentImage = "";
let score = 0;
let lives = 3;

// Select DOM elements
const faceElement = document.getElementById("face");
const seenButton = document.getElementById("seen-btn");
const newButton = document.getElementById("new-btn");
const messageElement = document.getElementById("message");
const scoreElement = document.createElement("p");
const livesElement = document.createElement("p");

// Add score and lives display to the page
messageElement.after(scoreElement, livesElement);
scoreElement.textContent = `Score: ${score}`;
livesElement.textContent = `Lives: ${lives}`;
scoreElement.id = "score";
livesElement.id = "lives";

// Function to reset seen and unseen images
function resetImages() {
    seenImages.clear(); // Clear the seen images
    unseenImages.clear(); // Clear the unseen images
    images.forEach(image => unseenImages.add(image)); // Re-add all images to unseenImages
}

// Function to get the next image
function getNextImage() {
    const showSeen = Math.random() < seenProbability; // Randomly decide seen vs unseen
    let nextImage;

    if (showSeen && seenImages.size > 0) {
        // Get a random image from seenImages
        const seenArray = Array.from(seenImages);
        nextImage = seenArray[Math.floor(Math.random() * seenArray.length)];
    } else if (unseenImages.size > 0) {
        // Get a random image from unseenImages
        const unseenArray = Array.from(unseenImages);
        nextImage = unseenArray[Math.floor(Math.random() * unseenArray.length)];

        // Remove it from unseenImages so it doesn't show up again as "unseen"
        unseenImages.delete(nextImage);

        // IMPORTANT: do NOT add it to seenImages yet.
        // That only happens after we evaluate the user's choice of 'seen' and 'unseen'
        // We need the 'seen' set unaltered to correctly evaluate the user's choice
    } else {
        // Fallback: If no unseen images, pick a random seen image
        const seenArray = Array.from(seenImages);
        nextImage = seenArray[Math.floor(Math.random() * seenArray.length)];
    }

    return nextImage;
}

// Function to load a new image
function loadNewImage() {
    if (lives > 0) {
        currentImage = getNextImage();
        faceElement.src = currentImage;
        messageElement.textContent = ""; // Clear feedback message
    } else {
        endGame();
    }
}

// Function to handle the end of the game
function endGame() {
    messageElement.textContent = "Game Over!";
    messageElement.style.color = "red";
    faceElement.style.display = "none"; // Hide the image
    seenButton.style.display = "none";  // Hide buttons
    newButton.style.display = "none";
    scoreElement.textContent = `Final Score: ${score}`;
    livesElement.textContent = ""; // Clear lives display
}

// Function to update score and lives display
function updateScoreAndLives() {
    scoreElement.textContent = `Score: ${score}`;
    livesElement.textContent = `Lives: ${lives}`;
}

// Add flash effect for feedback
function flashBackground(isCorrect) {
    if (isCorrect) {
        document.body.classList.add("correct-flash");
        setTimeout(() => document.body.classList.remove("correct-flash"), 500);
    } else {
        document.body.classList.add("wrong-flash");
        setTimeout(() => document.body.classList.remove("wrong-flash"), 500);
    }
}

// Event listener for the "Seen" button
seenButton.addEventListener("click", () => {
    const isCorrect = seenImages.has(currentImage);
    flashBackground(isCorrect);

    if (isCorrect) {
        score += 1;
    } else {
        lives -= 1;
        seenImages.add(currentImage);
    }

    updateScoreAndLives();
    loadNewImage();
});

// Event listener for the "New" button
newButton.addEventListener("click", () => {
    const isCorrect = !seenImages.has(currentImage);
    flashBackground(isCorrect);

    if (isCorrect) {
        score += 1;
        seenImages.add(currentImage);
    } else {
        lives -= 1;
    }

    updateScoreAndLives();
    loadNewImage();
});

// Reset images and load the first image on page load
resetImages();
loadNewImage();

