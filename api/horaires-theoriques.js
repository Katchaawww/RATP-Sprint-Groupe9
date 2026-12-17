export default async function handler(req, res) {

    const station = req.query.station;

    if (!station || !/^\d+$/.test(station)) {
        return res.status(400).json({
            erreur: "Station invalide"
        });
    }

    const url =
        "https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia/" +
        "lines/line%3AIDFM%3AC01382/" +
        "stop_areas/stop_area%3AIDFM%3A" + station +
        "/stop_schedules?data_freshness=base_schedule";

    try {

        const response = await fetch(url, {
            headers: {
                apikey: process.env.PRIM_KEY
            }
        });

        if (!response.ok) {
            throw new Error("Erreur API : " + response.status);
        }

        const data = await response.json();

        res.status(200).json(data);

    } catch (error) {

        res.status(500).json({
            erreur: error.message
        });

    }
}