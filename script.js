// Bandeau trafic dynamique
function actualiserBandeauTrafic(perturbations) {

    const bandeau = document.getElementById("bandeauTrafic");
    const etat = document.getElementById("etatTrafic");
    const resume = document.getElementById("resumeTrafic");
    const icone = document.getElementById("iconeTrafic");

    if (!bandeau || !etat || !resume || !icone) return;

    bandeau.classList.remove(
        "trafic-fluide",
        "trafic-perturbe",
        "trafic-interrompu",
        "trafic-indisponible"
    );

    if (perturbations === null) {

        bandeau.classList.add("trafic-indisponible");

        etat.textContent = "Trafic indisponible";
        resume.textContent = "Impossible de récupérer les informations.";
        icone.textContent = "?";

    } else if (perturbations.length === 0) {

        bandeau.classList.add("trafic-fluide");

        etat.textContent = "Trafic fluide";
        resume.textContent = "Aucune perturbation en cours signalée.";
        icone.textContent = "✓";

    } else if (perturbations.some(p =>
        p.severity?.effect === "NO_SERVICE"
    )) {

        bandeau.classList.add("trafic-interrompu");

        etat.textContent = "Interruption signalée";
        resume.textContent = "Consultez les informations trafic.";
        icone.textContent = "×";

    } else {

        bandeau.classList.add("trafic-perturbe");

        etat.textContent = "Trafic perturbé";
        resume.textContent = "Des perturbations sont en cours.";
        icone.textContent = "!";
    }
}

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

        // Exclure les incidents liés aux équipements
const perturbationsCirculation = data.disruptions.filter(
    perturbation => {

        const message = (perturbation.messages || [])
            .map(m => m.text || "")
            .join(" ")
            .toLowerCase();

        return !(
            message.includes("ascenseur") ||
            message.includes("escalator") ||
            message.includes("escalier mécanique")
        );
    }
);

// Récupérer les perturbations en cours
const perturbations = perturbationsCirculation.filter(
    perturbation => perturbation.status === "active"
);

actualiserBandeauTrafic(perturbations);

        const resume = perturbations.length > 0
            ? "Des perturbations sont en cours sur la ligne ou ses stations."
            : "Aucune perturbation en cours signalée.";

        if (traficA) traficA.textContent = resume;
        if (traficB) traficB.textContent = resume;

        if (!trafic) return;

        trafic.textContent = "";

        const messagesAffiches = new Set();

