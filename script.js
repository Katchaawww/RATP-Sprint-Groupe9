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