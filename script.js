// Informations trafic
async function recupererTrafic() {
    const trafic = document.getElementById("trafic");

    try {
        const response = await fetch("/api/trafic");
        const data = await response.json();

        trafic.textContent = "";

        data.disruptions.forEach(perturbation => {
            const message = document.createElement("p");
            message.textContent = perturbation.messages[0]?.text || "Aucun détail";
            trafic.appendChild(message);
        });

        if (data.disruptions.length === 0) {
            trafic.textContent = "Aucune perturbation";
        }

    } catch (error) {
        trafic.textContent = "Trafic indisponible";
    }
}


// Liste des stations
async function recupererStations() {
    const station = document.getElementById("station");

    try {
        const response = await fetch("/api/stations");
        const data = await response.json();

        data.stop_areas.forEach(arret => {
            const option = document.createElement("option");

            option.value = arret.id.replace("stop_area:IDFM:", "");
            option.textContent = arret.name;

            station.appendChild(option);
        });

    } catch (error) {
        console.error(error);
    }
}


// Horaires des métros
async function recupererHoraires(station) {
    const quaiA = document.getElementById("quaiA");
    const quaiB = document.getElementById("quaiB");

    quaiA.textContent = "";
    quaiB.textContent = "";

    if (station === "") {
        return;
    }

    try {
        const response = await fetch("/api/horaires?station=" + station);
        const data = await response.json();

        const passages = data.Siri.ServiceDelivery
            .StopMonitoringDelivery[0].MonitoredStopVisit || [];

            passages.sort((a, b) =>
    new Date(a.MonitoredVehicleJourney.MonitoredCall.ExpectedDepartureTime)
    - new Date(b.MonitoredVehicleJourney.MonitoredCall.ExpectedDepartureTime)
);

        passages.forEach(passage => {
            const metro = passage.MonitoredVehicleJourney;

            if (metro.LineRef.value === "STIF:Line::C01382:") {

                const destination = metro.DestinationName[0].value;
                const heure = new Date(metro.MonitoredCall.ExpectedDepartureTime);
                const minutes = Math.max(0, Math.ceil((heure - new Date()) / 60000));

                const texte = document.createElement("p");
                texte.textContent = minutes + " min";

                if (destination === "Mairie d'Aubervilliers") {
                    quaiA.appendChild(texte);
                }

                if (destination === "Mairie d'Issy") {
                    quaiB.appendChild(texte);
                }
            }
        });

    } catch (error) {
        quaiA.textContent = "Horaires indisponibles";
        quaiB.textContent = "Horaires indisponibles";
    }
}


// Changement de station
document.getElementById("station").addEventListener("change", function () {
    recupererHoraires(this.value);
});


// Lancement des fonctions
recupererTrafic();
recupererStations();

setInterval(() => {
    const station = document.getElementById("station").value;

    if (station) {
        recupererHoraires(station);
    }
}, 60000);