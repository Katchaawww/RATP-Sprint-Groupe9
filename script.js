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
    recupererCorrespondances(this.value);
    recupererSorties(this.value);
    recupererEquipements(this.value);
    recupererPlan(this.value);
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

async function recupererCorrespondances(station) {
    const correspondances = document.getElementById("correspondances");

    try {
        const response = await fetch("/api/correspondances?station=stop_area:IDFM:" + station);
        const data = await response.json();

        correspondances.textContent = "";

        data.lines.forEach(ligne => {
            if (ligne.id !== "line:IDFM:C01382") {
                const texte = document.createElement("p");

                texte.textContent = ligne.commercial_mode.name + " " + ligne.code;

                correspondances.appendChild(texte);
            }
        });

        if (correspondances.textContent === "") {
            correspondances.textContent = "Aucune correspondance";
        }

    } catch (error) {
    correspondances.textContent = "Correspondances indisponibles";
    console.error(error);
}
}
async function recupererSorties(station) {
    const sorties = document.getElementById("sorties");

    try {
        const response = await fetch("/api/sorties?station=" + station);

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        sorties.textContent = "";

        data.forEach(sortie => {
            const texte = document.createElement("p");

            texte.textContent = sortie.accname;

            sorties.appendChild(texte);
        });

        if (sorties.textContent === "") {
            sorties.textContent = "Aucune sortie référencée";
        }

    } catch (error) {
        sorties.textContent = "Sorties indisponibles";
    }
}
async function recupererEquipements(station) {
    const equipements = document.getElementById("equipements");

    try {
        const response = await fetch("/api/equipements?station=" + station);

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        equipements.textContent = "";

        data.forEach(ascenseur => {
            const texte = document.createElement("p");

            if (ascenseur.liftstatus === "available") {
                texte.textContent = "Ascenseur : En service";
            } else if (ascenseur.liftstatus === "notavailable") {
                texte.textContent = "Ascenseur : Indisponible";
            } else {
                texte.textContent = "Ascenseur : État inconnu";
            }

            equipements.appendChild(texte);
        });

        if (data.length === 0) {
            equipements.textContent = "Aucun ascenseur référencé";
        }

    } catch (error) {
        equipements.textContent = "Équipements indisponibles";
    }
}
async function recupererPlan(station) {
    const plan = document.getElementById("plan");

    const ordre = [
        72524, 72491, 74041, 72064, 71510,
        71511, 71521, 71492, 71432, 71409,
        71366, 71350, 71355, 71370, 71324,
        71298, 73642, 71270, 71227, 71203,
        73640, 71138, 71139, 73641, 71125,
        71113, 71091, 71075, 71045, 70990,
        70671
    ];

    try {
        const response = await fetch("/api/stations");
        const data = await response.json();

        plan.textContent = "";

        ordre.forEach(id => {
            const arret = data.stop_areas.find(
                a => a.id === "stop_area:IDFM:" + id
            );

            if (arret) {
                const texte = document.createElement("p");
                texte.textContent = arret.name;

                if (id == station) {
                    texte.style.fontWeight = "bold";
                    texte.style.color = "#00643C";
                    texte.textContent += " — Vous êtes ici";
                }

                plan.appendChild(texte);
            }
        });

    } catch (error) {
        plan.textContent = "Plan indisponible";
    }
}
function afficherEcran(ecran) {
    document.getElementById("ecranA").hidden = true;
    document.getElementById("ecranB").hidden = true;
    document.getElementById("ecranPlan").hidden = true;
    document.getElementById("ecranStation").hidden = true;

    document.getElementById(ecran).hidden = false;
}