// Date de début : 30 août 2024 à 16:00
const startDate = new Date('2024-08-30T16:00:00');

function updateCounter() {
    const now = new Date();

    // Calcul des années
    let years = now.getFullYear() - startDate.getFullYear();

    // Calcul des mois
    let months = now.getMonth() - startDate.getMonth();
    if (months < 0) {
        years--;
        months += 12;
    }

    // Calcul des jours
    let days = now.getDate() - startDate.getDate();
    if (days < 0) {
        months--;
        if (months < 0) {
            years--;
            months += 12;
        }
        // Obtenir le nombre de jours du mois précédent
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
    }

    // Calcul des heures
    let hours = now.getHours() - startDate.getHours();
    if (hours < 0) {
        days--;
        hours += 24;
    }

    // Calcul des minutes
    let minutes = now.getMinutes() - startDate.getMinutes();
    if (minutes < 0) {
        hours--;
        minutes += 60;
        if (hours < 0) {
            days--;
            hours += 24;
        }
    }

    // Calcul des secondes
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

    // Mise à jour du DOM
    document.getElementById('years').textContent = years;
    document.getElementById('months').textContent = months;
    document.getElementById('days').textContent = days;
    document.getElementById('hours').textContent = hours;
    document.getElementById('seconds').textContent = seconds;
}

// Fonctionnalité de la popup
function closePopup() {
    document.getElementById('coffeePopup').classList.remove('active');
}

// Afficher la popup après 8 secondes
setTimeout(function () {
    document.getElementById('coffeePopup').classList.add('active');
}, 8000);

// Mettre à jour le compteur chaque seconde
updateCounter();
setInterval(updateCounter, 1000);
