export default async function handler(req, res) {
    const station = req.query.station;

    try {
        const response = await fetch(
            "https://prim.iledefrance-mobilites.fr/marketplace/v2/navitia/stop_areas/" + encodeURIComponent(station) + "/lines?count=100",
            {
                headers: {
                    apikey: process.env.PRIM_KEY
                }
            }
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        res.status(500).json({ erreur: "Erreur API" });
    }
}