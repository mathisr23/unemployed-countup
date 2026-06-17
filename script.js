// Date de début : 30 août 2024 à 16:00
const startDate = new Date('2024-08-30T16:00:00');

function computeElapsed() {
    const now = new Date();

    let years = now.getFullYear() - startDate.getFullYear();
    let months = now.getMonth() - startDate.getMonth();
    if (months < 0) {
        years--;
        months += 12;
    }

    let days = now.getDate() - startDate.getDate();
    if (days < 0) {
        months--;
        if (months < 0) {
            years--;
            months += 12;
        }
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
    }

    let hours = now.getHours() - startDate.getHours();
    if (hours < 0) {
        days--;
        hours += 24;
    }

    let minutes = now.getMinutes() - startDate.getMinutes();
    if (minutes < 0) {
        hours--;
        minutes += 60;
        if (hours < 0) {
            days--;
            hours += 24;
        }
    }

    let seconds = now.getSeconds() - startDate.getSeconds();
    if (seconds < 0) {
        minutes--;
        seconds += 60;
        if (minutes < 0) {
            hours--;
            minutes += 60;
            if (hours < 0) {
                days--;
                hours += 24;
            }
        }
    }

    return { years, months, days, hours, minutes, seconds };
}

function formatDuration({ years, months }) {
    const parts = [];
    if (years > 0) parts.push(`${years} an${years > 1 ? 's' : ''}`);
    if (months > 0) parts.push(`${months} mois`);
    if (parts.length === 0) return 'moins d\'un mois';
    return parts.join(' et ');
}

function updateCounter() {
    const { years, months, days, hours, minutes, seconds } = computeElapsed();

    document.getElementById('years').textContent = years;
    document.getElementById('months').textContent = months;
    document.getElementById('days').textContent = days;
    document.getElementById('hours').textContent = hours;
    document.getElementById('minutes').textContent = minutes;
    document.getElementById('seconds').textContent = seconds;

    const duration = formatDuration({ years, months });
    const ctaDuration = document.getElementById('cta-duration');
    if (ctaDuration) ctaDuration.textContent = duration;

    const momDuration = document.getElementById('mom-duration');
    if (momDuration) momDuration.textContent = duration;
}

// Popup
const popup = document.getElementById('coffeePopup');
const POPUP_KEY = 'coffeePopupSeen';

function closePopup() {
    popup.classList.remove('active');
    try { sessionStorage.setItem(POPUP_KEY, '1'); } catch (e) {}
}

function openPopup() {
    if (sessionStorage.getItem(POPUP_KEY) === '1') return;
    popup.classList.add('active');
}

popup.addEventListener('click', (e) => {
    if (e.target === popup) closePopup();
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && popup.classList.contains('active')) closePopup();
});

setTimeout(openPopup, 8000);

updateCounter();
setInterval(updateCounter, 1000);

// === Cursor light + magnetic CTA — both driven by the same mousemove ===
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let cursorFrame = null;
const ctaMagnet = document.getElementById('ctaMagnet');

function applyCursorPos() {
    document.documentElement.style.setProperty('--mouse-x', mouseX + 'px');
    document.documentElement.style.setProperty('--mouse-y', mouseY + 'px');

    if (ctaMagnet) {
        const rect = ctaMagnet.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = mouseX - cx;
        const dy = mouseY - cy;
        const dist = Math.hypot(dx, dy);
        const threshold = 240;
        if (dist < threshold) {
            const factor = (1 - dist / threshold) * 0.35;
            const scale = 1 + (1 - dist / threshold) * 0.06;
            ctaMagnet.style.setProperty('--mag-x', (dx * factor) + 'px');
            ctaMagnet.style.setProperty('--mag-y', (dy * factor) + 'px');
            ctaMagnet.style.setProperty('--mag-s', scale);
        } else {
            ctaMagnet.style.setProperty('--mag-x', '0px');
            ctaMagnet.style.setProperty('--mag-y', '0px');
            ctaMagnet.style.setProperty('--mag-s', 1);
        }
    }
    cursorFrame = null;
}

window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (cursorFrame === null) cursorFrame = requestAnimationFrame(applyCursorPos);
}, { passive: true });

// === Draggable post-its ===
document.querySelectorAll('.note').forEach((note) => {
    let pointerId = null;
    let startX = 0, startY = 0;
    let baseDx = 0, baseDy = 0;
    let lastX = 0, lastY = 0;
    let lastT = 0;
    let velX = 0, velY = 0;

    note.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        pointerId = e.pointerId;
        note.setPointerCapture(pointerId);
        note.classList.add('dragging');
        note.classList.remove('thrown');
        const cs = getComputedStyle(note);
        baseDx = parseFloat(cs.getPropertyValue('--dx')) || 0;
        baseDy = parseFloat(cs.getPropertyValue('--dy')) || 0;
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = performance.now();
        e.preventDefault();
    });

    note.addEventListener('pointermove', (e) => {
        if (pointerId === null || e.pointerId !== pointerId) return;
        const now = performance.now();
        const dt = Math.max(now - lastT, 1);
        velX = (e.clientX - lastX) / dt;
        velY = (e.clientY - lastY) / dt;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = now;
        const dx = baseDx + (e.clientX - startX);
        const dy = baseDy + (e.clientY - startY);
        note.style.setProperty('--dx', dx + 'px');
        note.style.setProperty('--dy', dy + 'px');
    });

    function endDrag(e) {
        if (pointerId === null || e.pointerId !== pointerId) return;
        try { note.releasePointerCapture(pointerId); } catch (_) {}
        pointerId = null;
        note.classList.remove('dragging');
        note.classList.add('thrown');
        // Carry the velocity a bit — feels like a real throw
        const cs = getComputedStyle(note);
        const curDx = parseFloat(cs.getPropertyValue('--dx')) || 0;
        const curDy = parseFloat(cs.getPropertyValue('--dy')) || 0;
        const carry = 180;
        const finalDx = curDx + velX * carry;
        const finalDy = curDy + velY * carry;
        note.style.setProperty('--dx', finalDx + 'px');
        note.style.setProperty('--dy', finalDy + 'px');
        setTimeout(() => note.classList.remove('thrown'), 950);
    }

    note.addEventListener('pointerup', endDrag);
    note.addEventListener('pointercancel', endDrag);
});

// === Shock — click the giant days number to surge the bulb ===
const heroValue = document.querySelector('.hero-value');
if (heroValue) {
    heroValue.addEventListener('click', () => {
        document.body.classList.add('shock');
        setTimeout(() => document.body.classList.remove('shock'), 880);
    });
}

