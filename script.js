// Free quote APIs
const QUOTE_APIS = [
    'https://api.quotable.io/random',
    'https://zenquotes.io/api/random',
    'https://type.fit/api/quotes'
];

// Fallback quotes in case APIs fail
const fallbackQuotes = [
    {
        text: "The only way to do great work is to love what you do.",
        author: "Steve Jobs"
    },
    {
        text: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        author: "Winston Churchill"
    },
    {
        text: "The future belongs to those who believe in the beauty of their dreams.",
        author: "Eleanor Roosevelt"
    }
];

// DOM elements
const quoteText = document.getElementById('typing-text');
const quoteAuthor = document.getElementById('quote-author');
const newQuoteBtn = document.getElementById('new-quote-btn');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const progressFill = document.getElementById('progress-fill');
const countdownElement = document.getElementById('countdown');

// Variables
let currentQuote = null;
let autoRefreshInterval;
let countdownInterval;
let countdown = 10;
let isTyping = false;
let currentApiIndex = 0;

// Initialize the app
function init() {
    loadTheme();
    fetchAndDisplayQuote();
    startAutoRefresh();
    setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
    newQuoteBtn.addEventListener('click', () => {
        if (!isTyping) {
            fetchAndDisplayQuote();
            resetTimer();
        }
    });

    themeToggle.addEventListener('click', toggleTheme);
}

// Fetch quote from free APIs
async function fetchQuote() {
    try {
        // Try different APIs in sequence
        for (let i = 0; i < QUOTE_APIS.length; i++) {
            const apiIndex = (currentApiIndex + i) % QUOTE_APIS.length;
            const apiUrl = QUOTE_APIS[apiIndex];
            
            try {
                const response = await fetch(apiUrl);
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                
                const data = await response.json();
                let quote = null;
                
                // Parse different API response formats
                if (apiUrl.includes('quotable.io')) {
                    quote = {
                        text: data.content,
                        author: data.author || 'Unknown'
                    };
                } else if (apiUrl.includes('zenquotes.io')) {
                    quote = {
                        text: data[0].q,
                        author: data[0].a || 'Unknown'
                    };
                } else if (apiUrl.includes('type.fit')) {
                    const randomQuote = data[Math.floor(Math.random() * data.length)];
                    quote = {
                        text: randomQuote.text,
                        author: randomQuote.author || 'Unknown'
                    };
                }
                
                if (quote && quote.text && quote.text.length < 200) {
                    currentApiIndex = apiIndex; // Remember working API
                    return quote;
                }
            } catch (error) {
                console.log(`API ${apiIndex} failed:`, error.message);
                continue; // Try next API
            }
        }
        
        // If all APIs fail, use fallback quotes
        throw new Error('All APIs failed');
        
    } catch (error) {
        console.log('Using fallback quotes:', error.message);
        return getRandomFallbackQuote();
    }
}

// Get random fallback quote
function getRandomFallbackQuote() {
    const randomIndex = Math.floor(Math.random() * fallbackQuotes.length);
    return fallbackQuotes[randomIndex];
}

// Fetch and display quote
async function fetchAndDisplayQuote() {
    try {
        // Show loading state
        quoteText.textContent = 'Loading...';
        quoteAuthor.textContent = '';
        
        const quote = await fetchQuote();
        currentQuote = quote;
        
        // Clear loading and start typing animation
        quoteText.textContent = '';
        quoteAuthor.textContent = '';
        
        isTyping = true;
        typeText(quote.text, quoteText, () => {
            // After quote is typed, show author
            setTimeout(() => {
                typeText(quote.author, quoteAuthor, () => {
                    isTyping = false;
                });
            }, 500);
        });
        
    } catch (error) {
        console.error('Error fetching quote:', error);
        // Show error message
        quoteText.textContent = 'Unable to load quote. Please try again.';
        quoteAuthor.textContent = '';
        isTyping = false;
    }
}

// Type text with animation
function typeText(text, element, callback) {
    let index = 0;
    element.textContent = '';
    
    function type() {
        if (index < text.length) {
            element.textContent += text.charAt(index);
            index++;
            setTimeout(type, 50); // Adjust speed here
        } else {
            if (callback) callback();
        }
    }
    
    type();
}

// Start auto-refresh timer
function startAutoRefresh() {
    autoRefreshInterval = setInterval(() => {
        if (!isTyping) {
            fetchAndDisplayQuote();
            resetTimer();
        }
    }, 10000); // 10 seconds
}

// Reset and start countdown timer
function resetTimer() {
    countdown = 10;
    updateProgressBar();
    
    // Clear existing countdown
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }
    
    // Start new countdown
    countdownInterval = setInterval(() => {
        countdown--;
        updateProgressBar();
        
        if (countdown <= 0) {
            clearInterval(countdownInterval);
        }
    }, 1000);
}

// Update progress bar and countdown
function updateProgressBar() {
    const progress = (countdown / 10) * 100;
    progressFill.style.width = `${progress}%`;
    countdownElement.textContent = countdown;
}

// Theme management
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    themeIcon.textContent = theme === 'light' ? '🌙' : '☀️';
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Handle visibility change to pause timer when tab is not active
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (countdownInterval) clearInterval(countdownInterval);
        if (autoRefreshInterval) clearInterval(autoRefreshInterval);
    } else {
        if (countdownInterval) clearInterval(countdownInterval);
        resetTimer();
        startAutoRefresh();
    }
});




