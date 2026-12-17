// Informations trafic
async function recupererTrafic() {
    const trafic = document.getElementById("trafic");
    const traficA = document.getElementById("traficA");
    const traficB = document.getElementById("traficB");

    try {
        const response = await fetch("/api/trafic");

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        const perturbations = data.disruptions.filter(
            perturbation => perturbation.status === "active"
        );

        const resume = perturbations.length > 0
            ? "Des perturbations sont en cours sur la ligne ou ses stations."
            : "Aucune perturbation en cours signalée.";

        if (traficA) traficA.textContent = resume;
        if (traficB) traficB.textContent = resume;

        if (!trafic) return;

        trafic.textContent = "";

        const identifiants = new Set();

        data.disruptions.forEach(perturbation => {

            // Éviter les doublons
            if (identifiants.has(perturbation.id)) {
                return;
            }

            identifiants.add(perturbation.id);

            const bloc = document.createElement("div");

            // Type de perturbation
            const titre = document.createElement("h3");
            titre.textContent = perturbation.cause;

            // Statut
            const statut = document.createElement("p");

            statut.textContent = perturbation.status === "active"
                ? "En cours"
                : "À venir";

            // Message sans balises HTML
            const message = document.createElement("p");

            message.textContent = (
                perturbation.messages?.[0]?.text
                || "Aucun détail"
            ).replace(/<[^>]*>/g, " ");

            bloc.append(titre, statut, message);

            // Dates de la perturbation
            perturbation.application_periods?.forEach(periode => {

                const dates = document.createElement("p");

                const debut = periode.begin;
                const fin = periode.end;

                dates.textContent =
                    "Du " + debut.slice(6, 8) + "/" +
                    debut.slice(4, 6) + "/" + debut.slice(0, 4) +
                    " au " + fin.slice(6, 8) + "/" +
                    fin.slice(4, 6) + "/" + fin.slice(0, 4);

                bloc.appendChild(dates);
            });

            trafic.appendChild(bloc);
        });

        if (data.disruptions.length === 0) {
            trafic.textContent = "Aucune perturbation";
        }

    } catch (error) {

        if (trafic) trafic.textContent = "Trafic indisponible";
        if (traficA) traficA.textContent = "Trafic indisponible";
        if (traficB) traficB.textContent = "Trafic indisponible";

        console.error(error);
    }
}


// Liste des stations
async function recupererStations() {

    const station = document.getElementById("station");

    if (!station) return;

    try {
        const response = await fetch("/api/stations");

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        station.innerHTML =
            '<option value="">Choisir une station</option>';

        data.stop_areas.forEach(arret => {

            const option = document.createElement("option");

            option.value = arret.id.replace("stop_area:IDFM:", "");
            option.textContent = arret.name;

            station.appendChild(option);
        });

    } catch (error) {

        station.innerHTML =
            '<option value="">Stations indisponibles</option>';

        console.error(error);
    }
}


// Horaires des métros
async function recupererHoraires(station) {

    const quaiA = document.getElementById("quaiA");
    const quaiB = document.getElementById("quaiB");

    if (!quaiA && !quaiB) return;
    if (!station) return;

    try {
        const response = await fetch(
            "/api/horaires?station=" + station
        );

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

        if (quaiA) quaiA.textContent = "";
        if (quaiB) quaiB.textContent = "";

        passages.forEach(passage => {

            const metro = passage.MonitoredVehicleJourney;

            if (metro.LineRef.value === "STIF:Line::C01382:") {

                const destination = metro.DestinationName[0].value;

                const heure = new Date(
                    metro.MonitoredCall.ExpectedDepartureTime
                );

                if (isNaN(heure.getTime())) {
                    return;
                }

                const minutes = Math.max(
                    0,
                    Math.ceil((heure - new Date()) / 60000)
                );

                const texte = document.createElement("p");

                if (metro.MonitoredCall.VehicleAtStop === true) {
                    texte.textContent = "À quai";
                } else {
                    texte.textContent = minutes + " min";
                }

                if (
                    destination === "Mairie d'Aubervilliers"
                    && quaiA
                    && quaiA.children.length < 2
                ) {
                    quaiA.appendChild(texte);
                }

                if (
                    destination === "Mairie d'Issy"
                    && quaiB
                    && quaiB.children.length < 2
                ) {
                    quaiB.appendChild(texte);
                }
            }
        });

        if (quaiA && quaiA.children.length === 0) {
            quaiA.textContent = "Aucun passage annoncé";
        }

        if (quaiB && quaiB.children.length === 0) {
            quaiB.textContent = "Aucun passage annoncé";
        }

    } catch (error) {

        if (quaiA) quaiA.textContent = "Horaires indisponibles";
        if (quaiB) quaiB.textContent = "Horaires indisponibles";

        console.error(error);
    }
}


