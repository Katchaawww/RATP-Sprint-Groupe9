async function recupererTrafic() {
    const trafic = document.getElementById("trafic");

    try {
        const response = await fetch("/api/trafic");

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        trafic.textContent = "";

        if (data.disruptions.length === 0) {
            trafic.textContent = "Aucune perturbation signalée.";
            return;
        }

        data.disruptions.forEach(perturbation => {
            const bloc = document.createElement("div");

            const titre = document.createElement("h3");
            titre.textContent = perturbation.cause;

            const statut = document.createElement("p");
            statut.textContent = "Statut : " +
                (perturbation.status === "active"
                    ? "En cours"
                    : "À venir");

            const message = document.createElement("p");
            message.textContent =
                perturbation.messages[0]?.text || "Aucun détail";

            bloc.append(titre, statut, message);
            trafic.appendChild(bloc);
        });

    } catch (error) {
        trafic.textContent = "Impossible de récupérer les données.";
        console.error(error);
    }
}

recupererTrafic();
async function recupererStations() {
    const station = document.getElementById("station");

    try {
        const response = await fetch("/api/stations");

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        data.stop_areas.forEach(arret => {
            const option = document.createElement("option");

            option.value = arret.id;
            option.textContent = arret.name;

            station.appendChild(option);
        });

    } catch (error) {
        console.error(error);
    }
}

recupererStations();
async function recupererHoraires(station) {
    const quaiA = document.getElementById("quaiA");
    const quaiB = document.getElementById("quaiB");

    quaiA.textContent = "";
    quaiB.textContent = "";

    try {
        const response = await fetch("/api/horaires?station=" + station);

        if (!response.ok) {
            throw new Error("Erreur API");
        }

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

                const heure = new Date(
                    metro.MonitoredCall.ExpectedDepartureTime
                );

                const minutes = Math.max(0, Math.ceil(
                    (heure - new Date()) / 60000
                ));

                const texte = document.createElement("p");
                texte.textContent = minutes + " min";

                if (metro.DirectionRef.value === "Aller") {
                    quaiA.appendChild(texte);
                } else {
                    quaiB.appendChild(texte);
                }
            }
        });

        if (quaiA.textContent === "") {
            quaiA.textContent = "Aucun passage annoncé";
        }

        if (quaiB.textContent === "") {
            quaiB.textContent = "Aucun passage annoncé";
        }

    } catch (error) {
        quaiA.textContent = "Horaires indisponibles";
        quaiB.textContent = "Horaires indisponibles";
        console.error(error);
    }
}