perturbationsCirculation.forEach(perturbation => {

    // Récupérer le message
    const texte = (perturbation.messages || [])
        .map(m => m.text || "")
        .join(" ")
        .replace(/<[^>]*>/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();

    // Prendre en compte les dates et le statut
    const cle = JSON.stringify([
        texte || perturbation.id,
        perturbation.status,
        perturbation.application_periods || []
    ]);

    // Éviter les doublons
    if (messagesAffiches.has(cle)) {
        return;
    }

    messagesAffiches.add(cle);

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

        if (perturbationsCirculation.length === 0) {
            trafic.textContent = "Aucune perturbation";
        }

    } catch (error) {
        actualiserBandeauTrafic(null);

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

 // Récupération des prochains métros
async function recupererHoraires(station) {

    const quaiA = document.getElementById("quaiA");
    const quaiB = document.getElementById("quaiB");

    if ((!quaiA && !quaiB) || !station) return;

    const terminusA = String(station) === "72524";
    const terminusB = String(station) === "70671";

    function afficherMessage(quai, message) {
        if (!quai) return;

        quai.textContent = message;
        quai.classList.add("message-horaires");
    }

    try {

        const response = await fetch(
            "/api/horaires?station=" + station
        );

        if (!response.ok) {
            throw new Error("Erreur API horaires");
        }

        const data = await response.json();

        const livraison =
            data.Siri.ServiceDelivery
                .StopMonitoringDelivery[0];

        if (String(livraison.Status) === "false") {
            throw new Error("Horaires indisponibles");
        }

        const passages = livraison.MonitoredStopVisit || [];

        if (quaiA) {
            quaiA.textContent = "";
            quaiA.classList.remove("message-horaires");
        }

        if (quaiB) {
            quaiB.textContent = "";
            quaiB.classList.remove("message-horaires");
        }

        let compteurA = 0;
        let compteurB = 0;

        passages.sort((a, b) => {

            return new Date(
                a.MonitoredVehicleJourney.MonitoredCall
                    .ExpectedDepartureTime
            ) - new Date(
                b.MonitoredVehicleJourney.MonitoredCall
                    .ExpectedDepartureTime
            );

        });

        passages.forEach(passage => {

            const metro = passage.MonitoredVehicleJourney;

            if (metro.LineRef?.value !== "STIF:Line::C01382:") {
                return;
            }

            const destination =
                metro.DestinationName?.[0]?.value;

            const appel = metro.MonitoredCall;

            if (appel.DepartureStatus === "cancelled") return;

            const heure = new Date(
                appel.ExpectedDepartureTime
            );

            if (isNaN(heure.getTime())) return;

            if (
                heure.getTime() < Date.now() &&
                appel.VehicleAtStop !== true
            ) return;

            const minutes = Math.max(
                0,
                Math.ceil((heure - Date.now()) / 60000)
            );

            const affichage =
                appel.VehicleAtStop === true
                    ? "À quai"
                    : minutes + " min";

            if (
                destination === "Mairie d'Aubervilliers" &&
                quaiA &&
                !terminusA &&
                compteurA < 2
            ) {

                const horaire = document.createElement("div");
                horaire.textContent = affichage;
                quaiA.appendChild(horaire);

                compteurA++;
            }

            if (
                destination === "Mairie d'Issy" &&
                quaiB &&
                !terminusB &&
                compteurB < 2
            ) {

                const horaire = document.createElement("div");
                horaire.textContent = affichage;
                quaiB.appendChild(horaire);

                compteurB++;
            }

        });

        // Gestion des terminus

        if (terminusA) {
            afficherMessage(quaiA, "Terminus");
        }

        if (terminusB) {
            afficherMessage(quaiB, "Terminus");
        }

        // Aucun passage en temps réel

        const manqueA = quaiA && !terminusA && compteurA === 0;
        const manqueB = quaiB && !terminusB && compteurB === 0;

        if (manqueA || manqueB) {

            const horaires = await recupererFinService(station);

            if (manqueA) {
                afficherMessage(quaiA, horaires);
            }

            if (manqueB) {
                afficherMessage(quaiB, horaires);
            }
        }

    } catch (error) {

        afficherMessage(
            quaiA,
            terminusA ? "Terminus" : "Horaires indisponibles"
        );

        afficherMessage(
            quaiB,
            terminusB ? "Terminus" : "Horaires indisponibles"
        );

        console.error(error);
    }
}


// Vérification des horaires de fermeture de la ligne

async function recupererFinService(station) {

    try {

        const response = await fetch(
            "/api/horaires-theoriques?station=" + station
        );

        if (!response.ok) {
            throw new Error("Erreur horaires théoriques");
        }

        const data = await response.json();

        const ligne = data.stop_schedules?.find(
            horaire => horaire.route?.line?.id === "line:IDFM:C01382"
        )?.route?.line;

        const ouverture = ligne?.opening_time;
        const fermeture = ligne?.closing_time;

        if (!ouverture || !fermeture) {
            return "Aucun passage annoncé";
        }

        const heureActuelle = new Date().toLocaleTimeString(
            "fr-FR",
            {
                timeZone: "Europe/Paris",
                hour12: false
            }
        ).replace(/:/g, "");

        const serviceFerme = fermeture < ouverture
            ? heureActuelle >= fermeture &&
              heureActuelle < ouverture
            : heureActuelle >= fermeture ||
              heureActuelle < ouverture;

        if (serviceFerme) {
            return "Fin de service prévue";
        }

        return "Aucun passage annoncé";

    } catch (error) {

        console.error(error);

        return "Aucun passage annoncé";
    }
}

        
// Correspondances de la station
async function recupererCorrespondances(station) {

    const correspondances =
        document.getElementById("correspondances");

    if (!correspondances) return;

    const couleurs = {
        "1": "#FFCD00",
        "2": "#003CA6",
        "3": "#837902",
        "3bis": "#6EC4E8",
        "4": "#BE418D",
        "5": "#FF7E2E",
        "6": "#6ECA97",
        "7": "#FA9ABA",
        "7bis": "#6ECA97",
        "8": "#E19BDF",
        "9": "#B6BD00",
        "10": "#C9910D",
        "11": "#704B1C",
        "13": "#6EC4E8",
        "14": "#62259D",
        "A": "#E2231A",
        "B": "#5291CE",
        "C": "#FFCE00",
        "D": "#00814F",
        "E": "#C04191",
        "T2": "#BE418D",
        "T3a": "#FF7E2E",
        "T3b": "#00814F"
    };

    try {

        const response = await fetch(
            "/api/correspondances?station=stop_area:IDFM:" + station
        );

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        correspondances.textContent = "";

        const lignes = (data.lines || []).filter(ligne =>
            ligne.id !== "line:IDFM:C01382" &&
            ["Métro", "RER", "Tramway", "Train"].includes(
                ligne.commercial_mode?.name
            )
        );

        if (lignes.length === 0) {

            correspondances.textContent =
                "Aucune correspondance ferroviaire";

            return;
        }

        lignes.forEach(ligne => {

            const bloc = document.createElement("div");
            bloc.className = "ligne-correspondance";

            const pastille = document.createElement("span");
            pastille.className = "pastille-ligne";
            pastille.textContent = ligne.code;

            pastille.style.backgroundColor =
                couleurs[ligne.code] || "#64748b";

            if (["1", "3bis", "6", "7", "7bis",
                 "8", "9", "10", "13", "C"].includes(ligne.code)) {

                pastille.style.color = "#14263e";
            }

            const nom = document.createElement("span");

            nom.textContent =
                ligne.commercial_mode.name + " " + ligne.code;

            bloc.appendChild(pastille);
            bloc.appendChild(nom);

            correspondances.appendChild(bloc);
        });

    } catch (error) {

        correspondances.textContent =
            "Correspondances indisponibles";

        console.error(error);
    }
}


// Sorties
// Sorties de la station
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

        if (data.length === 0) {

            sorties.textContent =
                "Aucune sortie renseignée";

            return;
        }

        data.forEach(sortie => {

            const bloc = document.createElement("div");
            bloc.className = "ligne-sortie";

            const icone = document.createElement("span");
            icone.className = "icone-sortie";
            icone.textContent = "↗";

            const nom = document.createElement("span");
            nom.textContent =
                sortie.accname || "Sortie non renseignée";

            bloc.appendChild(icone);
            bloc.appendChild(nom);

            sorties.appendChild(bloc);
        });

    } catch (error) {

        sorties.textContent = "Sorties indisponibles";

        console.error(error);
    }
}


// Équipements et ascenseurs
// Équipements de la station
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

        if (data.length === 0) {

            equipements.textContent =
                "Aucun équipement renseigné";

            return;
        }

        data.forEach((equipement, index) => {

            const bloc = document.createElement("div");
            bloc.className = "ligne-equipement";

            const icone = document.createElement("span");
            icone.className = "icone-equipement";
            icone.textContent = "↕";

            const details = document.createElement("div");
            details.className = "details-equipement";

            const nom = document.createElement("div");
            nom.className = "nom-equipement";
            nom.textContent = "Ascenseur " + (index + 1);

            const etat = document.createElement("div");
            etat.className = "etat-equipement";

            const statut = document.createElement("span");
            statut.className = "icone-equipement";

            if (equipement.liftstatus === "available") {

                etat.textContent = "En service";
                etat.classList.add("equipement-disponible");

                statut.textContent = "✓";
                statut.classList.add("equipement-disponible");

            } else if (equipement.liftstatus === "notavailable") {

                etat.textContent = "Hors service";
                etat.classList.add("equipement-indisponible");

                statut.textContent = "×";
                statut.classList.add("equipement-indisponible");

            } else {

                etat.textContent = "État inconnu";
                etat.classList.add("equipement-inconnu");

                statut.textContent = "?";
                statut.classList.add("equipement-inconnu");
            }

            details.appendChild(nom);
            details.appendChild(etat);

            bloc.appendChild(icone);
            bloc.appendChild(details);
            bloc.appendChild(statut);

            equipements.appendChild(bloc);
        });

    } catch (error) {

        equipements.textContent = "Équipements indisponibles";

        console.error(error);
    }
}