// Correspondances
async function recupererCorrespondances(station) {

    const correspondances = document.getElementById("correspondances");

    if (!correspondances) return;

    try {
        const response = await fetch(
            "/api/correspondances?station=stop_area:IDFM:" + station
        );

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        correspondances.textContent = "";

        data.lines.forEach(ligne => {

            if (ligne.id !== "line:IDFM:C01382") {

                const texte = document.createElement("p");

                texte.textContent =
                    ligne.commercial_mode.name + " " + ligne.code;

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


// Sorties
async function recupererSorties(station) {

    const sorties = document.getElementById("sorties");

    if (!sorties) return;

    try {
        const response = await fetch(
            "/api/sorties?station=" + station
        );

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

        console.error(error);
    }
}


// Équipements et ascenseurs
async function recupererEquipements(station) {

    const equipements = document.getElementById("equipements");

    if (!equipements) return;

    try {
        const response = await fetch(
            "/api/equipements?station=" + station
        );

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

        console.error(error);
    }
}


// Plan de la ligne 12
async function recupererPlan(station) {

    const plan = document.getElementById("plan");

    if (!plan) return;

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

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        plan.textContent = "";

        ordre.forEach((id, index) => {

            const arret = data.stop_areas.find(
                a => a.id === "stop_area:IDFM:" + id
            );

            if (arret) {

                const bloc = document.createElement("div");
                bloc.className = "arret-plan";

                const point = document.createElement("div");
                point.className = "point-station";

                const nom = document.createElement("p");
                nom.textContent = arret.name;

                const rangee = Math.floor(index / 11);
                const colonne = index % 11;

                bloc.style.gridRow = rangee + 1;

                bloc.style.gridColumn =
                    rangee % 2 === 0 ? colonne + 1 : 11 - colonne;

                if (id == station) {

                    bloc.classList.add("station-active");

                    nom.textContent += " — Vous êtes ici";
                }

                bloc.appendChild(point);
                bloc.appendChild(nom);

                plan.appendChild(bloc);
            }
        });

    } catch (error) {

        plan.textContent = "Plan indisponible";

        console.error(error);
    }
}


// Horloge
function afficherHeure() {

    const horloge = document.getElementById("horloge");

    if (!horloge) return;

    const maintenant = new Date();

    horloge.textContent =
        maintenant.toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Europe/Paris"
        });
}


// Ouvrir un écran avec la station sélectionnée
function ouvrirEcran(page) {

    const station = document.getElementById("station").value;

    if (!station) {

        alert("Sélectionne une station.");

        return;
    }

    window.location.href =
        page + "?station=" + encodeURIComponent(station);
}


// Initialisation selon la page ouverte
async function initialiserPage() {

    // Lancer l'horloge
    afficherHeure();

    setInterval(afficherHeure, 1000);


    // Page d'accueil
    if (document.getElementById("station")) {

        recupererStations();

        return;
    }


    // Récupérer la station depuis l'URL
    const parametres = new URLSearchParams(
        window.location.search
    );

    const station = parametres.get("station");


    // Retour à l'accueil si aucune station
    if (!station) {

        window.location.replace("index.html");

        return;
    }


    // Récupérer le nom de la station
    try {
        const response = await fetch("/api/stations");

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        const arret = data.stop_areas.find(
            a => a.id === "stop_area:IDFM:" + station
        );

        if (!arret) {

            window.location.replace("index.html");

            return;
        }

        document.getElementById("nomStation").textContent =
            arret.name;

    } catch (error) {

        document.getElementById("nomStation").textContent =
            "Station indisponible";

        console.error(error);

        return;
    }


    // Écrans Quai A et Quai B
    if (
        document.getElementById("quaiA")
        || document.getElementById("quaiB")
    ) {

        recupererHoraires(station);

        setInterval(() => {
            recupererHoraires(station);
        }, 60000);
    }


    // Informations trafic
    if (
        document.getElementById("traficA")
        || document.getElementById("traficB")
        || document.getElementById("trafic")
    ) {

        recupererTrafic();

        setInterval(recupererTrafic, 60000);
    }


    // Écran Plan
    if (document.getElementById("plan")) {

        recupererPlan(station);
    }


    // Écran Informations station
    if (document.getElementById("correspondances")) {

        recupererCorrespondances(station);
    }

    if (document.getElementById("sorties")) {

        recupererSorties(station);
    }

    if (document.getElementById("equipements")) {

        recupererEquipements(station);
    }
}


// Lancement du programme
initialiserPage();