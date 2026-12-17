export default async function handler(req, res) {

    const station = req.query.station;

    if (!station || !/^\d+$/.test(station)) {
        return res.status(400).json({
            erreur: "Station invalide"
        });
    }

    const url = "https://prim.iledefrance-mobilites.fr/marketplace/stop-monitoring?MonitoringRef=STIF:StopArea:SP:" + station + ":";

    try {
        const response = await fetch(url, {
            headers: {
                apikey: process.env.PRIM_KEY
            }
        });

        if (!response.ok) {
            throw new Error("Erreur API");
        }

        const data = await response.json();

        res.status(200).json(data);

    } catch (error) {
        res.status(500).json({
            erreur: "Impossible de récupérer les horaires"
        });
    }
}