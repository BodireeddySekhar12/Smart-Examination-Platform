// Test mock useExamTimer logic
let durationInMinutes = 20;
let endTime = null;
let onTimeUpRef = { current: () => console.log("Time is up!") };

const durationInSeconds = durationInMinutes * 60;
// Simulate endTime already past
endTime = Date.now() - 5000;

console.log("Starting interval...");
const interval = setInterval(() => {
    const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
    console.log("Remaining:", remaining);

    if (remaining <= 0) {
        clearInterval(interval);
        console.log("Cleared interval!");
        if (onTimeUpRef.current) onTimeUpRef.current();
    }
}, 1000);