// Plan de la ligne 12
// Plan horizontal dynamique de la ligne 12
async function ajouterCorrespondancesPlan(id, bloc) {

    const couleurs = {
        "1": "#FFCD00",
        "2": "#003CA6",
        "3": "#837902",
        "3bis": "#6EC4E8",
        "4": "#BE418D",
        "5": "#FF7E2E",
        "6": "#6ECA97",
        "7": "#FA9ABA",
        "7bis": "#6ECA97",
        "8": "#E19BDF",
        "9": "#B6BD00",
        "10": "#C9910D",
        "11": "#704B1C",
        "13": "#6EC4E8",
        "14": "#62259D",
        "A": "#E2231A",
        "B": "#5291CE",
        "C": "#FFCE00",
        "D": "#00814F",
        "E": "#C04191",
"T2": "#BE418D",
"T3a": "#FF7E2E",
"T3b": "#00814F"
    };

    try {

        const response = await fetch(
            "/api/correspondances?station=stop_area:IDFM:" + id
        );

        if (!response.ok) return;

        const data = await response.json();

        const lignes = (data.lines || []).filter(ligne =>
            ligne.id !== "line:IDFM:C01382" &&
            ["Métro", "RER", "Tramway", "Train"].includes(
                ligne.commercial_mode?.name
            )
        );

        const conteneur = document.createElement("div");
        conteneur.className = "correspondances-plan";

        lignes.forEach(ligne => {

            const pastille = document.createElement("span");

            pastille.className = "pastille-ligne";
            pastille.textContent = ligne.code;

            pastille.style.backgroundColor =
                couleurs[ligne.code] || "#64748b";

            if (["1", "3bis", "6", "7", "7bis", "8",
                 "9", "10", "13", "C"].includes(ligne.code)) {

                pastille.style.color = "#14263e";
            }

            conteneur.appendChild(pastille);
        });

        bloc.appendChild(conteneur);

    } catch (error) {

        console.error(error);
    }
}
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
    ].reverse();

    try {

        const response = await fetch("/api/stations");

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        plan.textContent = "";

        // Trouver la position de la station actuelle
        const position = ordre.indexOf(Number(station));

        if (position === -1) {
            plan.textContent = "Station introuvable";
            return;
        }

        // Sélectionner les 7 stations à afficher
        const debut = Math.max(
            0,
            Math.min(position - 3, ordre.length - 7)
        );

        const stationsVisibles = ordre.slice(
            debut,
            debut + 7
        );

        // Création des stations sur le plan
        stationsVisibles.forEach(id => {

            const arret = data.stop_areas.find(
                a => a.id === "stop_area:IDFM:" + id
            );

            if (!arret) return;

            const bloc = document.createElement("div");
            bloc.className = "arret-plan";

            const point = document.createElement("div");
            point.className = "point-station";

            const nom = document.createElement("p");
            nom.textContent = arret.name;

            // Mise en évidence de la station actuelle
            if (id === Number(station)) {

                bloc.classList.add("station-active");

                const indication = document.createElement("span");

                indication.className = "position-actuelle";
                indication.textContent = "Vous êtes ici";

                nom.appendChild(indication);
            }

           bloc.appendChild(point);
bloc.appendChild(nom);

plan.appendChild(bloc);

ajouterCorrespondancesPlan(id, bloc);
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

// Défilement automatique des informations trafic
function defilerTrafic() {

    const trafic = document.getElementById("trafic");

    if (!trafic) return;

    let pause = 0;

    setInterval(() => {

        const hauteurMax =
            trafic.scrollHeight - trafic.clientHeight;

        if (hauteurMax <= 0) return;

        if (pause > 0) {
            pause--;
            return;
        }

        if (trafic.scrollTop >= hauteurMax - 1) {

            trafic.scrollTop = 0;
            pause = 100;

        } else {

            trafic.scrollTop += 1;

            if (trafic.scrollTop >= hauteurMax - 1) {
                pause = 100;
            }
        }

    }, 40);
}

// Défilement automatique des listes de la station
function defilerListeStation(id) {

    const liste = document.getElementById(id);

    if (!liste) return;

    let pause = 100;

    setInterval(() => {

        const hauteurMax =
            liste.scrollHeight - liste.clientHeight;

        if (hauteurMax <= 0) return;

        if (pause > 0) {
            pause--;
            return;
        }

        if (liste.scrollTop >= hauteurMax - 1) {

            liste.scrollTop = 0;
            pause = 100;

        } else {

            liste.scrollTop += 1;

            if (liste.scrollTop >= hauteurMax - 1) {
                pause = 100;
            }
        }

    }, 40);
}
// Initialisation selon la page ouverte
async function initialiserPage() {
        if (document.body.classList.contains("page-station")) {

        defilerListeStation("sorties");
        defilerListeStation("equipements");

    }

    // Lancer l'horloge
    afficherHeure();

    setInterval(afficherHeure, 1000);

    if (document.body.classList.contains("page-plan")) {
    defilerTrafic();
}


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

        setInterval(() => {
            recupererEquipements(station);
        }, 60000);
    }
}

// Lancement du programme
initialiserPage();